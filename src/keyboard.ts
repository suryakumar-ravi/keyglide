/** What's known of the keyboard, from the Keyglide views on screen. */
export interface KeyboardState {
  /** Up, or on its way up. Turns as the keyboard starts to move. */
  readonly open: boolean;
  /** Moving now. */
  readonly moving: boolean;
}

type Listener = () => void;

/** Keeps the keyboard's state. More than one view may report the same thing: only changes are passed on. */
export function createKeyboard() {
  let state: KeyboardState = { open: false, moving: false };
  const changed = new Set<Listener>();
  const rested = new Set<(open: boolean) => void>();
  const set = (next: KeyboardState) => {
    if (next.open === state.open && next.moving === state.moving) return false;
    state = next;
    for (const listener of [...changed]) listener();
    return true;
  };
  return {
    get: () => state,
    subscribe(listener: Listener) {
      changed.add(listener);
      return () => void changed.delete(listener);
    },
    onRest(listener: (open: boolean) => void) {
      rested.add(listener);
      return () => void rested.delete(listener);
    },
    move: (open: boolean) => void set({ open, moving: true }),
    rest(open: boolean) {
      if (set({ open, moving: false })) for (const listener of [...rested]) listener(open);
    },
  };
}

export const keyboard = createKeyboard();
