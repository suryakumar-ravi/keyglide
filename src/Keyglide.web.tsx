import { StyleSheet, View } from 'react-native';

import type { KeyglideProps, KeyglideStillProps } from './types';

/** Browsers make room for the keyboard themselves. */
export function Keyglide({ style, children }: KeyglideProps) {
  return <View style={[styles.view, style]}>{children}</View>;
}

export function KeyglideStill({ children }: KeyglideStillProps) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ view: { flex: 1 } });
