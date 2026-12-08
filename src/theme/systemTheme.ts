import { Platform, StyleSheet } from 'react-native';

// OLED-first refined dark palette (60/30/10):
// 60% obsidian canvas (#07080C), 30% elevated slate (#12151F), 10% Monarch Blue (#4F8CFF)
export const COLORS = {
  bg: '#07080C',
  bgTop: '#0C101B',
  surface: '#12151F',
  surfaceRaised: '#191E2C',
  hairline: 'rgba(255, 255, 255, 0.07)',
  hairlineStrong: 'rgba(255, 255, 255, 0.13)',
  accent: '#4F8CFF',
  accentSoft: 'rgba(79, 140, 255, 0.14)',
  accentBorder: 'rgba(79, 140, 255, 0.35)',
  cyan: '#4F8CFF',
  blue: '#6EA4FF',
  purple: '#9D7BFF',
  crimson: '#FF4D5A',
  crimsonSurface: '#1B1116',
  crimsonSoft: 'rgba(255, 77, 90, 0.14)',
  crimsonBorder: 'rgba(255, 77, 90, 0.32)',
  emerald: '#32D583',
  emeraldSoft: 'rgba(50, 213, 131, 0.14)',
  amber: '#F5A524',
  text: '#F8FAFC',
  textSecondary: '#A0A8BC',
  textMuted: '#8E96AB',
  textDim: '#5B6378',
  // Legacy aliases kept for compatibility
  panel: '#12151F',
  panelAlt: '#191E2C',
  border: 'rgba(255, 255, 255, 0.08)',
  borderBright: 'rgba(79, 140, 255, 0.45)',
};

export const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const sharedStyles = StyleSheet.create({
  cardShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  cyanGlow: {
    shadowColor: '#4F8CFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  crimsonGlow: {
    shadowColor: '#FF4D5A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },
});
