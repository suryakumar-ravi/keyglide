package expo.modules.keyglide

import org.junit.Assert.assertEquals
import org.junit.Test

class GlideTest {
  private val moves = mutableListOf<Boolean>()
  private val rests = mutableListOf<Float>()
  private val glide = Glide({ moves += it }, { rests += it })

  private fun open(to: Float) {
    glide.prepare()
    glide.start(to)
    glide.frame(to)
    glide.end(to)
  }

  @Test
  fun `follows each frame up, then rests once`() {
    glide.prepare()
    glide.start(300f)
    for (height in listOf(0f, 90f, 210f, 300f)) {
      glide.frame(height)
      assertEquals(-height, glide.offset, 0f)
    }
    assertEquals(emptyList<Float>(), rests)
    glide.end(300f)
    assertEquals(listOf(true), moves)
    assertEquals(listOf(300f), rests)
  }

  @Test
  fun `the content's bottom stays put when room arrives, however late`() {
    open(300f)
    assertEquals(-300f, glide.offset)
    glide.room = 300f
    assertEquals(0f, glide.offset)
    glide.prepare()
    glide.start(0f)
    // JavaScript hasn't given the room back yet: 200 above the bottom is 100 down from where layout has it.
    glide.frame(200f)
    assertEquals(100f, glide.offset)
    glide.room = 0f
    assertEquals(-200f, glide.offset)
  }

  @Test
  fun `the keyboard covers what is below the view, then the spare room, before anything moves`() {
    glide.below = 40f
    glide.spare = 20f
    glide.prepare()
    glide.start(300f)
    glide.frame(60f)
    assertEquals(0f, glide.lift)
    glide.frame(61f)
    assertEquals(1f, glide.lift)
    glide.end(300f)
    assertEquals(listOf(240f), rests)
  }

  @Test
  fun `the insets an animation ends at are not jumped to`() {
    glide.prepare()
    glide.settle(300f)
    assertEquals(0f, glide.offset)
    assertEquals(emptyList<Float>(), rests)
  }

  @Test
  fun `closing while still opening rests only at the end of the last one`() {
    glide.prepare()
    glide.start(300f)
    glide.frame(150f)
    glide.prepare()
    glide.start(0f)
    glide.end(0f)
    assertEquals(150f, glide.lift)
    glide.frame(50f)
    glide.end(0f)
    assertEquals(listOf(true, false), moves)
    assertEquals(listOf(0f), rests)
  }

  @Test
  fun `a keyboard that changes height without an animation is followed at once`() {
    open(300f)
    glide.settle(360f)
    assertEquals(listOf(300f, 360f), rests)
    glide.settle(360f)
    assertEquals(2, rests.size)
  }

  @Test
  fun `switched off it lies flat, and catches up when switched on`() {
    open(300f)
    glide.enabled = false
    assertEquals(0f, glide.lift)
    glide.enabled = true
    assertEquals(listOf(300f, 0f, 300f), rests)
  }

  @Test
  fun `a change of place at rest is reported, but not mid-move`() {
    open(300f)
    glide.below = 50f
    assertEquals(listOf(300f, 250f), rests)
    glide.prepare()
    glide.below = 0f
    assertEquals(2, rests.size)
  }

  @Test
  fun `taken off the window mid-move, it works again`() {
    glide.prepare()
    glide.reset()
    glide.settle(300f)
    assertEquals(listOf(300f), rests)
  }

  @Test
  fun `odd numbers never push the content down`() {
    glide.below = -10f
    glide.spare = -10f
    glide.settle(-5f)
    assertEquals(0f, glide.lift)
  }
}
