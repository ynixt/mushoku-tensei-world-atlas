import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import mapImage from '../assets/world-map.webp'
import landMask from '../assets/world-land-mask.png'
import { boundView, coverZoom, homeView, mapFrame, maxZoom, pointOnScreen, zoomView } from './camera'
import { CharacterLinks } from './CharacterLinks'
import { localize, message } from './i18n'
import { PositionPanel } from './PositionPanel'
import type { PositionGroup } from './positions'
import { TerritoryDetails } from './TerritoryDetails'
import type { Language, Place, Point, Territory } from './types'

const labels = [
  ['central', .465, .413, 'sea'], ['demon', .724, .473, 'sea'], ['millis', .699, .72, 'sea'],
  ['begaritt', .217, .703, 'sea'], ['divine', .627, .137, 'sea'], ['ringus', .579, .558, 'ocean'],
  ['asura', .18, .427, 'region'], ['fittoa', .116, .295, 'region'],
  ['biegoya', .94, .213, 'detail'], ['strife', .33, .418, 'region'],
  ['swordHighway', .834, .677, 'detail'], ['redDragon', .343, .341, 'detail'],
  ['dragonKing', .366, .731, 'detail'], ['blueDragon', .881, .8, 'detail'],
  ['holyMillis', .754, .86, 'detail'], ['kingDragonRealm', .48, .817, 'detail'],
  ['hobbitTerritory', .828, .715, 'detail'], ['dwarfTerritory', .797, .762, 'detail'],
  ['elfTerritory', .92, .744, 'detail'],
] as const

function at(point: Point) {
  return { left: `${point[0] * 100}%`, top: `${point[1] * 100}%` }
}

function polygonPoints(polygon: Point[]) {
  return polygon.map(([x, y]) => `${x * 1000},${y * 1000}`).join(' ')
}

const replacedLabels = new Set(['asura', 'strife', 'holyMillis', 'kingDragonRealm'])
type MapProps = { language: Language; places: Place[]; groups: PositionGroup[]; territories: Territory[]; children: ReactNode }

export function MapViewport({ language, places, groups, territories, children }: MapProps) {
  const viewport = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [view, setView] = useState(homeView)
  const [showBorders, setShowBorders] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()
  const selectedPlace = places.find(place => place.id === selectedId)
  const selectedGroup = groups.find(group => group.id === selectedId)
  const confirmedRegions = new Set(groups.filter(group => group.certainty === 'confirmed').map(group => group.polygon))
  const selectedTerritory = showBorders ? territories.find(territory => territory.id === selectedId) : undefined
  const selected = selectedPlace ?? selectedGroup ?? selectedTerritory
  const [dragging, setDragging] = useState(false)
  const pointers = useRef(new Map<number, Point>())
  const dragDistance = useRef(0)
  const opener = useRef<HTMLElement>(null)
  const card = useRef<HTMLElement>(null)
  const cardBody = useRef<HTMLDivElement>(null)
  const borderToggle = useRef<HTMLButtonElement>(null)
  const t = (key: Parameters<typeof message>[1]) => message(language, key)
  const directory = [...places].sort((a, b) => localize(language, a.name).localeCompare(localize(language, b.name), language))

  useLayoutEffect(() => {
    const element = viewport.current!
    function resize(width: number, height: number) {
      const next = { width, height }
      setSize(next)
      setView(current => boundView(next, current))
    }
    resize(element.clientWidth, element.clientHeight)
    const observer = new ResizeObserver(([entry]) => resize(entry.contentRect.width, entry.contentRect.height))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const element = viewport.current!
    function wheel(event: WheelEvent) {
      if ((event.target as Element).closest('.map-card')) return
      event.preventDefault()
      const rect = element.getBoundingClientRect()
      const anchor: Point = [event.clientX - rect.left, event.clientY - rect.top]
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.height : 1)
      const factor = Math.exp(-Math.max(-350, Math.min(350, delta)) * .0025)
      setView(current => zoomView(size, current, current.zoom * factor, anchor))
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => element.removeEventListener('wheel', wheel)
  }, [size])

  useLayoutEffect(() => {
    if (selectedId) {
      if (cardBody.current) cardBody.current.scrollTop = 0
      card.current?.focus({ preventScroll: true })
    }
  }, [selectedId])

  useEffect(() => {
    if (selectedId && !selected) setSelectedId(undefined)
  }, [selected, selectedId])

  function zoomBy(factor: number) {
    setView(current => zoomView(size, current, current.zoom * factor, [size.width / 2, size.height / 2]))
  }

  function panBy(x: number, y: number) {
    setView(current => boundView(size, { ...current, x: current.x + x, y: current.y + y }))
  }

  function showPoint(point: Point) {
    setView(current => {
      const [x, y] = pointOnScreen(point, size, current)
      const margin = 24
      if (x >= margin && y >= margin && x <= size.width - margin && y <= size.height - margin) return current
      return boundView(size, { ...current, x: current.x + size.width / 2 - x, y: current.y + size.height / 2 - y })
    })
  }

  function closeCard() {
    setSelectedId(undefined)
    opener.current?.focus({ preventScroll: true })
  }

  function inspect(id: string, point: Point, element?: HTMLElement | null) {
    if (element) opener.current = element
    showPoint(point)
    setSelectedId(id)
    card.current?.focus({ preventScroll: true })
  }

  function visitPlace(id: string, element?: HTMLSelectElement) {
    const place = places.find(place => place.id === id)
    if (!place) return
    inspect(place.id, place.point, element)
    setView(current => zoomView(
      size, current, Math.max(current.zoom, 1.65), pointOnScreen(place.point, size, current),
      [size.width / 2, size.height / 2],
    ))
  }

  function inspectTerritory(id: string, element?: HTMLElement | null) {
    const territory = territories.find(item => item.id === id)
    if (territory) inspect(id, territory.point, element)
  }

  function toggleBorders() {
    if (showBorders && selectedTerritory) setSelectedId(undefined)
    setShowBorders(!showBorders)
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && selected) {
      event.preventDefault()
      closeCard()
      return
    }
    if (event.target !== event.currentTarget) return
    const step = 70
    switch (event.key) {
      case 'ArrowLeft': panBy(step, 0); break
      case 'ArrowRight': panBy(-step, 0); break
      case 'ArrowUp': panBy(0, step); break
      case 'ArrowDown': panBy(0, -step); break
      case '+': case '=': zoomBy(1.45); break
      case '-': zoomBy(1 / 1.45); break
      case 'Home': setView(homeView); break
      default: return
    }
    event.preventDefault()
  }

  function beginPan(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || (event.target as Element).closest('button, a, .map-card')) return
    if (pointers.current.size >= 2) return
    if (pointers.current.size === 0) dragDistance.current = 0
    const target = (event.target as Element).closest('.position-area, .territory-shape') ?? event.currentTarget
    target.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, [event.clientX, event.clientY])
    setDragging(true)
  }

  function moveMap(event: PointerEvent<HTMLDivElement>) {
    const previous = pointers.current.get(event.pointerId)
    if (!previous) return
    const current: Point = [event.clientX, event.clientY]
    dragDistance.current += Math.hypot(current[0] - previous[0], current[1] - previous[1])
    pointers.current.set(event.pointerId, current)
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1]
    if (!other) {
      panBy(current[0] - previous[0], current[1] - previous[1])
      return
    }
    const distance = Math.hypot(previous[0] - other[0], previous[1] - other[1])
    if (distance < 1) return
    const factor = Math.hypot(current[0] - other[0], current[1] - other[1]) / distance
    const rect = event.currentTarget.getBoundingClientRect()
    const midpoint = (point: Point): Point => [(point[0] + other[0]) / 2 - rect.left, (point[1] + other[1]) / 2 - rect.top]
    setView(view => zoomView(size, view, view.zoom * factor, midpoint(previous), midpoint(current)))
  }

  function endPan(event: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId)
    if (!pointers.current.size) setDragging(false)
  }

  const anchor = selected && pointOnScreen(selected.point, size, view)
  const cardWidth = Math.min(size.width <= 480 ? 300 : 260, size.width - 20)
  const cardBeside = Boolean(selectedTerritory && anchor && size.width >= 740 && size.width - anchor[0] >= cardWidth + 24)
  const cardLeft = anchor && (cardBeside ? anchor[0] + 14 : Math.max(10, Math.min(size.width - cardWidth - 10, anchor[0] - cardWidth / 2)))
  const topClearance = showBorders && size.width <= 640 ? 98 : 8
  const cardAbove = Boolean(anchor && !cardBeside && anchor[1] - topClearance > size.height - anchor[1] - 8)
  const cardTop = anchor && Math.max(topClearance, cardBeside ? Math.min(anchor[1] - 34, size.height - 350) : anchor[1] + 14)
  const cardRoom = anchor && cardTop !== undefined ? Math.max(0, cardAbove ? anchor[1] - 14 - topClearance : size.height - cardTop - 8) : undefined

  return (
    <div className="atlas-grid">
      <section className="map-panel" aria-label={t('map')}>
        <p className="sr-only" id="map-keyboard-help">{t('pan')}</p>
        <div
          className={`map-viewport${dragging ? ' is-dragging' : ''}`} ref={viewport}
          tabIndex={0} role="group" aria-label={t('map')} aria-describedby="map-keyboard-help"
          onKeyDown={handleKey} onPointerDown={beginPan} onPointerMove={moveMap}
          onPointerUp={endPan} onPointerCancel={endPan} onLostPointerCapture={endPan}
        >
          <div className="map-pan-surface" aria-hidden="true" />
          <div className="map-stage" data-zoomed={view.zoom >= 1.45} data-political={showBorders} style={mapFrame(size, view)}>
            <img className="map-image" src={mapImage} alt="" draggable="false" />
            {showBorders && (
              <svg className="territory-areas" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"
                style={{ maskImage: `url("${landMask}")` }}>
                {territories.map(territory => <polygon key={territory.id}
                  data-territory={territory.id}
                  className={`territory-shape territory-shape--${territory.kind}`}
                  data-highlighted={selectedTerritory?.id === territory.id || selectedTerritory?.id === (territory.parent ?? '')}
                  points={polygonPoints(territory.polygon)}
                  style={{ '--territory-color': territory.color } as CSSProperties}
                  vectorEffect="non-scaling-stroke"
                  onClick={() => {
                    if (dragDistance.current <= 6) inspectTerritory(territory.id, borderToggle.current)
                  }}
                />)}
              </svg>
            )}
            <svg className="position-areas" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
              {groups.map(group => group.polygon && <polygon key={group.id}
                className={`position-area position-area--${group.certainty}${selectedId === group.id ? ' is-selected' : ''}`}
                points={polygonPoints(group.polygon)}
                vectorEffect="non-scaling-stroke"
                onClick={() => {
                  if (dragDistance.current > 6) return
                  const marker = viewport.current?.querySelector<HTMLElement>(`[data-position="${group.id}"]`)
                  if (marker) inspect(group.id, group.point, marker)
                }}
              />)}
            </svg>
            {labels.map(([label, x, y, variant]) => showBorders && replacedLabels.has(label) ? null : <span
              key={label} className={`map-label map-label--${variant}`}
              style={at([x, y])}
            >{t(label)}</span>)}
            {showBorders && territories.map(territory => (
              <span className="territory-label" key={territory.id} style={at(territory.point)}
                data-kind={territory.kind} data-selected={selectedTerritory?.id === territory.id}>
                {localize(language, territory.name)}
              </span>
            ))}
            {places.map(place => <button
              className={`place-marker place-marker--${place.id} marker-kind--${place.kind ?? 'city'}${place.detail ? ' place-marker--detail' : ''}`}
              type="button" key={place.id} style={at(place.point)} aria-label={localize(language, place.name)}
              title={localize(language, place.name)}
              data-place={place.id} aria-expanded={selectedPlace?.id === place.id}
              aria-controls={selectedPlace?.id === place.id ? 'map-card' : undefined}
              onFocus={() => showPoint(place.point)}
              onClick={event => inspect(place.id, place.point, event.currentTarget)}
            >
              <span className="place-marker-dot" aria-hidden="true" />
              <span className="place-marker-label">{localize(language, place.name)}</span>
            </button>)}
            {groups.map(group => <button
              key={group.id} data-position={group.id} type="button" style={at(group.point)}
              className={`position-marker position-marker--${group.certainty}${group.polygon ? ' position-marker--area' : ''}${group.certainty === 'estimated' && confirmedRegions.has(group.polygon) ? ' position-marker--offset' : ''}`}
              aria-label={`${t(group.certainty)} · ${localize(language, group.label)} · ${group.characters.map(character => localize(language, character.name)).join(', ')}`}
              aria-expanded={selectedGroup?.id === group.id}
              aria-controls={selectedGroup?.id === group.id ? 'map-card' : undefined}
              onFocus={() => showPoint(group.point)}
              onClick={event => inspect(group.id, group.point, event.currentTarget)}
            ><span aria-hidden="true">{group.polygon ? t(group.certainty) : group.characters.length}</span></button>)}
          </div>
          <div className="field map-directory">
            <label className="sr-only" htmlFor="map-places">{t('places')}</label>
            <select id="map-places" value={selectedPlace?.id ?? ''} onChange={event => visitPlace(event.target.value, event.currentTarget)}>
              <option value="" disabled>{t('places')}</option>
              {directory.map(place => <option key={place.id} value={place.id}>{localize(language, place.name)}</option>)}
            </select>
            <div className="border-controls">
              <button className="border-toggle" type="button" ref={borderToggle}
                aria-pressed={showBorders} onClick={toggleBorders}>{t('borders')}</button>
              {showBorders && <>
                <label className="sr-only" htmlFor="map-territories">{t('territories')}</label>
                <select id="map-territories" value={selectedTerritory?.id ?? ''}
                  onChange={event => inspectTerritory(event.target.value, event.currentTarget)}>
                  <option value="" disabled>{t('territories')}</option>
                  {territories.map(territory => <option key={territory.id} value={territory.id}>{localize(language, territory.name)}</option>)}
                </select>
              </>}
            </div>
          </div>
          {selected && anchor && cardLeft !== undefined && cardTop !== undefined && (
            <section
              id="map-card" className={`map-card${selectedGroup ? ' map-card--position' : ''}${cardAbove ? ' map-card--above' : ''}${cardBeside ? ' map-card--beside' : ''}`}
              ref={card} tabIndex={-1} aria-labelledby="map-card-title" style={{
                width: cardWidth, left: cardLeft, maxHeight: cardRoom,
                ...(cardAbove ? { bottom: size.height - anchor[1] + 14 } : { top: cardTop }),
                '--anchor-x': `${Math.max(12, Math.min(cardWidth - 12, anchor[0] - cardLeft))}px`,
                '--anchor-y': `${Math.max(12, Math.min(70, anchor[1] - cardTop))}px`,
              } as CSSProperties & { '--anchor-x': string; '--anchor-y': string }}
            >
              <header>
                <h2 id="map-card-title">{localize(language, selectedGroup?.label ?? (selectedPlace ?? selectedTerritory)!.name)}</h2>
                <button type="button" aria-label={t('close')} onClick={closeCard}>×</button>
              </header>
              <div className="map-card-body" ref={cardBody}>
                {selectedPlace && <>
                  <p>{localize(language, selectedPlace.description)}</p>
                  <a href={selectedPlace.wiki} target="_blank" rel="noopener noreferrer">{t('openWiki')} <span aria-hidden="true">↗</span></a>
                </>}
                {selectedGroup && <>
                  <span className={`position-status position-status--${selectedGroup.certainty}`}>
                    {t(selectedGroup.certainty)} · {t(selectedGroup.polygon ? 'region' : 'location')}
                  </span>
                  <CharacterLinks characters={selectedGroup.characters} language={language} />
                  {selectedGroup.reasons.map(reason => <p key={reason['en-US']}>{localize(language, reason)}</p>)}
                </>}
                {selectedTerritory && <TerritoryDetails territory={selectedTerritory} territories={territories}
                  places={places} language={language} onTerritory={inspectTerritory} onPlace={visitPlace} />}
              </div>
            </section>
          )}
          <div className="map-tools">
            <button type="button" aria-label={t('zoomIn')} title={t('zoomIn')} disabled={view.zoom >= maxZoom} onClick={() => zoomBy(1.45)}>+</button>
            <button type="button" aria-label={t('zoomOut')} title={t('zoomOut')} disabled={view.zoom <= 1} onClick={() => zoomBy(1 / 1.45)}>−</button>
            <button type="button" aria-label={t('fillWindow')} title={t('fillWindow')} onClick={() => setView({
              ...homeView, zoom: Math.min(maxZoom, coverZoom(size)),
            })}>⛶</button>
            <button type="button" aria-label={t('reset')} title={t('reset')} onClick={() => setView(homeView)}>⌂</button>
          </div>
          <div className="map-compass" aria-hidden="true"><span>N</span><b>✧</b></div>
          <ul className="route-key" aria-label={t('mapKey')}>
            {showBorders && <li className="route-key-political"><span />{t('approximateBorders')}</li>}
            <li><span className="route-key-road" />{t('road')}</li>
            <li><span className="route-key-crossing" />{t('crossing')}</li>
          </ul>
        </div>
      </section>
      {children}
      <PositionPanel language={language} groups={groups} selectedId={selectedGroup?.id} onInspect={(group, element) => inspect(group.id, group.point, element)} />
    </div>
  )
}
