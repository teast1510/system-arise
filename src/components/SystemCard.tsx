import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { COLORS, sharedStyles } from '../theme/systemTheme.ts';

interface SystemCardProps {
  children: React.ReactNode;
  variant?: 'default' | 'boss';
  style?: ViewStyle;
}

export function SystemCard({ children, variant = 'default', style }: SystemCardProps) {
  const isBoss = variant === 'boss';
  const accent = isBoss ? COLORS.crimson : COLORS.cyan;

  return (
    <View
      style={[
        styles.card,
        isBoss ? styles.bossCard : styles.defaultCard,
        isBoss ? sharedStyles.crimsonGlow : sharedStyles.cyanGlow,
        style,
      ]}
    >
      <View style={[styles.corner, styles.tl, { borderColor: accent }]} />
      <View style={[styles.corner, styles.tr, { borderColor: accent }]} />
      <View style={[styles.corner, styles.bl, { borderColor: accent }]} />
      <View style={[styles.corner, styles.br, { borderColor: accent }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  defaultCard: {
    backgroundColor: COLORS.panel,
    borderColor: COLORS.border,
  },
  bossCard: {
    backgroundColor: '#160B14',
    borderColor: COLORS.crimsonBorder,
  },
  corner: {
    position: 'absolute',
    width: 10,
    height: 10,
  },
  tl: { top: -1, left: -1, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 6 },
  tr: { top: -1, right: -1, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 6 },
  bl: { bottom: -1, left: -1, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 6 },
  br: { bottom: -1, right: -1, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 6 },
});
