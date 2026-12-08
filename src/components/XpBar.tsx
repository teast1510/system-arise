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
        <Text style={styles.label}>EXP</Text>
        <Text style={styles.numbers}>
          {level >= 100 ? 'MAX LEVEL' : `${currentXp} / ${neededXp} XP (${Math.round(pct)}%)`}
        </Text>
      </View>
      <View style={styles.track}>
        <LinearGradient
          colors={[COLORS.blue, COLORS.cyan]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${pct}%` }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    color: COLORS.cyan,
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  numbers: {
    color: COLORS.textMuted,
    fontFamily: MONO_FONT,
    fontSize: 11,
  },
  track: {
    height: 10,
    borderRadius: 99,
    backgroundColor: '#0A192F',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 99,
  },
});
