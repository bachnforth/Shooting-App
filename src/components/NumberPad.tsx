// The app's own number keypad, on every box that takes numbers (user, 2026-12-23: "every time I press the space bar the number's
// keyboard disappears and the letter keyboard appears ... only the applicable characters for an entry appear", then "I want to use the
// app's keyboard everywhere in the app"). It docks at the bottom of the screen as a phone's keyboard does, stays open from one number
// box to the next, and has only the keys the box can use. Boxes for words (names, notes, search) keep the phone's keyboard, for its
// letters, spelling and dictation. A computer's keyboard still types.
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import { colors } from '../theme';
import { giveRoomBack, makeRoom } from './keyboardRoom';
import { Portal } from './Portal';

// whole: a count; decimal: one time or number with a point; times: a list of times, with a space between them
export type NumberKeys = 'whole' | 'decimal' | 'times';
const web = Platform.OS === 'web';
const nativeKeyboard = { whole: 'number-pad', decimal: 'decimal-pad', times: 'numbers-and-punctuation' } as const;
const notAllowed = { whole: /[^\d]/g, decimal: /[^\d.]/g, times: /[^\d.,\s]/g };

// the text and cursor after a key, typed over what is selected: one point in a number, one space between numbers
export function pressKey(text: string, start: number, end: number, key: string): { text: string; caret: number } {
  let before = text.slice(0, start);
  const after = text.slice(end);
  if (key === 'Delete') {
    if (start === end) before = before.slice(0, -1);
    return { text: before + after, caret: before.length };
  }
  const same = { text, caret: end };
  if (key === ' ' && (!before || /\s$/.test(before) || /^\s/.test(after))) return same;
  if (key === '.' && `${before.split(/[\s,]+/).pop()}${after.split(/[\s,]+/)[0]}`.includes('.')) return same;
  return { text: before + key + after, caret: before.length + key.length };
}

// the box whose keypad is open: opening another closes it
let closeOpen: (() => void) | undefined;

// A time still being typed gets no verdict: the 4 of 4.21 would pass a par of 4.00 (user, 2026-12-26: "make the scorecards wait until the
// time is typed"). It is typed once it has its hundredths, as a timer shows it, or once its box is left. A page that judges a time keeps
// which one is being typed (its place on the page: a string's index) and shows it as if its box were still empty; what it saves never waits
export type OnTyping = (typing: boolean) => void;
export function useTyping() {
  const [typingAt, setTypingAt] = useState<number>();
  return [typingAt, (index: number): OnTyping => (typing) => setTypingAt(typing ? index : undefined)] as const;
}
// told before the page is drawn, so a verdict on half a time never shows
export function useTellTyping(typing: boolean, onTyping?: OnTyping) {
  useLayoutEffect(() => {
    if (!typing) return undefined;
    onTyping?.(true);
    return () => onTyping?.(false);
  }, [typing]);
}

type NumberInputProps = Omit<TextInputProps, 'value' | 'onChangeText' | 'inputMode' | 'keyboardType'> & { keys: NumberKeys; value?: string; onChangeText?: (text: string) => void; onTyping?: OnTyping };
export function NumberInput({ keys, value = '', onChangeText, onFocus, onTyping, ...props }: NumberInputProps) {
  const [open, setOpen] = useState(false);
  const input = useRef<TextInput>(null);
  const pad = useRef<View>(null);
  const caret = useRef<number | undefined>(undefined);
  const box = () => input.current as unknown as HTMLInputElement | null;
  const close = useRef(() => setOpen(false)).current;
  const show = () => {
    if (!web) return;
    if (closeOpen !== close) closeOpen?.();
    closeOpen = close;
    setOpen(true);
  };
  const type = (text: string) => onChangeText?.(text.replace(notAllowed[keys], ''));
  useTellTyping(open && !/\.\d{2,}\s*$/.test(value), onTyping);

  // the cursor stays where the key put it
  useLayoutEffect(() => {
    if (caret.current === undefined) return;
    box()?.setSelectionRange(caret.current, caret.current);
    caret.current = undefined;
  }, [value]);

  // while open: room to scroll under the page, the box above the keypad (keyboardRoom.ts), and a tap anywhere else closes it
  useLayoutEffect(() => {
    const element = box();
    const panel = pad.current as unknown as HTMLElement | null;
    if (!open || !element || !panel) return undefined;
    makeRoom(close, element, panel.offsetHeight, panel.getBoundingClientRect().top);
    // judged where the tap began: opening can scroll the page under the tap that opened it
    let away = false;
    const down = (event: Event) => { const target = event.target as Node; away = !panel.contains(target) && target !== element; };
    const outside = () => { if (away) setOpen(false); };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('click', outside, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('click', outside, true);
      giveRoomBack(close);
    };
  }, [open]);
  useEffect(() => () => { if (closeOpen === close) closeOpen = undefined; }, []);

  // the Tab key, or a box for words: the keypad goes
  const leave = () => {
    if (web) setTimeout(() => {
      const next = document.activeElement;
      if (next && next !== document.body && next !== box()) setOpen(false);
    }, 0);
  };
  const press = (key: string) => {
    const element = box();
    if (!element) return;
    const text = element.value;
    const next = pressKey(text, element.selectionStart ?? text.length, element.selectionEnd ?? text.length, key);
    if (next.text === text) return;
    caret.current = next.caret;
    onChangeText?.(next.text);
  };
  const done = () => { setOpen(false); input.current?.blur(); };

  const keyOf = (key: string, flex = 1) => (
    <Pressable accessibilityLabel={key === '.' ? 'Point' : key} accessibilityRole="button" focusable={false} key={key} onPress={() => press(key)} style={({ pressed }) => [styles.key, { flex }, pressed && styles.pressed]}>
      <Text style={styles.keyText}>{key}</Text>
    </Pressable>
  );
  // a press on the keypad must not take the cursor out of the box
  const keepFocus = web ? { onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault() } : {};
  return (
    <>
      <TextInput {...props} {...(web ? { inputMode: 'none' as const } : { keyboardType: nativeKeyboard[keys] })} onBlur={leave} onChangeText={type} onFocus={(event) => { show(); onFocus?.(event); }} onPressIn={show} ref={input} value={value} />
      {open ? (
        <Portal>
          <View ref={pad} style={[styles.pad, dock]} {...keepFocus}>
            <View style={styles.inner}>
              <View style={styles.digits}>
                {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']].map((row) => <View key={row[0]} style={styles.row}>{row.map((key) => keyOf(key))}</View>)}
                <View style={styles.row}>{keys === 'whole' ? null : keyOf('.')}{keyOf('0', keys === 'whole' ? 1 : 2)}</View>
              </View>
              <View style={styles.side}>
                <Pressable accessibilityLabel="Delete" accessibilityRole="button" focusable={false} onPress={() => press('Delete')} style={({ pressed }) => [styles.key, styles.fill, pressed && styles.pressed]}><Ionicons color={colors.text} name="backspace-outline" size={22} /></Pressable>
                {keys === 'times' ? <Pressable accessibilityRole="button" focusable={false} onPress={() => press(' ')} style={({ pressed }) => [styles.key, styles.tall, pressed && styles.pressed]}><Text style={styles.wordText}>Space</Text></Pressable> : null}
                <Pressable accessibilityRole="button" focusable={false} onPress={done} style={({ pressed }) => [styles.key, keys === 'times' ? styles.fill : styles.tall, styles.done, pressed && styles.pressed]}><Text style={[styles.wordText, styles.doneText]}>Done</Text></Pressable>
              </View>
            </View>
          </View>
        </Portal>
      ) : null}
    </>
  );
}

const KEY = 48;
// over the sheets, and clear of the phone's home bar
const dock = { position: 'fixed', zIndex: 10001, paddingBottom: 'max(12px, env(safe-area-inset-bottom))' } as unknown as { zIndex: number };
const styles = StyleSheet.create({
  pad: { alignItems: 'center', backgroundColor: colors.surface, borderTopColor: colors.border, borderTopWidth: 1, bottom: 0, left: 0, paddingHorizontal: 12, paddingTop: 12, right: 0 },
  inner: { flexDirection: 'row', gap: 8, maxWidth: 480, width: '100%' },
  digits: { flex: 3, gap: 8 },
  side: { flex: 1, gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  key: { alignItems: 'center', backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 8, borderWidth: 1, justifyContent: 'center', minHeight: KEY },
  fill: { flexBasis: KEY, flexGrow: 0 },
  tall: { flexBasis: KEY, flexGrow: 1 },
  done: { backgroundColor: colors.accent, borderColor: colors.accent },
  pressed: { opacity: 0.6 },
  keyText: { color: colors.text, fontSize: 22, fontWeight: '700' },
  wordText: { color: colors.text, fontSize: 15, fontWeight: '800' },
  doneText: { color: colors.background },
});
