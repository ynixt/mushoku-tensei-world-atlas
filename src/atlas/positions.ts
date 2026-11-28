import type { Atlas, Character, Localized, Point, Position } from './types'

export type PositionGroup = {
  id: string
  label: Localized
  point: Point
  polygon?: Point[]
  certainty: Position['certainty']
  characters: Character[]
  reasons: Localized[]
}

export function groupPositions(atlas: Atlas, positions: Position[]): PositionGroup[] {
  const groups = new Map<string, Position[]>()
  for (const position of positions) {
    const { certainty, target, geometry } = position
    const id = `position-${certainty}-${target}-${geometry}`
    const group = groups.get(id)
    if (group) group.push(position)
    else groups.set(id, [position])
  }

  return [...groups].map(([id, group]) => {
    const { target, geometry, certainty } = group[0]
    const place = target === 'place' ? atlas.places.find(place => place.id === geometry) : undefined
    const area = target === 'area' ? atlas.areas.find(area => area.id === geometry) : undefined
    const polygon = area?.polygon
    // The button is anchored at the average vertex. The polygon carries the spatial evidence.
    const point: Point = place?.point ?? [
      polygon!.reduce((sum, [x]) => sum + x, 0) / polygon!.length,
      polygon!.reduce((sum, [, y]) => sum + y, 0) / polygon!.length,
    ]
    const characters = group.map(({ character, alias }) => ({
      ...atlas.characters.find(item => item.id === character)!,
      ...alias,
    }))
    const reasons = group.flatMap(position => position.certainty === 'estimated' ? [position.reason] : [])
    const distinctReasons = [...new Map(reasons.map(reason => [JSON.stringify(reason), reason])).values()]
    return { id, label: (place ?? area)!.name, point, polygon, certainty, characters, reasons: distinctReasons }
  })
}
