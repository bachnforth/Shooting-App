// Opens a PDF or picture inside the app with a Close button (user, 2026-12-06: on the iPhone home-screen app a PDF opened in the
// app's own window, which has no back button). Web only: phones running the native app keep the share sheet (App.tsx).
// "Share or print" hands the file to the phone's share sheet (print at 100%, save to Files); where a browser cannot share files
// it opens the file in a new browser tab instead.
//
// PDFs are drawn with pdf.js, a free PDF-drawing library from Mozilla (user approved adding it, 2026-12-06): the iPhone's own
// display showed only page 1, too large for the screen. pdf.js is not part of the app's code bundle; pwa/finish-build.mjs copies
// it into the build's pdfjs/ folder and it is loaded the first time a PDF opens. If it cannot load, the phone's own display is used.
import { createElement, useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { colors } from '../theme';
import { TrainingResource } from '../types';
import { SecondaryButton, SheetPage } from './Ui';

type Shown = { resource: TrainingResource; uri: string };
let listener: ((shown?: Shown) => void) | undefined;

const mimeOf = (type: TrainingResource['fileType']) => (type === 'PDF' ? 'application/pdf' : type === 'PNG' ? 'image/png'
  : type === 'DOCX' ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

export async function shareOrOpen(resource: TrainingResource, uri: string) {
  try {
    const blob = await (await fetch(uri)).blob();
    const file = new File([blob], `${resource.title}.${resource.fileType.toLowerCase()}`, { type: mimeOf(resource.fileType) });
    const nav = globalThis.navigator as Navigator | undefined;
    if (nav?.canShare?.({ files: [file] })) {
      await nav.share({ files: [file], title: resource.title });
      return;
    }
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') return; // the share sheet was closed
  }
  globalThis.open?.(uri, '_blank', 'noopener');
}

// PDFs and pictures open in the viewer; other files (Word, Excel) go straight to the share sheet.
export function showDocument(resource: TrainingResource, uri: string) {
  if ((resource.fileType === 'PDF' || resource.fileType === 'PNG') && listener) listener({ resource, uri });
  else shareOrOpen(resource, uri);
}

// The parts of pdf.js this file uses.
type PdfPage = {
  getViewport: (options: { scale: number }) => { width: number; height: number };
  render: (options: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => { promise: Promise<void> };
  cleanup: () => void;
};
type PdfDocument = { numPages: number; getPage: (n: number) => Promise<PdfPage>; destroy: () => Promise<void> };
type PdfJs = {
  getDocument: (source: { url: string; isEvalSupported: boolean; standardFontDataUrl: string }) => { promise: Promise<PdfDocument> };
  GlobalWorkerOptions: { workerSrc: string };
};

const libraryFile = (name: string) => new URL(`pdfjs/${name}`, document.baseURI).href;
let pdfJsLoading: Promise<PdfJs> | undefined;

function loadPdfJs(): Promise<PdfJs> {
  pdfJsLoading ??= new Promise<PdfJs>((resolve, reject) => {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = libraryFile('pdf.min.mjs');
    script.onload = () => {
      const lib = (globalThis as { pdfjsLib?: PdfJs }).pdfjsLib;
      if (!lib?.getDocument) { reject(new Error('pdf.js did not start')); return; }
      lib.GlobalWorkerOptions.workerSrc = libraryFile('pdf.worker.min.mjs');
      resolve(lib);
    };
    script.onerror = () => reject(new Error('pdf.js is missing'));
    document.head.appendChild(script);
  }).catch((error) => { pdfJsLoading = undefined; throw error; });
  return pdfJsLoading;
}

// Draws each page as a picture three times the screen width (sharp when zoomed), one page at a time so phones don't run out of memory.
async function drawPages(uri: string, screenWidth: number, onCount: (total: number) => void, onPage: (picture: string) => void, stopped: () => boolean) {
  const lib = await loadPdfJs();
  const doc = await lib.getDocument({ url: uri, isEvalSupported: false, standardFontDataUrl: libraryFile('standard_fonts/') }).promise;
  const canvas = document.createElement('canvas');
  try {
    onCount(doc.numPages);
    for (let n = 1; n <= doc.numPages && !stopped(); n += 1) {
      const page = await doc.getPage(n);
      const viewport = page.getViewport({ scale: Math.min(screenWidth * 3, 2000) / page.getViewport({ scale: 1 }).width });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const context = canvas.getContext('2d');
      if (!context) throw new Error('no canvas');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: context, viewport }).promise;
      page.cleanup();
      const picture = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.9));
      if (picture && !stopped()) onPage(URL.createObjectURL(picture));
    }
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    doc.destroy();
  }
}

function PdfPages({ uri, title, width, fallbackHeight }: { uri: string; title: string; width: number; fallbackHeight: number }) {
  const [total, setTotal] = useState<number>();
  const [pages, setPages] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let stopped = false;
    const made: string[] = [];
    drawPages(uri, width, setTotal, (picture) => { made.push(picture); setPages([...made]); }, () => stopped)
      .catch(() => { if (!stopped) setFailed(true); });
    return () => { stopped = true; made.forEach((picture) => URL.revokeObjectURL(picture)); };
  }, [uri]); // drawn once per file; a later width change keeps the pictures already made

  if (failed && pages.length === 0) {
    return (
      <View style={[styles.frame, { height: fallbackHeight }]}>
        {createElement('iframe', { src: uri, title, style: { border: 0, height: '100%', width: '100%', background: '#ffffff' } })}
      </View>
    );
  }
  const status = total === undefined ? 'Loading…'
    : pages.length < total && !failed ? `Loading page ${pages.length + 1} of ${total}…`
      : `${total} ${total === 1 ? 'page' : 'pages'}. Pinch to zoom.`;
  return (
    <View style={styles.pages}>
      <Text style={styles.status}>{status}</Text>
      {pages.map((picture, index) => (
        <View key={picture} style={styles.page}>
          {createElement('img', { src: picture, alt: `${title}, page ${index + 1}`, style: { display: 'block', width: '100%' } })}
        </View>
      ))}
    </View>
  );
}

export function DocumentViewerHost() {
  const [shown, setShown] = useState<Shown>();
  const { height, width } = useWindowDimensions();
  useEffect(() => { listener = setShown; return () => { listener = undefined; }; }, []);
  if (!shown) return null;
  const { resource, uri } = shown;
  const frameHeight = Math.max(320, height - 190);
  return (
    <SheetPage eyebrow={resource.publisher} title={resource.title} onClose={() => setShown(undefined)}>
      <View style={styles.body}>
        <SecondaryButton label="Share or print" onPress={() => shareOrOpen(resource, uri)} />
        {resource.fileType === 'PDF'
          ? <PdfPages fallbackHeight={frameHeight} title={resource.title} uri={uri} width={Math.min(width, 760) - 40} />
          : <View style={styles.page}>{createElement('img', { src: uri, alt: resource.title, style: { display: 'block', width: '100%' } })}</View>}
        {resource.kind === 'Target' || resource.kind === 'Drill' ? <Text style={styles.hint}>Print at 100% ("Actual size") so targets are true size.</Text> : null}
      </View>
    </SheetPage>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12 },
  frame: { backgroundColor: '#ffffff', borderRadius: 12, overflow: 'hidden' },
  hint: { color: colors.muted, fontSize: 12, lineHeight: 17, textAlign: 'center' },
  page: { backgroundColor: '#ffffff', borderRadius: 8, overflow: 'hidden' },
  pages: { gap: 10 },
  status: { color: colors.muted, fontSize: 12, lineHeight: 17, textAlign: 'center' },
});
