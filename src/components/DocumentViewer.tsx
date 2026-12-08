// Opens a PDF or picture inside the app with a Close button (user, 2026-12-06: on the iPhone home-screen app a PDF opened in the
// app's own window, which has no back button). Web only: phones running the native app keep the share sheet (App.tsx).
// "Share or print" hands the file to the phone's share sheet (print at 100%, save to Files); where a browser cannot share files
// it opens the file in a new browser tab instead.
//
// PDFs are drawn with pdf.js, a free PDF-drawing library from Mozilla (user approved adding it, 2026-12-06): the iPhone's own
// display showed only page 1, too large for the screen. pdf.js is not part of the app's code bundle; pwa/finish-build.mjs copies
// it into the build's pdfjs/ folder and it is loaded the first time a PDF opens. If it cannot load, the phone's own display is used.
import { createElement, useEffect, useRef, useState } from 'react';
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

// Draws one page as a picture three times the screen width (sharp when zoomed).
async function drawPage(doc: PdfDocument, n: number, screenWidth: number, canvas: HTMLCanvasElement) {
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
  return picture ? URL.createObjectURL(picture) : undefined;
}

// the box the PDF scrolls in (the viewer's ScrollView), so pages are drawn by their distance from what is on screen
function scrollParent(node: HTMLElement): HTMLElement | null {
  for (let el = node.parentElement; el; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if (overflowY === 'auto' || overflowY === 'scroll') return el;
  }
  return null;
}

type Draw = (n: number, wanted: () => boolean) => Promise<string | undefined>;

// One page: a white box of the page's shape, drawn when it comes within about a screen and a half of the view and let go
// again when it is five screens away, so a long file (the 127-page rulebook, 2026-12-08) never holds every page in memory.
function PdfPageSlot({ n, ratio, title, draw }: { n: number; ratio: number; title: string; draw: Draw }) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [picture, setPicture] = useState<string>();
  useEffect(() => {
    if (!node) return undefined;
    const root = scrollParent(node);
    let alive = true;
    let wanted = false;
    let current: string | undefined;
    const near = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting || wanted) return;
      wanted = true;
      draw(n, () => alive && wanted).then((url) => {
        if (!url) { wanted = false; return; }
        if (!alive || !wanted) { URL.revokeObjectURL(url); return; }
        current = url;
        setPicture(url);
      });
    }, { root, rootMargin: '150% 0px' });
    const far = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) return;
      wanted = false;
      if (current) { URL.revokeObjectURL(current); current = undefined; setPicture(undefined); }
    }, { root, rootMargin: '500% 0px' });
    near.observe(node);
    far.observe(node);
    return () => { alive = false; near.disconnect(); far.disconnect(); if (current) URL.revokeObjectURL(current); };
  }, [node]);
  return (
    <View style={styles.page}>
      {createElement('div', { ref: setNode, style: { aspectRatio: `1 / ${ratio}`, background: '#ffffff', width: '100%' } },
        picture ? createElement('img', { src: picture, alt: `${title}, page ${n}`, style: { display: 'block', width: '100%' } }) : null)}
    </View>
  );
}

function PdfPages({ uri, title, width, fallbackHeight }: { uri: string; title: string; width: number; fallbackHeight: number }) {
  const [pdf, setPdf] = useState<{ doc: PdfDocument; ratios: number[] }>();
  const [failed, setFailed] = useState(false);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const canvas = useRef<HTMLCanvasElement>(undefined);
  const screenWidth = useRef(width); // the first width is kept: a later width change keeps the pages already drawn
  useEffect(() => {
    let stopped = false;
    let doc: PdfDocument | undefined;
    (async () => {
      const lib = await loadPdfJs();
      doc = await lib.getDocument({ url: uri, isEvalSupported: false, standardFontDataUrl: libraryFile('standard_fonts/') }).promise;
      const ratios: number[] = [];
      for (let n = 1; n <= doc.numPages && !stopped; n += 1) {
        const page = await doc.getPage(n);
        const size = page.getViewport({ scale: 1 });
        ratios.push(size.height / size.width);
      }
      if (!stopped) setPdf({ doc, ratios });
    })().catch(() => { if (!stopped) setFailed(true); });
    return () => {
      stopped = true;
      doc?.destroy();
      if (canvas.current) { canvas.current.width = 0; canvas.current.height = 0; }
    };
  }, [uri]);

  // one page is drawn at a time, in the order they come near the view; a page scrolled past before its turn is skipped
  const draw: Draw = (n, wanted) => {
    const job = queue.current.then(async () => {
      if (!pdf || !wanted()) return undefined;
      canvas.current ??= document.createElement('canvas');
      return drawPage(pdf.doc, n, screenWidth.current, canvas.current);
    }).catch(() => undefined);
    queue.current = job;
    return job;
  };

  if (failed) {
    return (
      <View style={[styles.frame, { height: fallbackHeight }]}>
        {createElement('iframe', { src: uri, title, style: { border: 0, height: '100%', width: '100%', background: '#ffffff' } })}
      </View>
    );
  }
  const total = pdf?.ratios.length;
  return (
    <View style={styles.pages}>
      <Text style={styles.status}>{total === undefined ? 'Loading…' : `${total} ${total === 1 ? 'page' : 'pages'}. Pinch to zoom.`}</Text>
      {pdf?.ratios.map((ratio, index) => <PdfPageSlot key={index} n={index + 1} ratio={ratio} title={title} draw={draw} />)}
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
