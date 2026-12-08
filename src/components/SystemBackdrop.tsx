import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface SystemBackdropProps {
  children: React.ReactNode;
}

export function SystemBackdrop({ children }: SystemBackdropProps) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#040712', '#09152E', '#060B18']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={styles.topOrb} />
      <View pointerEvents="none" style={styles.bottomOrb} />
      <View pointerEvents="none" style={styles.horizonLine} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#040712',
  },
  topOrb: {
    position: 'absolute',
    top: -110,
    right: -70,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(0, 229, 255, 0.08)',
  },
  bottomOrb: {
    position: 'absolute',
    bottom: -120,
    left: -90,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(99, 102, 241, 0.09)',
  },
  horizonLine: {
    position: 'absolute',
    top: 132,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
  },
});
