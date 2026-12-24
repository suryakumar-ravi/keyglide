package expo.modules.keyglide

import android.content.Context
import android.view.View
import expo.modules.kotlin.AppContext

/** Holds its children still while the KeyglideView it is somewhere inside moves. */
class KeyglideStillView(context: Context, appContext: AppContext) : ReactLaidOutView(context, appContext) {
  private var moving: KeyglideView? = null
  private var held = 0f

  init {
    clipChildren = true
  }

  internal fun hold(offset: Float) {
    held = offset
    for (i in 0 until childCount) getChildAt(i).translationY = offset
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
