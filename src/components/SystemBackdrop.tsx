import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../theme/systemTheme.ts';

interface SystemBackdropProps {
  children: React.ReactNode;
}

export function SystemBackdrop({ children }: SystemBackdropProps) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[COLORS.bgTop, COLORS.bg, COLORS.bg]}
        locations={[0, 0.32, 1]}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
});
