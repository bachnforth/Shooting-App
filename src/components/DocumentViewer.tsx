// Opens a PDF or picture inside the app with a Close button (user, 2026-12-06: on the iPhone home-screen app a PDF opened in the
// app's own window, which has no back button). Web only: phones running the native app keep the share sheet (App.tsx).
// "Share or print" hands the file to the phone's share sheet (print at 100%, save to Files); where a browser cannot share files
// it opens the file in a new browser tab instead.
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

export function DocumentViewerHost() {
  const [shown, setShown] = useState<Shown>();
  const { height } = useWindowDimensions();
  useEffect(() => { listener = setShown; return () => { listener = undefined; }; }, []);
  if (!shown) return null;
  const { resource, uri } = shown;
  const frameHeight = Math.max(320, height - 190);
  return (
    <SheetPage eyebrow={resource.publisher} title={resource.title} onClose={() => setShown(undefined)}>
      <View style={styles.body}>
        <SecondaryButton label="Share or print" onPress={() => shareOrOpen(resource, uri)} />
        <View style={[styles.frame, { height: frameHeight }]}>
          {resource.fileType === 'PDF'
            ? createElement('iframe', { src: uri, title: resource.title, style: { border: 0, height: '100%', width: '100%', background: '#ffffff' } })
            : createElement('img', { src: uri, alt: resource.title, style: { display: 'block', width: '100%' } })}
        </View>
        {resource.kind === 'Target' || resource.kind === 'Drill' ? <Text style={styles.hint}>Print at 100% ("Actual size") so targets are true size.</Text> : null}
      </View>
    </SheetPage>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12 },
  frame: { backgroundColor: '#ffffff', borderRadius: 12, overflow: 'hidden' },
  hint: { color: colors.muted, fontSize: 12, lineHeight: 17, textAlign: 'center' },
});
