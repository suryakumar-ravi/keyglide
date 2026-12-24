import { requireNativeView } from 'expo';
import { createContext, useContext, useEffect, useReducer, useState, type ComponentType, type ReactNode } from 'react';
import { StyleSheet, View, type NativeSyntheticEvent, type StyleProp, type ViewStyle } from 'react-native';

import { keyboard } from './keyboard';
import { NO_ROOM, roomFor } from './room';
import type { KeyglideProps, KeyglideStillProps } from './types';

interface NativeProps {
  enabled: boolean;
  spare: number;
  room: number;
  onMove: (event: NativeSyntheticEvent<{ opening: boolean }>) => void;
  onRest: (event: NativeSyntheticEvent<{ lift: number; open: boolean }>) => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

const NativeKeyglide: ComponentType<NativeProps> = requireNativeView('Keyglide', 'KeyglideView');
const NativeStill: ComponentType<{ style?: StyleProp<ViewStyle>; pointerEvents?: 'none'; children?: ReactNode }> = requireNativeView('Keyglide', 'KeyglideStillView');

const Height = createContext(0);

/** What's inside moves up and down with the keyboard, by the frame, and is cut off at the view's edges. */
export function Keyglide({ enabled = true, spare = 0, style, children }: KeyglideProps) {
  const [room, report] = useReducer(roomFor, NO_ROOM);
  const [height, setHeight] = useState(0);
  // After the layout for it is in, so whoever listens can measure.
  useEffect(() => {
    if (room.rest) keyboard.rest(room.rest.open);
  }, [room]);
  return (
    <Height.Provider value={height}>
      <NativeKeyglide
        enabled={enabled}
        spare={spare}
        room={room.size}
        onMove={({ nativeEvent: { opening } }) => {
          keyboard.move(opening);
          report({ type: 'move', opening });
        }}
        onRest={({ nativeEvent: { lift, open } }) => report({ type: 'rest', lift, open })}
        style={[styles.view, style]}
      >
        <View collapsable={false} style={[styles.content, { marginBottom: room.size }]} onLayout={(e) => setHeight(e.nativeEvent.layout.height + room.size)}>
          {children}
        </View>
      </NativeKeyglide>
    </Height.Provider>
  );
}

/**
 * Stays still behind what moves, such as a wallpaper, and keeps the size it has with the keyboard shut.
 * Fills the view it's in, whose top must be at the Keyglide's top. Takes no touches.
 */
export function KeyglideStill({ children }: KeyglideStillProps) {
  const height = useContext(Height);
  return (
    <NativeStill pointerEvents="none" style={styles.still}>
      <View collapsable={false} style={height ? [styles.top, { height }] : StyleSheet.absoluteFill}>
        {children}
      </View>
    </NativeStill>
  );
}

const styles = StyleSheet.create({
  view: { flex: 1, overflow: 'hidden' },
  content: { flex: 1 },
  still: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' },
  top: { position: 'absolute', top: 0, right: 0, left: 0 },
});
