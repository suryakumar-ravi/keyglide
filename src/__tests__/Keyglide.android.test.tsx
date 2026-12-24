import { createElement } from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { beforeEach, expect, test, vi } from 'vitest';

vi.mock('react-native', () => ({ View: 'View', StyleSheet: { create: <T,>(s: T) => s, absoluteFill: { fill: true } } }));
vi.mock('expo', () => ({ requireNativeView: (_module: string, view: string) => view }));

import { onKeyboardRest, useKeyboardOpen } from '../hooks';
import { Keyglide, KeyglideStill } from '../Keyglide.android';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let ui: ReactTestRenderer;
let open: boolean;
function Watch() {
  open = useKeyboardOpen();
  return null;
}
const byType = (type: string) => ui.root.findAll((n) => (n.type as unknown) === type);
const native = () => byType('KeyglideView')[0]!;
const margin = () => byType('View')[0]!.props.style[1].marginBottom as number;
const fire = (name: 'onMove' | 'onRest', nativeEvent: object) => act(() => native().props[name]({ nativeEvent }));

beforeEach(() => {
  act(() => {
    ui = create(createElement(Keyglide, { spare: 14 }, createElement(KeyglideStill), createElement(Watch)));
  });
  return () => {
    fire('onMove', { opening: false });
    fire('onRest', { lift: 0, open: false });
    act(() => ui.unmount());
  };
});

test('room given to the native view is always the room taken in layout', () => {
  expect([native().props.room, margin()]).toEqual([0, 0]);
  fire('onMove', { opening: true });
  expect([native().props.room, margin()]).toEqual([0, 0]);
  fire('onRest', { lift: 280, open: true });
  expect([native().props.room, margin()]).toEqual([280, 280]);
  fire('onMove', { opening: false });
  expect([native().props.room, margin()]).toEqual([0, 0]);
});

test('says the keyboard is open as it starts, and at rest only once laid out', () => {
  const seen: [boolean, number][] = [];
  const off = onKeyboardRest((up) => seen.push([up, margin()]));
  fire('onMove', { opening: true });
  expect(open).toBe(true);
  expect(seen).toEqual([]);
  fire('onRest', { lift: 280, open: true });
  expect(seen).toEqual([[true, 280]]);
  off();
});

test('what stays still keeps the height it has with the keyboard shut', () => {
  const layout = (height: number) => act(() => byType('View')[0]!.props.onLayout({ nativeEvent: { layout: { height } } }));
  const still = () => byType('KeyglideStillView')[0]!.children[0] as unknown as { props: { style: [object, { height: number }] } };
  layout(700);
  fire('onMove', { opening: true });
  fire('onRest', { lift: 280, open: true });
  layout(420);
  expect(still().props.style[1].height).toBe(700);
});

test('passes its settings on', () => {
  expect(native().props).toMatchObject({ enabled: true, spare: 14 });
});
