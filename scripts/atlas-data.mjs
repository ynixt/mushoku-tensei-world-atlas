import { readFileSync, readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { parseDocument } from 'yaml'
import { geographySchema, volumeSections } from './atlas-schema.mjs'

const dataDirectory = new URL('../data/', import.meta.url)

function readYaml(directory, filename, schema) {
  const doc = parseDocument(readFileSync(new URL(filename, directory), 'utf8'), { uniqueKeys: true })
  if (doc.errors.length) throw new Error(`${filename}: ${doc.errors.map(String).join('\n')}`)
  const result = schema.safeParse(doc.contents === null ? undefined : doc.toJS({ maxAliasCount: 20 }))
  if (!result.success) {
    const diagnostics = result.error.issues.map(({ path, message }) => `${path.join('.')}: ${message}`)
    throw new Error(`${filename}: ${diagnostics.join('\n')}`)
  }
  return result.data
}

function index(items, key, label) {
  const results = new Map()
  for (const item of items) {
    if (results.has(item[key])) throw new Error(`Duplicate ${label}: ${item[key]}`)
    results.set(item[key], item)
  }
  return results
}

function reference(items, id, label) {
  const item = items.get(id)
  if (!item) throw new Error(`Unknown ${label}: ${id}`)
  return item
}

function validateIntervals(records, key, moments) {
  const byTarget = Map.groupBy(records, key)
  for (const [target, group] of byTarget) {
    const intervals = group.map(record => {
      const from = reference(moments, record.from, 'start moment').order
      const through = reference(moments, record.through ?? record.from, 'end moment').order
      if (from > through) throw new Error(`Reversed validity interval for ${target}`)
      return { from, through }
    }).sort((a, b) => a.from - b.from)
    for (let i = 1; i < intervals.length; i++) {
      if (intervals[i].from <= intervals[i - 1].through) {
        throw new Error(`Overlapping records with the same priority for ${target}`)
      }
    }
  }
}

export function loadAtlas(directory = dataDirectory) {
  const geography = readYaml(directory, 'geography.yaml', geographySchema)
  const volumes = readdirSync(directory, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('volume-'))
    .map(({ name }) => {
      const match = /^volume-([1-9]|1[0-9]|2[0-6])$/.exec(name)
      if (!match) throw new Error(`Invalid volume directory: ${name}`)
      const sections = Object.entries(volumeSections).map(([section, schema]) => [
        section, readYaml(directory, `${name}/${section}.yaml`, schema),
      ])
      return { volume: Number(match[1]), ...Object.fromEntries(sections) }
    })
    .sort((a, b) => a.volume - b.volume)
  if (!volumes.length) throw new Error('No volumes found')
  const chapters = volumes.flatMap(volume => volume.chapters.map(chapter => ({ ...chapter, volume: volume.volume })))
  const moments = volumes.flatMap(volume => volume.moments)
  const positions = volumes.flatMap(volume => volume.positions)
  const placeStates = volumes.flatMap(volume => volume.placeStates)
  const chapterIndex = index(chapters, 'id', 'chapter')
  const momentIndex = index(moments, 'id', 'moment')
  index(moments, 'order', 'moment order')
  const places = index(geography.places, 'id', 'place')
  const areas = index(geography.areas, 'id', 'area')
  const characters = index(geography.characters, 'id', 'character')
  const territories = index(geography.territories, 'id', 'territory')

  for (const territory of territories.values()) {
    if (territory.kind === 'vassal' || territory.parent) {
      const parent = reference(territories, territory.parent, 'suzerain')
      if (territory.kind !== 'vassal' || parent.kind !== 'realm') throw new Error(`Invalid suzerain for ${territory.id}`)
    }
    for (const place of territory.places) reference(places, place, 'territory place')
  }
  for (const chapter of chapters) reference(momentIndex, chapter.moment, 'chapter moment')
  for (const { id, date } of moments) {
    if (date.kind !== 'range') continue
    const { from, to } = date
    if (from.year * 12 + (from.month ?? 1) > to.year * 12 + (to.month ?? 12)) {
      throw new Error(`Reversed date interval for ${id}`)
    }
  }
  for (const volume of volumes) {
    for (const record of [...volume.positions, ...volume.placeStates]) {
      const chapter = reference(chapterIndex, record.revealed, 'revelation chapter')
      if (chapter.volume !== volume.volume) throw new Error(`Evidence revealed in ${chapter.id} belongs in volume ${chapter.volume}`)
    }
  }
  for (const state of placeStates) reference(places, state.place, 'state place')
  for (const position of positions) {
    reference(characters, position.character, 'position character')
    reference(position.target === 'place' ? places : areas, position.geometry, 'position geometry')
  }
  validateIntervals(placeStates, state => state.place, momentIndex)
  validateIntervals(positions, position => `${position.character}/${position.certainty}`, momentIndex)
  return { ...geography, chapters, moments, placeStates, positions }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const atlas = loadAtlas()
  console.log(`Validated ${atlas.chapters.length} chapters, ${atlas.moments.length} moments and ${atlas.positions.length} positions.`)
}
