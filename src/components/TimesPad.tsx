// A box for a list of times (Splits, Shot times) with the app's own keypad (user, 2026-12-23: "every time I press the space bar the
// number's keyboard disappears and the letter keyboard appears ... Is there a way to present the apps own keyboard so that only the
// applicable characters for an entry appear?"). The phone's number keyboard with a space goes back to letters after every space, and an
// app cannot stop it; boxes for one number keep the phone's digits-only keypad, which has no space. The phone's keyboard stays away
// (inputMode none) and a computer's keyboard still types.
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import { colors } from '../theme';

const rows = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', 'Delete']];

// the text after a key: one point in a number, one space between numbers
export function pressKey(text: string, key: string) {
  if (key === 'Delete') return text.slice(0, -1);
  if (key === 'Space') return !text || text.endsWith(' ') ? text : `${text} `;
  if (key === '.' && text.split(/[\s,]+/).pop()!.includes('.')) return text;
  return text + key;
}

export function TimesInput({ value, onChangeText, ...props }: Omit<TextInputProps, 'value' | 'onChangeText'> & { value: string; onChangeText: (text: string) => void }) {
  const [open, setOpen] = useState(false);
  const input = useRef<TextInput>(null);
  const pad = useRef<View>(null);
  const latest = useRef(value);
  latest.current = value;
  const lastKey = useRef(0);
  const closing = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(closing.current), []);
  // the whole keypad in view when it opens
  useEffect(() => {
    if (open && Platform.OS === 'web') (pad.current as unknown as HTMLElement | null)?.scrollIntoView({ block: 'nearest' });
  }, [open]);
  const show = () => { clearTimeout(closing.current); setOpen(true); };
  // on to another box: the keypad goes, a moment later so the page does not move under the tap; a tap on the keypad itself keeps it
  const leave = () => {
    closing.current = setTimeout(() => {
      const inAnotherBox = Platform.OS === 'web' && ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName ?? '');
      if (inAnotherBox || Date.now() - lastKey.current > 400) setOpen(false);
    }, 200);
  };
  const press = (key: string) => {
    lastKey.current = Date.now();
    const next = pressKey(latest.current, key);
    latest.current = next;
    onChangeText(next);
  };
  const done = () => { clearTimeout(closing.current); setOpen(false); input.current?.blur(); };
  // on the web a press on a key must not take the cursor out of the box
  const keepFocus = Platform.OS === 'web' ? { onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault() } : {};
  return (
    <>
      <TextInput {...props} inputMode="none" onBlur={leave} onChangeText={onChangeText} onFocus={show} onPressIn={show} ref={input} value={value} />
      {open ? (
        <View ref={pad} style={styles.pad} {...keepFocus}>
          {rows.map((row) => (
            <View key={row[0]} style={styles.row}>
              {row.map((key) => (
                <Pressable accessibilityLabel={key === '.' ? 'Point' : key} accessibilityRole="button" key={key} onPress={() => press(key)} onPressIn={() => { lastKey.current = Date.now(); }} style={({ pressed }) => [styles.key, pressed && styles.pressed]}>
                  {key === 'Delete' ? <Ionicons color={colors.text} name="backspace-outline" size={22} /> : <Text style={styles.keyText}>{key}</Text>}
                </Pressable>
              ))}
            </View>
          ))}
          <View style={styles.row}>
            <Pressable accessibilityRole="button" onPress={() => press('Space')} onPressIn={() => { lastKey.current = Date.now(); }} style={({ pressed }) => [styles.key, styles.space, pressed && styles.pressed]}><Text style={styles.wordText}>Space</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={done} style={({ pressed }) => [styles.key, styles.done, pressed && styles.pressed]}><Text style={[styles.wordText, styles.doneText]}>Done</Text></Pressable>
          </View>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  pad: { gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  key: { alignItems: 'center', backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 8, borderWidth: 1, flex: 1, height: 48, justifyContent: 'center' },
  space: { flex: 2 },
  done: { backgroundColor: colors.accent, borderColor: colors.accent },
  pressed: { opacity: 0.6 },
  keyText: { color: colors.text, fontSize: 22, fontWeight: '700' },
  wordText: { color: colors.text, fontSize: 15, fontWeight: '800' },
  doneText: { color: colors.background },
});
