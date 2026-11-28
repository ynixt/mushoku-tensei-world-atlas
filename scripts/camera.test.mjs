import assert from 'node:assert/strict'
import { test } from 'node:test'
import { boundView, homeView, mapFrame, pointOnScreen, zoomView } from '../src/atlas/camera.ts'

test('the map can move in both directions on each axis at the default zoom', () => {
  for (const size of [{ width: 390, height: 650 }, { width: 720, height: 330 }]) {
    for (const offset of [-100, 100]) {
      const view = { ...homeView, x: offset, y: offset }
      assert.deepEqual(boundView(size, view), view)
    }
  }
})

test('the default view can uncover parts of the map beneath the Characters panel', () => {
  const portrait = { width: 360, height: 510 }
  const down = boundView(portrait, { ...homeView, y: 450 })
  const [, y] = pointOnScreen([0.95, 0.12], portrait, down)
  assert.ok(y > 330 && y < portrait.height)

  const landscape = { width: 720, height: 330 }
  const left = boundView(landscape, { ...homeView, x: -320 })
  const [x] = pointOnScreen([0.95, 0.12], landscape, left)
  assert.ok(x > 0 && x < landscape.width - 314)
})

test('extreme drags keep part of the map visible at default and higher zooms', () => {
  for (const size of [{ width: 280, height: 700 }, { width: 720, height: 250 }]) {
    for (const zoom of [homeView.zoom, 3]) {
      for (const offset of [-10_000, 10_000]) {
        const view = boundView(size, { zoom, x: offset, y: offset })
        const { left, top, width, height } = mapFrame(size, view)
        const visibleWidth = Math.min(size.width, left + width) - Math.max(0, left)
        const visibleHeight = Math.min(size.height, top + height) - Math.max(0, top)
        assert.ok(visibleWidth >= Math.min(size.width, width) / 4 - 0.001)
        assert.ok(visibleHeight >= Math.min(size.height, height) / 4 - 0.001)
      }
    }
  }
})

test('zoom preserves its anchor after panning at the default zoom', () => {
  const size = { width: 390, height: 650 }
  const point = [0.25, 0.75]
  const view = boundView(size, { ...homeView, x: 110, y: -125 })
  const anchor = pointOnScreen(point, size, view)
  const zoomed = zoomView(size, view, 2, anchor)
  const [x, y] = pointOnScreen(point, size, zoomed)
  assert.ok(Math.hypot(x - anchor[0], y - anchor[1]) < 0.001)

  const restored = zoomView(size, zoomed, homeView.zoom, anchor)
  assert.equal(restored.zoom, view.zoom)
  assert.ok(Math.hypot(restored.x - view.x, restored.y - view.y) < 0.001)
})
