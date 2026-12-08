import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  TRACK_META,
  TRACK_ORDER,
  getRoadmapByTrack,
  getTierForLevel,
  type TrackId,
} from '../data/progression.ts';
import type { HunterState } from '../state/hunterLogic.ts';
import { COLORS, MONO_FONT } from '../theme/systemTheme.ts';
import { SystemBackdrop } from '../components/SystemBackdrop.tsx';

interface RoadmapScreenProps {
  state: HunterState;
}

export function RoadmapScreen({ state }: RoadmapScreenProps) {
  const [selectedTrack, setSelectedTrack] = useState<TrackId>('analog');
  const meta = TRACK_META[selectedTrack];
  const currentTier = getTierForLevel(state.level, state.difficultyOffset[selectedTrack]);
  const milestones = getRoadmapByTrack(selectedTrack);

  return (
    <SystemBackdrop>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Lộ trình Lv. 1 → 100</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsRow}>
          {TRACK_ORDER.map((track) => {
            const item = TRACK_META[track];
            const active = track === selectedTrack;
            return (
              <Pressable
                key={track}
                onPress={() => setSelectedTrack(track)}
                style={[
                  styles.pill,
                  active && { borderColor: item.accent, backgroundColor: `${item.accent}22` },
                ]}
              >
                <Ionicons name={item.icon} size={14} color={active ? item.accent : COLORS.textMuted} />
                <Text style={[styles.pillText, active && { color: item.accent }]}>{item.shortName}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {milestones.map((m) => {
          const isCurrent = m.tier === currentTier;
          const isPast = m.tier < currentTier;
          return (
            <View
              key={m.tier}
              style={[
                styles.tierCard,
                isCurrent && { borderColor: meta.accent, backgroundColor: 'rgba(16, 27, 51, 0.92)' },
                isPast && styles.pastCard,
              ]}
            >
              <View style={styles.tierTop}>
                <Text style={[styles.levelRange, { color: isCurrent ? meta.accent : COLORS.textMuted }]}>
                  {m.levelRange}
                </Text>
                {isCurrent && (
                  <Text style={[styles.currentBadge, { color: meta.accent, borderColor: meta.accent }]}>
                    HIỆN TẠI
                  </Text>
                )}
                {isPast && <Ionicons name="checkmark-circle" size={16} color={COLORS.emerald} />}
              </View>
              <Text style={styles.tierTitle}>{m.title}</Text>
              <Text style={styles.tierTarget}>{m.target}</Text>
            </View>
          );
        })}
      </ScrollView>
    </SystemBackdrop>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 36 },
  title: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 14,
  },
  pillsRow: {
    gap: 8,
    paddingBottom: 16,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: 'rgba(11, 19, 37, 0.8)',
  },
  pillText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  tierCard: {
    backgroundColor: 'rgba(11, 19, 37, 0.8)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.18)',
    padding: 14,
    marginBottom: 10,
  },
  pastCard: {
    borderColor: 'rgba(52, 211, 153, 0.35)',
    opacity: 0.78,
  },
  tierTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  levelRange: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
  },
  currentBadge: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  tierTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '700',
  },
  tierTarget: {
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
});
