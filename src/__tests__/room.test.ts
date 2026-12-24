import { expect, test } from 'vitest';

import { NO_ROOM, roomFor } from '../room';

const up = { size: 300, rest: { open: true } };

test('opening leaves the layout alone until the keyboard stops', () => {
  const moving = roomFor(NO_ROOM, { type: 'move', opening: true });
  expect(moving).toEqual({ size: 0, rest: null });
  expect(roomFor(moving, { type: 'rest', lift: 300, open: true })).toEqual(up);
});

test('closing gives the whole height back at once', () => {
  expect(roomFor(up, { type: 'move', opening: false })).toEqual({ size: 0, rest: null });
});

test('a keyboard that grows keeps the room it has until it stops', () => {
  expect(roomFor(up, { type: 'move', opening: true }).size).toBe(300);
});

test('a keyboard that is up but covers nothing takes no room', () => {
  expect(roomFor(NO_ROOM, { type: 'rest', lift: -1, open: true })).toEqual({ size: 0, rest: { open: true } });
});
