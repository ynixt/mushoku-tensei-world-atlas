import type { Point } from './types'

export const mapWidth = 1500
export const mapHeight = 1020
export const mapRatio = mapWidth / mapHeight
export const maxZoom = 7
export const homeView = { zoom: 1, x: 0, y: 0 }

export type Size = { width: number; height: number }
export type View = typeof homeView

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

export function mapFrame(size: Size, view: View) {
  const width = Math.min(size.width, size.height * mapRatio) * view.zoom
  const height = width / mapRatio
  return { width, height, left: (size.width - width) / 2 + view.x, top: (size.height - height) / 2 + view.y }
}

export function coverZoom(size: Size) {
  if (!size.width || !size.height) return homeView.zoom
  const widthByHeight = size.height * mapRatio
  return Math.max(size.width, widthByHeight) / Math.min(size.width, widthByHeight)
}

export function pointOnScreen(point: Point, size: Size, view: View): Point {
  const frame = mapFrame(size, view)
  return [frame.left + point[0] * frame.width, frame.top + point[1] * frame.height]
}

function panLimit(viewportLength: number, mapLength: number, controlClearance: number) {
  const croppedLength = Math.max(0, (mapLength - viewportLength) / 2)
  // Leave room to drag past the controls while keeping a quarter of the shorter length visible.
  const margin = Math.min(controlClearance, viewportLength / 2 + Math.min(viewportLength, mapLength) / 4)
  return croppedLength + margin
}

export function boundView(size: Size, view: View): View {
  const frame = mapFrame(size, view)
  const spanX = panLimit(size.width, frame.width, 320)
  const spanY = panLimit(size.height, frame.height, 450)
  return { ...view, x: clamp(view.x, -spanX, spanX), y: clamp(view.y, -spanY, spanY) }
}

export function zoomView(size: Size, view: View, zoom: number, anchor: Point, destination = anchor): View {
  const next = clamp(zoom, 1, maxZoom)
  const ratio = next / view.zoom
  const offsetX = anchor[0] - size.width / 2
  const offsetY = anchor[1] - size.height / 2
  return boundView(size, {
    zoom: next,
    x: destination[0] - size.width / 2 - (offsetX - view.x) * ratio,
    y: destination[1] - size.height / 2 - (offsetY - view.y) * ratio,
  })
}
