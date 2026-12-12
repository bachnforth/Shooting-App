import { Image, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';
import { Drill } from '../types';
import { Card } from './Ui';

const loadedMagazineArtwork = require('../../assets/ui/magazine-loaded-card-v2.png');
const emptyMagazineArtwork = require('../../assets/ui/magazine-empty-card-v2.png');
const rifleMagazineArtwork = require('../../assets/ui/rifle-magazine-card-mirrored.png');

export function MagazineLoadout({ loadout }: { loadout: NonNullable<Drill['loadout']> }) {
  return (
    <Card style={styles.card}>
      <Text style={styles.eyebrow}>Magazine loadout</Text>
      {loadout.map((group, groupIndex) => (
        <View key={`${group.title ?? 'loadout'}-${groupIndex}`} style={styles.group}>
          {group.title ? <Text style={styles.groupTitle}>{group.title}</Text> : null}
          <View style={styles.row}>
            {group.magazines.map((item, index) => {
              const empty = item.rounds === 'Empty';
              const rifle = item.firearm === 'Rifle';
              return (
                <View key={`${item.label}-${index}`} style={styles.item}>
                  <View style={styles.artworkCrop}>
                    {rifle ? <RifleMagazineArtwork empty={empty} /> : <MagazineArtwork empty={empty} />}
                  </View>
                  <View style={styles.labelBracket}>
                    <View style={styles.bracketLeft} />
                    <View style={styles.labelText}>
                      <Text numberOfLines={1} style={styles.magLabel}>{item.label}</Text>
                      <Text style={styles.rounds}>{typeof item.rounds === 'number' ? `${item.rounds} ${item.rounds === 1 ? 'rd' : 'rds'}` : item.rounds}</Text>
                    </View>
                    <View style={styles.bracketRight} />
                  </View>
                </View>
              );
            })}
          </View>
          {group.note ? <Text style={styles.note}>{group.note}</Text> : null}
        </View>
      ))}
    </Card>
  );
}

export function CompactMagazineLoadout({ group }: { group: NonNullable<Drill['loadout']>[number] }) {
  return (
    // One magazine with no note needs only one 70px column, so the steps get the
    // rest of the card (Eric, 2026-12-12: step 1 wrapped to a lone word).
    <View style={[styles.compactLoadout, group.magazines.length === 1 && !group.note && styles.compactLoadoutSingle]}>
      <Text style={styles.compactEyebrow}>Loadout</Text>
      <View style={styles.compactRow}>
        {group.magazines.map((item, index) => {
          const empty = item.rounds === 'Empty';
          return (
            <View key={`${item.label}-${index}`} style={styles.compactItem}>
              <View style={styles.compactArtworkCrop}>
                {item.firearm === 'Rifle' ? <RifleMagazineArtwork compact empty={empty} /> : <MagazineArtwork compact empty={empty} />}
              </View>
              <Text numberOfLines={2} style={styles.compactMagLabel}>{item.label}</Text>
              <Text style={styles.compactRounds}>{typeof item.rounds === 'number' ? `${item.rounds} ${item.rounds === 1 ? 'rd' : 'rds'}` : item.rounds}</Text>
            </View>
          );
        })}
      </View>
      {group.note ? <Text style={styles.compactNote}>{group.note}</Text> : null}
    </View>
  );
}

function RifleMagazineArtwork({ empty, compact = false }: { empty: boolean; compact?: boolean }) {
  return <Image resizeMode="contain" source={rifleMagazineArtwork} style={[compact ? styles.compactArtwork : styles.artwork, empty && styles.emptyRifleArtwork]} />;
}

function MagazineArtwork({ empty, compact = false }: { empty: boolean; compact?: boolean }) {
  const source = empty ? emptyMagazineArtwork : loadedMagazineArtwork;
  return <Image resizeMode="contain" source={source} style={compact ? styles.compactArtwork : styles.artwork} />;
}

const styles = StyleSheet.create({
  card: { gap: 13, overflow: 'hidden' },
  eyebrow: { color: colors.muted, fontSize: 12, fontWeight: '900', letterSpacing: 1.4, textAlign: 'center', textTransform: 'uppercase' },
  group: { alignItems: 'stretch', borderTopColor: colors.border, borderTopWidth: 1, gap: 8, paddingTop: 12 },
  groupTitle: { color: colors.text, fontSize: 13, fontWeight: '900', textAlign: 'center' },
  note: { color: colors.muted, fontSize: 12, lineHeight: 17, textAlign: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  item: { alignItems: 'center', width: 90 },
  artworkCrop: { backgroundColor: colors.surface, height: 140, overflow: 'hidden', width: 82 },
  artwork: { height: 140, width: 82 },
  compactLoadout: { alignItems: 'center', borderLeftColor: colors.border, borderLeftWidth: 1, flexShrink: 0, gap: 5, paddingLeft: 10, width: 154 },
  compactLoadoutSingle: { width: 90 },
  compactEyebrow: { color: colors.muted, fontSize: 12, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' },
  compactRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'center', rowGap: 8 },
  compactItem: { alignItems: 'center', width: 70 },
  compactArtworkCrop: { alignItems: 'center', backgroundColor: colors.surface, height: 70, justifyContent: 'center', overflow: 'hidden', width: 41 },
  compactArtwork: { height: 70, width: 41 },
  compactMagLabel: { color: colors.text, fontSize: 12, fontWeight: '800', lineHeight: 15, marginTop: 3, maxWidth: 70, textAlign: 'center' },
  compactRounds: { color: colors.accent, fontSize: 12, fontWeight: '900', marginTop: 1 },
  compactNote: { color: colors.muted, fontSize: 12, lineHeight: 17, textAlign: 'center' },
  labelBracket: { alignItems: 'stretch', flexDirection: 'row', marginTop: 8, minHeight: 45 },
  labelText: { alignItems: 'center', justifyContent: 'center', minWidth: 68, paddingHorizontal: 3 },
  magLabel: { color: colors.text, fontSize: 12, fontWeight: '900' },
  rounds: { color: colors.accent, fontSize: 18, fontWeight: '900', marginTop: 2 },
  bracketLeft: { borderBottomColor: colors.accent, borderBottomWidth: 3, borderLeftColor: colors.accent, borderLeftWidth: 3, borderTopColor: colors.accent, borderTopWidth: 3, width: 8 },
  bracketRight: { borderBottomColor: colors.accent, borderBottomWidth: 3, borderRightColor: colors.accent, borderRightWidth: 3, borderTopColor: colors.accent, borderTopWidth: 3, width: 8 },
  emptyRifleArtwork: { opacity: 0.5 },
});
