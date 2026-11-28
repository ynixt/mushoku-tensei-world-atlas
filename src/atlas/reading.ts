import type { Atlas, Position } from './types'

export function createReadingIndex(atlas: Atlas) {
  const moments = new Map(atlas.moments.map(moment => [moment.id, moment]))
  const chapters = new Map(atlas.chapters.map((chapter, index) => [chapter.id, index]))

  return function resolveReading(index: number) {
    const chapter = atlas.chapters[index]
    const moment = moments.get(chapter.moment)!

    function eligible({ from, through, revealed }: { from: string; through?: string; revealed: string }) {
      const start = moments.get(from)!.order
      const end = through ? moments.get(through)!.order : start
      return start <= moment.order && moment.order <= end && chapters.get(revealed)! <= index
    }

    const states = new Map(atlas.placeStates.filter(eligible).map(state => [state.place, state.description]))
    const places = atlas.places.map(place => ({ ...place, description: states.get(place.id) ?? place.description }))
    const positions = new Map<string, Position>()
    for (const position of atlas.positions.filter(eligible)) {
      if (positions.get(position.character)?.certainty !== 'confirmed') positions.set(position.character, position)
    }
    return { chapter, moment, places, positions: [...positions.values()] }
  }
}
