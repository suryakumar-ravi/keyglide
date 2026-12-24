import { useEffect, useRef, useSyncExternalStore } from 'react';

import { keyboard } from './keyboard';

/**
 * Whether the keyboard is up, or on its way: turns as it starts to move.
 * Knows only while a Keyglide is on screen.
 */
export function useKeyboardOpen(): boolean {
  return useSyncExternalStore(keyboard.subscribe, () => keyboard.get().open, () => false);
}

/** Calls back once the keyboard has stopped and the content is laid out for it: the time to measure. */
export function onKeyboardRest(listener: (open: boolean) => void): () => void {
  return keyboard.onRest(listener);
}

/** `onKeyboardRest` for as long as a component is mounted. */
export function useKeyboardRest(listener: (open: boolean) => void): void {
  const latest = useRef(listener);
  useEffect(() => {
    latest.current = listener;
  });
  useEffect(() => keyboard.onRest((open) => latest.current(open)), []);
}
