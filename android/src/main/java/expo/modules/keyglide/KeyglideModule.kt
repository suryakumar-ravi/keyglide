package expo.modules.keyglide

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class KeyglideModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("Keyglide")

    View(KeyglideView::class) {
      Name("KeyglideView")
      Events("onMove", "onRest")
      Prop("enabled", true) { view: KeyglideView, enabled: Boolean -> view.glide.enabled = enabled }
      Prop("spare", 0f) { view: KeyglideView, spare: Float -> view.glide.spare = spare * view.density }
      Prop("room", 0f) { view: KeyglideView, room: Float -> view.glide.room = room * view.density }
      OnViewDidUpdateProps { view: KeyglideView -> view.place() }
    }

    View(KeyglideStillView::class) {
      Name("KeyglideStillView")
    }
  }
}
