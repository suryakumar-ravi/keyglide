import { expect, test, vi } from 'vitest';

import { createKeyboard } from '../keyboard';

test('is open from the moment it starts up, and shut from the moment it starts down', () => {
  const k = createKeyboard();
  k.move(true);
  expect(k.get()).toEqual({ open: true, moving: true });
  k.rest(true);
  expect(k.get()).toEqual({ open: true, moving: false });
  k.move(false);
  expect(k.get()).toEqual({ open: false, moving: true });
});

test('two views reporting the same thing are heard once', () => {
  const k = createKeyboard();
  const changed = vi.fn();
  const rested = vi.fn();
  k.subscribe(changed);
  k.onRest(rested);
  for (const step of [() => k.move(true), () => k.rest(true)]) [step, step].forEach((s) => s());
  expect(changed).toHaveBeenCalledTimes(2);
  expect(rested.mock.calls).toEqual([[true]]);
});

test('the state is a new object only when it changes', () => {
  const k = createKeyboard();
  const before = k.get();
  k.rest(false);
  expect(k.get()).toBe(before);
});

test('a listener can leave, even while being called', () => {
  const k = createKeyboard();
  const second = vi.fn();
  const off = k.onRest(() => off());
  k.onRest(second);
  k.move(true);
  k.rest(true);
  k.move(false);
  k.rest(false);
  expect(second.mock.calls).toEqual([[true], [false]]);
});
