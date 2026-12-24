package expo.modules.keyglide

import android.content.Context
import android.graphics.Rect
import android.view.View
import expo.modules.kotlin.AppContext
import kotlin.math.floor
import kotlin.math.min

/** Holds its children still while the KeyglideView it is somewhere inside moves. */
class KeyglideStillView(context: Context, appContext: AppContext) : ReactLaidOutView(context, appContext) {
  private var moving: KeyglideView? = null
  private var held = 0f

  init {
    // clip() does it instead, and lets the top show above this view.
    clipChildren = false
    clipToPadding = false
  }

  internal fun hold(offset: Float) {
    held = offset
    for (i in 0 until childCount) getChildAt(i).translationY = offset
    clip()
  }

  /**
   * As the keyboard starts to close, the content can be moved down before layout has given it its height back.
   * This view goes down with it, so what it holds must show in the gap above.
   */
  private fun clip() {
    clipBounds = Rect(0, floor(min(held, 0f)).toInt(), width, height)
  }

  override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
    super.onSizeChanged(w, h, oldw, oldh)
    clip()
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    moving = generateSequence(parent) { it.parent }.filterIsInstance<KeyglideView>().firstOrNull()
    moving?.add(this)
  }

  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    moving?.remove(this)
    moving = null
  }

  override fun onViewAdded(child: View) {
    super.onViewAdded(child)
    child.translationY = held
  }
}
