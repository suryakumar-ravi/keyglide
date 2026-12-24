package expo.modules.keyglide

import kotlin.math.max

/**
 * Where the content goes, as plain numbers in pixels, with no Android in it.
 *
 * `lift` is how far the content's bottom must be above the view's bottom. It gets there in two ways
 * that always add up: `room`, which JavaScript has already taken off the content's height, and
 * `offset`, which the view adds by moving the content. However late a new `room` comes, the
 * content's bottom stays on the keyboard.
 */
internal class Glide(
  private val onMove: (opening: Boolean) -> Unit,
  private val onRest: (lift: Float) -> Unit,
) {
  /** The keyboard's height from the window's bottom. */
  var keyboard = 0f
    private set

  /** From the view's bottom to the window's bottom: what the keyboard covers before it reaches the view. */
  var below = 0f
    set(value) = change { field = max(0f, value) }

  /** Room at the content's own bottom that the keyboard may cover. */
  var spare = 0f
    set(value) = change { field = max(0f, value) }

  var enabled = true
    set(value) = change { field = value }

  /** What layout has already taken off the content's height. */
  var room = 0f

  val lift: Float
    get() = if (enabled) max(0f, keyboard - below - spare) else 0f

  /** How far to move the content: up is negative. */
  val offset: Float
    get() = room - lift

  /** Keyboard animations under way. A new one can start before the last has ended. */
  private var running = 0

  /** A new animation is announced before the insets it ends at: nothing may jump to those. */
  fun prepare() {
    running++
  }

  /** The keyboard starts towards `target`. */
  fun start(target: Float) {
    if (target != keyboard) onMove(target > keyboard)
  }

  fun frame(height: Float) {
    if (running > 0) keyboard = max(0f, height)
  }

  fun end(height: Float) {
    if (running > 0) running--
    if (running > 0) return
    keyboard = max(0f, height)
    onRest(lift)
  }

  /** Insets that came by themselves: the keyboard changed without an animation, or the view has just been attached. */
  fun settle(height: Float) {
    if (running > 0 || height == keyboard) return
    onMove(height > keyboard)
    keyboard = max(0f, height)
    onRest(lift)
  }

  /** Off the window, animations never end. */
  fun reset() {
    running = 0
  }

  private inline fun change(set: () -> Unit) {
    val before = lift
    set()
    if (running == 0 && lift != before) onRest(lift)
  }
}
