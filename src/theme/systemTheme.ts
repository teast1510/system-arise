import { Platform, StyleSheet } from 'react-native';

export const COLORS = {
  bg: '#060913',
  panel: '#0B1325',
  panelAlt: '#101B33',
  border: 'rgba(56, 189, 248, 0.35)',
  borderBright: '#38BDF8',
  cyan: '#00E5FF',
  blue: '#38BDF8',
  purple: '#A855F7',
  crimson: '#EF4444',
  crimsonSoft: 'rgba(239, 68, 68, 0.14)',
  crimsonBorder: 'rgba(239, 68, 68, 0.55)',
  emerald: '#34D399',
  emeraldSoft: 'rgba(52, 211, 153, 0.14)',
  amber: '#F59E0B',
  text: '#F1F5F9',
  textMuted: '#94A3B8',
  textDim: '#64748B',
};

export const MONO_FONT = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
});

export const sharedStyles = StyleSheet.create({
  cyanGlow: {
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 4,
  },
  crimsonGlow: {
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.32,
    shadowRadius: 12,
    elevation: 5,
  },
});
