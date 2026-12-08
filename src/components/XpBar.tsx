import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, MONO_FONT } from '../theme/systemTheme.ts';

interface XpBarProps {
  currentXp: number;
  neededXp: number;
  level: number;
}

export function XpBar({ currentXp, neededXp, level }: XpBarProps) {
  const pct = level >= 100 ? 100 : Math.min(100, Math.max(0, (currentXp / Math.max(1, neededXp)) * 100));

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label}>Kinh nghiệm</Text>
        <Text style={styles.numbers}>
          {level >= 100 ? 'MAX LEVEL' : `${currentXp} / ${neededXp} XP`}
        </Text>
      </View>
      <View style={styles.track}>
        <LinearGradient
          colors={['#3B7BFF', '#7AA7FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${Math.max(pct, pct > 0 ? 4 : 0)}%` }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 18,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  numbers: {
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
  },
  track: {
    height: 8,
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 99,
  },
});
