package expo.modules.keyglide

import android.content.Context
import android.graphics.Rect
import android.view.View
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsAnimationCompat
import androidx.core.view.WindowInsetsCompat
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher

private val KEYBOARD = WindowInsetsCompat.Type.ime()

/** Moves its one child with the keyboard, by the frame. */
class KeyglideView(context: Context, appContext: AppContext) : ReactLaidOutView(context, appContext) {
  private val onMove by EventDispatcher<Map<String, Any>>()
  private val onRest by EventDispatcher<Map<String, Any>>()

  internal val glide = Glide(
    onMove = { opening -> onMove(mapOf("opening" to opening)) },
    onRest = { lift ->
      place()
      onRest(mapOf("lift" to lift / density, "open" to (keyboardHeight() > 0f)))
    },
  )

  internal val density = resources.displayMetrics.density
  private val still = mutableSetOf<KeyglideStillView>()
  private val spot = IntArray(2)

  init {
    // Cut off at this view's edges only, not at the content's, which moves: see KeyglideStillView.clip().
    clipChildren = false
    clipToPadding = false
    ViewCompat.setWindowInsetsAnimationCallback(
      this,
      object : WindowInsetsAnimationCompat.Callback(DISPATCH_MODE_CONTINUE_ON_SUBTREE) {
        override fun onPrepare(animation: WindowInsetsAnimationCompat) {
          if (animation.typeMask and KEYBOARD != 0) glide.prepare()
        }

        override fun onStart(
          animation: WindowInsetsAnimationCompat,
          bounds: WindowInsetsAnimationCompat.BoundsCompat,
        ): WindowInsetsAnimationCompat.BoundsCompat {
          if (animation.typeMask and KEYBOARD != 0) {
            measureBelow()
            // The window already has the insets this animation ends at.
            glide.start(keyboardHeight())
          }
          return bounds
        }

        override fun onProgress(
          insets: WindowInsetsCompat,
          running: MutableList<WindowInsetsAnimationCompat>,
        ): WindowInsetsCompat {
          if (running.any { it.typeMask and KEYBOARD != 0 }) {
            glide.frame(insets.getInsets(KEYBOARD).bottom.toFloat())
            place()
          }
          return insets
        }

        override fun onEnd(animation: WindowInsetsAnimationCompat) {
          if (animation.typeMask and KEYBOARD != 0) glide.end(keyboardHeight())
        }
      },
    )
    ViewCompat.setOnApplyWindowInsetsListener(this) { _, insets ->
      measureBelow()
      glide.settle(insets.getInsets(KEYBOARD).bottom.toFloat())
      insets
    }
  }

  /** Puts the content, and what stays still behind it, where they belong now. */
  internal fun place() {
    val offset = glide.offset
    for (i in 0 until childCount) getChildAt(i).translationY = offset
    for (view in still) view.hold(-offset)
  }

  internal fun add(view: KeyglideStillView) {
    still.add(view)
    view.hold(-glide.offset)
  }

  internal fun remove(view: KeyglideStillView) {
    still.remove(view)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    ViewCompat.requestApplyInsets(this)
    post {
      if (!isAttachedToWindow) return@post
      measureBelow()
      glide.settle(keyboardHeight())
    }
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    glide.reset()
  }

  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) {
    if (changed && isAttachedToWindow) post { measureBelow() }
  }

  override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
    super.onSizeChanged(w, h, oldw, oldh)
    clipBounds = Rect(0, 0, w, h)
  }

  override fun onViewAdded(child: View) {
    super.onViewAdded(child)
    child.translationY = glide.offset
  }

  private fun measureBelow() {
    if (!isAttachedToWindow || height == 0) return
    getLocationInWindow(spot)
    glide.below = (rootView.height - spot[1] - height).toFloat()
  }

  private fun keyboardHeight(): Float =
    (ViewCompat.getRootWindowInsets(this)?.getInsets(KEYBOARD) ?: Insets.NONE).bottom.toFloat()
}
