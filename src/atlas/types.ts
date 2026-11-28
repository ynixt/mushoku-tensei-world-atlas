import type { output } from 'zod'
import type { geographySchema, volumeSections } from '../../scripts/atlas-schema.mjs'

type Volume = { [Section in keyof typeof volumeSections]: output<(typeof volumeSections)[Section]> }
type Geography = output<typeof geographySchema>

export type Language = 'en-US' | 'pt-BR'
export type Localized = Record<'en-US', string> & Partial<Record<'pt-BR', string>>
export type Point = [number, number]
export type Chapter = Volume['chapters'][number] & { volume: number }
export type Moment = Volume['moments'][number]
export type NarrativeDate = Moment['date']
export type Place = Geography['places'][number]
export type Character = Geography['characters'][number]
export type Area = Geography['areas'][number]
export type Territory = Geography['territories'][number]
export type Position = Volume['positions'][number]
export type Atlas = Geography & {
  chapters: Chapter[]
  moments: Moment[]
  placeStates: Volume['placeStates']
  positions: Position[]
}
