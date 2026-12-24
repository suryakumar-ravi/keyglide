package expo.modules.keyglide

import android.content.Context
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ExpoView

/** React Native lays the children out. The base class is a LinearLayout, which would stack them again on each layout. */
abstract class ReactLaidOutView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
    setMeasuredDimension(MeasureSpec.getSize(widthMeasureSpec), MeasureSpec.getSize(heightMeasureSpec))
  }

  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit
}
