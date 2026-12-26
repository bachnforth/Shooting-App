import { Ionicons } from '@expo/vector-icons';
import { createContext, ReactNode, RefObject, useContext, useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';

import { colors, inputTextSize } from '../theme';
import { NumberInput, OnTyping } from './NumberPad';

// Ask before something that cannot be undone: the phone's own dialog, or plain confirm() on the web (Alert shows no buttons there,
// so a delete behind it never happened in the live copy or the iPhone web app)
export function confirmThen(title: string, message: string, action: string, onYes: () => void) {
  if (Platform.OS === 'web') { if (globalThis.confirm?.(`${title}\n\n${message}`)) onYes(); return; }
  Alert.alert(title, message, [{ text: 'Cancel', style: 'cancel' }, { text: action, style: 'destructive', onPress: onYes }]);
}

// Tell the user something went wrong: the phone's own dialog, or plain alert() on the web (Alert shows nothing there; app review R6,
// user 2026-12-12: "Yes, make the fix")
export function notice(title: string, message: string) {
  if (Platform.OS === 'web') { globalThis.alert?.(`${title}\n\n${message}`); return; }
  Alert.alert(title, message);
}

// A full-screen page that slides up over the drill page (Score a run on classifiers, Train Exit / Entry on Skills drills).
// footer: buttons in a bar fixed at the bottom, outside the scrolling page (the Skills rep pages, user 2026-12-09: "guided and easy
// with minimal searching/scrolling"); scrollRef: lets a page scroll a new part into view.
export function SheetPage({ eyebrow, title, onClose, children, footer, scrollRef }: { eyebrow: string; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; scrollRef?: RefObject<ScrollView | null> }) {
  // a page's content can put its own buttons in the fixed bar (SheetFooter): the scorecards' Next string / See results / Save result
  const [slotFooter, setSlotFooter] = useState<ReactNode>(null);
  const shown = footer ?? slotFooter;
  return (
    <SheetFooterContext.Provider value={setSlotFooter}>
    <Modal animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet" visible>
      <SafeAreaView style={styles.sheetPage}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetFlex}>
          <ScrollView contentContainerStyle={styles.sheetContent} keyboardShouldPersistTaps="handled" ref={scrollRef}>
            <View style={styles.sheetHeader}>
              <View style={styles.sheetFlex}>
                <Text style={styles.sheetEyebrow}>{eyebrow}</Text>
                <Text style={styles.sheetTitle}>{title}</Text>
              </View>
              <Pressable accessibilityLabel="Close" onPress={onClose} style={styles.sheetClose}><Ionicons color={colors.text} name="close" size={24} /></Pressable>
            </View>
            {children}
          </ScrollView>
          {shown ? <View style={styles.sheetFooter}>{shown}</View> : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
    </SheetFooterContext.Provider>
  );
}

const SheetFooterContext = createContext<((footer: ReactNode) => void) | null>(null);

// Buttons for the fixed bar at the bottom of a SheetPage, set from inside the page (guided scorecards, copied from the Skills rep
// page's Finish / Next rep bar). Outside a SheetPage they show where they stand.
export function SheetFooter({ children }: { children: ReactNode }) {
  const setFooter = useContext(SheetFooterContext);
  useEffect(() => { setFooter?.(children); }, [setFooter, children]);
  useEffect(() => () => setFooter?.(null), [setFooter]);
  return setFooter ? null : <View style={styles.inlineFooter}>{children}</View>;
}

// The bar's two buttons, as on the Skills pages: a smaller one on the left (optional), the main one on the right
export function FooterButtons({ left, right }: { left?: { label: string; onPress: () => void } | null; right: { label: string; onPress: () => void; disabled?: boolean } }) {
  return (
    <>
      {left ? <View style={styles.footerLeft}><SecondaryButton label={left.label} onPress={left.onPress} /></View> : null}
      <View style={styles.footerRight}><PrimaryButton disabled={right.disabled} label={right.label} onPress={right.onPress} /></View>
    </>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <Pressable hitSlop={8} onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Pill({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return (
    <View style={[styles.pill, active && styles.pillActive]}>
      <Text style={[styles.pillText, active && styles.pillTextActive]}>{children}</Text>
    </View>
  );
}

export function PrimaryButton({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <Text style={styles.primaryButtonText}>{label}</Text>
    </Pressable>
  );
}

// accent: amber outline and text, for the Undo / Clear buttons (user, 2026-12-05), so they stand out without looking like the main (filled) button.
export function SecondaryButton({ label, onPress, accent = false }: { label: string; onPress: () => void; accent?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryButton, accent && styles.secondaryButtonAccent, pressed && styles.pressed]}>
      <Text style={[styles.secondaryButtonText, accent && styles.secondaryButtonTextAccent]}>{label}</Text>
    </Pressable>
  );
}

// Tap-to-type standard for every single-line box in the app: tapping selects the existing value
// so typing replaces it. iPhone web views often ignore selectTextOnFocus, so web also selects after focus.
export function selectAllOnWeb(event: { target: unknown }) {
  if (Platform.OS !== 'web') return;
  const input = event.target as { value?: string; select?: () => void; setSelectionRange?: (start: number, end: number) => void };
  const selectAll = () => {
    try {
      input.select?.();
      input.setSelectionRange?.(0, input.value?.length ?? 0);
    } catch {
      // Selection is a convenience only.
    }
  };
  const before = input.value;
  selectAll();
  // Select again once the browser has placed the caret, but not if typing has already started (it would swallow the first letter).
  setTimeout(() => { if (input.value === before) selectAll(); }, 60);
}

// The app's one control for choosing one option from a list (user, 2026-12-08: "let's have a standard for selecting options ... the
// drop downs maintain a cleaner look"): the chosen option in a box with a chevron; tapping it lists the options under it. Sized like
// Field; `compact` is the scorecards' smaller size (their WorksheetField boxes). Pills are only tags (labels on a page), never choices.
// notes: a few words shown under an option in the open list, where the choice has a cost to weigh (first-time user review item 10:
// the Skills' Tap hits). The page shows the chosen option's note under the closed box, so the words are written once.
export function Dropdown({ label, value, options, onChange, compact = false, style, notes }: { label: string; value: string; options: readonly string[]; onChange: (option: string) => void; compact?: boolean; style?: StyleProp<ViewStyle>; notes?: Partial<Record<string, string>> }) {
  const [open, setOpen] = useState(false);
  const fixed = options.length < 2;
  return (
    <View style={[compact ? styles.dropdownCompact : styles.fieldWrap, style]}>
      <Text style={compact ? styles.compactLabel : styles.fieldLabel}>{label}</Text>
      <Pressable accessibilityHint={value} accessibilityLabel={label} accessibilityRole="button" accessibilityState={{ expanded: open, disabled: fixed }} disabled={fixed} onPress={() => setOpen((current) => !current)} style={[compact ? styles.compactBox : styles.field, styles.dropdownBox]}>
        {/* a long choice takes the lines it needs, so its end is never cut off: Modern Samurai's open holster lost its +0.20 s (2026-12-26) */}
        <Text style={[styles.dropdownValue, compact && styles.compactValue]}>{value}</Text>
        {fixed ? null : <Ionicons color={colors.accent} name={open ? 'chevron-up' : 'chevron-down'} size={18} />}
      </Pressable>
      {open ? (
        <View style={styles.dropdownList}>
          {options.map((option) => (
            <Pressable accessibilityRole="button" key={option} onPress={() => { onChange(option); setOpen(false); }} style={({ pressed }) => [styles.dropdownOption, pressed && styles.dropdownPressed]}>
              <Text style={[styles.dropdownOptionText, option === value && styles.dropdownChosen]}>{option}</Text>
              {notes?.[option] ? <Text style={styles.dropdownOptionNote}>{notes[option]}</Text> : null}
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

// small: the scorecard look (small capital labels, as on every scorecard; app review S3, user 2026-12-12)
export function Field({ label, small = false, onTyping, ...props }: TextInputProps & { label: string; small?: boolean; onTyping?: OnTyping }) {
  // a number box types on the app's own keypad (NumberPad.tsx); a box for words on the phone's keyboard
  const keys = props.keyboardType === 'number-pad' ? 'whole' : props.keyboardType === 'decimal-pad' ? 'decimal' : undefined;
  if (keys) {
    const { keyboardType: _, inputMode: __, ...rest } = props;
    return (
      <View style={small ? styles.smallFieldWrap : styles.fieldWrap}>
        <Text style={small ? styles.smallFieldLabel : styles.fieldLabel}>{label}</Text>
        <NumberInput keys={keys} onFocus={selectAllOnWeb} onTyping={onTyping} placeholderTextColor={colors.muted} selectionColor={colors.accent} selectTextOnFocus style={[styles.field, small && styles.smallField]} {...rest} />
      </View>
    );
  }
  return (
    <View style={small ? styles.smallFieldWrap : styles.fieldWrap}>
      <Text style={small ? styles.smallFieldLabel : styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        selectionColor={colors.accent}
        selectTextOnFocus={!props.multiline}
        onFocus={props.multiline ? undefined : selectAllOnWeb}
        style={[styles.field, small && styles.smallField, props.multiline && styles.fieldMultiline]}
        {...props}
      />
    </View>
  );
}

// Field for a list of times, typed on the app's own keypad (NumberPad.tsx)
export function TimesField({ label, small = false, ...props }: { label: string; small?: boolean; value: string; placeholder?: string; onChangeText: (text: string) => void; onTyping?: OnTyping }) {
  return (
    <View style={small ? styles.smallFieldWrap : styles.fieldWrap}>
      <Text style={small ? styles.smallFieldLabel : styles.fieldLabel}>{label}</Text>
      <NumberInput keys="times" placeholderTextColor={colors.muted} selectionColor={colors.accent} style={[styles.field, small && styles.smallField]} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  sheetPage: { backgroundColor: colors.background, flex: 1 },
  sheetFlex: { flex: 1 },
  sheetContent: { paddingBottom: 36, paddingHorizontal: 20, paddingTop: 20 },
  footerLeft: { flex: 1 },
  footerRight: { flex: 2 },
  inlineFooter: { flexDirection: 'row', gap: 12 },
  sheetFooter: { backgroundColor: colors.background, borderTopColor: colors.border, borderTopWidth: 1, flexDirection: 'row', gap: 12, paddingBottom: 20, paddingHorizontal: 20, paddingTop: 12 },
  sheetHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  sheetEyebrow: { color: colors.accent, fontSize: 12, fontWeight: '900', letterSpacing: 0.8, textTransform: 'uppercase' },
  sheetTitle: { color: colors.text, fontSize: 22, fontWeight: '900', marginTop: 3 },
  sheetClose: { alignItems: 'center', backgroundColor: colors.surface, borderRadius: 22, height: 44, justifyContent: 'center', width: 44 },
  eyebrow: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.7,
    textTransform: 'uppercase',
  },
  sectionTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 28,
  },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  sectionAction: { color: colors.accent, fontSize: 15, fontWeight: '700' },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceRaised,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  pillActive: { backgroundColor: colors.accentSoft },
  pillText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  pillTextActive: { color: colors.accent },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: 14,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 20,
  },
  primaryButtonText: { color: colors.background, fontSize: 15, fontWeight: '900' },
  secondaryButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    justifyContent: 'center',
    // Same height as the main (filled) button, so a pair side by side lines up (user, 2026-12-12: Skills rep page, "the buttons are different sizes"; was 48).
    minHeight: 52,
    paddingHorizontal: 20,
  },
  secondaryButtonText: { color: colors.text, fontSize: 15, fontWeight: '700' },
  secondaryButtonAccent: { borderColor: colors.accent, borderWidth: 2 },
  secondaryButtonTextAccent: { color: colors.accent, fontWeight: '800' },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.4 },
  fieldWrap: { gap: 8, marginBottom: 16 },
  fieldLabel: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  field: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    color: colors.text,
    fontSize: inputTextSize,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  fieldMultiline: { minHeight: 92, textAlignVertical: 'top' },
  smallFieldWrap: { gap: 4 },
  smallFieldLabel: { color: colors.muted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  smallField: { borderRadius: 8, minHeight: 44, paddingHorizontal: 12, paddingVertical: 8 },
  dropdownBox: { alignItems: 'center', flexDirection: 'row', gap: 8, justifyContent: 'space-between' },
  dropdownValue: { color: colors.text, flexShrink: 1, fontSize: 15 },
  dropdownList: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 8, borderWidth: 1, overflow: 'hidden' },
  dropdownOption: { paddingHorizontal: 16, paddingVertical: 12 },
  dropdownPressed: { backgroundColor: colors.accentSoft },
  dropdownOptionText: { color: colors.text, fontSize: 15 },
  dropdownChosen: { color: colors.accent },
  dropdownOptionNote: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 4 },
  // the scorecards' size (FiftyRoundWorksheet's WorksheetField)
  dropdownCompact: { gap: 4 },
  compactLabel: { color: colors.muted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  compactBox: { backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: 8, borderWidth: 1, minHeight: 44, paddingHorizontal: 12, paddingVertical: 8 },
  compactValue: { fontSize: 15 },
});
