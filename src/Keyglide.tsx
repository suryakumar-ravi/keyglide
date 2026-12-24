import { useEffect } from 'react';
import { Keyboard, KeyboardAvoidingView, StyleSheet, View } from 'react-native';

import { keyboard } from './keyboard';
import type { KeyglideProps, KeyglideStillProps } from './types';

/** On an iPhone, React Native already moves things along with the keyboard: this is its own view. */
export function Keyglide({ enabled = true, spare = 0, style, children }: KeyglideProps) {
  useEffect(() => {
    const subs = [
      Keyboard.addListener('keyboardWillShow', () => keyboard.move(true)),
      Keyboard.addListener('keyboardWillHide', () => keyboard.move(false)),
      Keyboard.addListener('keyboardDidShow', () => keyboard.rest(true)),
      Keyboard.addListener('keyboardDidHide', () => keyboard.rest(false)),
    ];
    return () => subs.forEach((sub) => sub.remove());
  }, []);
  return (
    <KeyboardAvoidingView behavior="padding" enabled={enabled} keyboardVerticalOffset={-spare} style={[styles.view, style]}>
      {children}
    </KeyboardAvoidingView>
  );
}

export function KeyglideStill({ children }: KeyglideStillProps) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ view: { flex: 1, overflow: 'hidden' } });
