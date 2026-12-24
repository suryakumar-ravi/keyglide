# keyglide

A view for React Native and Expo whose content moves up and down **with** the Android keyboard, frame by frame, instead of jumping when it opens or closes.

- **No provider.** Wrap the part of the screen that should move. Nothing goes round the app.
- **No animation library.** The movement runs in native code and doesn't wait for JavaScript.
- **One layout, not one a frame.** While the keyboard moves, the content only slides. Once it stops, the content is laid out in the room that's left, with its bottom where it already was.
- **It finds its own place.** The view measures how far it is from the bottom of its window, so tab bars, edge-to-edge screens and `Modal`s need no offsets.

## Use this when

- A text box at the bottom of a list jumps when the keyboard opens or closes on Android.
- A header should stay put while the list and text box under it move.
- A background picture shouldn't move or change size with the keyboard.

## Install

```sh
npx expo install keyglide
```

Needs Expo SDK 57 or later (the Expo Modules runtime), and a development or release build: it isn't in Expo Go.

## Use

```tsx
import { Keyglide, KeyglideStill } from 'keyglide';

<View style={{ flex: 1 }}>
  <Header />
  <Keyglide spare={Math.max(insets.bottom - 10, 0)}>
    <View style={{ flex: 1 }}>
      <KeyglideStill>
        <Wallpaper />
      </KeyglideStill>
      <FlatList inverted … />
    </View>
    <TextBox style={{ paddingBottom: Math.max(insets.bottom, 10) }} />
  </Keyglide>
</View>
```

### `<Keyglide>`

Fills its parent. What's inside moves, cut off at the view's edges.

| Prop | Default | |
|---|---|---|
| `enabled` | `true` | Off, the content stays put and keeps its whole height. |
| `spare` | `0` | Room at the content's own bottom that the keyboard may cover, such as padding for the navigation bar. |
| `style` | `flex: 1` | The view's style. |

### `<KeyglideStill>`

Stays still, and keeps its size, while everything round it moves. It fills the view it's in, whose top must be at the `Keyglide`'s top. It takes no touches.

### Knowing about the keyboard

These know about the keyboard while a `Keyglide` is on screen.

- `useKeyboardOpen()` is true from the moment the keyboard starts up until the moment it starts down: fold things away on it.
- `useKeyboardRest((open) => …)` calls back once the keyboard has stopped **and** the content is laid out for it: measure on it.
- `onKeyboardRest((open) => …)` is the same outside a component. It returns a function that stops it.

## How it works

`lift` is how far the content's bottom must be above the view's bottom. It's always made of two parts:

- `room`, which layout has taken off the content's height, and
- an offset the native view adds by moving the content: `room − lift`.

Opening, `room` is 0 and the offset does it all. When the keyboard stops, JavaScript sets `room` to `lift`; the new height and the new offset arrive in the same frame, so nothing is seen to move. Closing, the height comes back first and the content slides down. If JavaScript is late, only the top of the content fills in late: its bottom never leaves the keyboard, and what's in `KeyglideStill` shows in the gap.

## Platforms

| | |
|---|---|
| Android | As described. Before Android 11 the system has no real keyboard animation to follow, and an approximation is used. |
| iOS | React Native's own `KeyboardAvoidingView`, which already moves with the keyboard there. The view must reach the bottom of the screen. |
| Web | Plain views. |

## Working on it

```sh
npm install
npm test                 # the JavaScript side
cd example && npx expo prebuild -p android && cd ..
npm run test:android     # the native side's sums
cd example && npx expo run:android
```

## License

MIT
