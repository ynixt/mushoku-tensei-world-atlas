import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, sep } from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'
import { stringify } from 'yaml'
import { loadAtlas } from './atlas-data.mjs'

const source = { url: 'https://example.org/novel', locator: 'Chapter' }
const title = { 'en-US': 'Chapter' }
const geometry = {
  places: [{ id: 'village', name: title, description: title, point: [0.1, 0.2], wiki: 'https://mushokutensei.fandom.com/wiki/Buena_Village' }],
  areas: [{ id: 'region', name: title, polygon: [[0, 0], [0, 1], [1, 1]] }],
  characters: [{ id: 'traveller', name: title, wiki: 'https://mushokutensei.fandom.com/wiki/Rudeus_Greyrat' }],
}
const earlier = { id: 'earlier', order: 0, date: { kind: 'unknown' }, source }
const later = { ...earlier, id: 'later', order: 1 }
const first = { id: 'first', title, moment: 'earlier', source }
const second = { ...first, id: 'second' }
const position = {
  character: 'traveller', certainty: 'confirmed', target: 'place', geometry: 'village',
  from: 'earlier', revealed: 'second', source,
}

function fixture(t, overrides = {}) {
  const path = mkdtempSync(join(tmpdir(), 'atlas-data-'))
  t.after(() => rmSync(path, { recursive: true, force: true }))
  const directory = pathToFileURL(path + sep)
  const contents = {
    'geography.yaml': geometry,
    'volume-1/chapters.yaml': [first],
    'volume-1/moments.yaml': [earlier],
    'volume-1/placeStates.yaml': '',
    'volume-1/positions.yaml': '',
    'volume-2/chapters.yaml': [second],
    'volume-2/moments.yaml': [later],
    'volume-2/placeStates.yaml': '',
    'volume-2/positions.yaml': [position],
    ...overrides,
  }
  for (const [name, data] of Object.entries(contents)) {
    if (data === undefined) continue
    const file = join(path, name)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, typeof data === 'string' ? data : stringify(data))
  }
  return directory
}

test('chapters and revelations can reference earlier volume moments', t => {
  const atlas = loadAtlas(fixture(t))
  assert.equal(atlas.chapters[1].moment, atlas.moments[0].id)
  assert.equal(atlas.positions[0].revealed, atlas.chapters[1].id)
})

test('malformed YAML is rejected', t => {
  assert.throws(
    () => loadAtlas(fixture(t, { 'volume-2/positions.yaml': '- [\n' })),
    /volume-2\/positions\.yaml: YAMLParseError/,
  )
})

test('a missing section file is rejected even when the section can be empty', t => {
  assert.throws(
    () => loadAtlas(fixture(t, { 'volume-2/placeStates.yaml': undefined })),
    /ENOENT.*volume-2.*placeStates\.yaml/,
  )
})

function withPositions(...positions) {
  return { 'volume-2/positions.yaml': positions }
}

test('a reference to an unknown geometry is rejected', t => {
  assert.throws(() => loadAtlas(fixture(t, withPositions({ ...position, geometry: 'missing' }))), /Unknown position geometry/)
})

test('reversed validity intervals are rejected', t => {
  assert.throws(() => loadAtlas(fixture(t, withPositions({ ...position, from: 'later', through: 'earlier' }))), /Reversed validity interval/)
})

test('inclusive overlaps at equal priority are rejected', t => {
  assert.throws(() => loadAtlas(fixture(t, withPositions({ ...position, through: 'later' }, { ...position, from: 'later' }))), /same priority/)
})

test('the reading index starts every volume at chapter one and preserves the remaining entries', () => {
  const numbered = count => Array.from({ length: count }, (_, index) => String(index + 1).padStart(2, '0'))
  const volume2 = numbered(8)
  volume2.splice(2, 0, 'side')
  const expected = [
    [...numbered(11), 'extra'],
    [...volume2, 'epilogue', 'extra'],
    [...numbered(14), 'extra'],
    ['01', '02', '03', 'side', ...numbered(10).slice(3), 'extra'],
    [...numbered(6), 'eris-interlude', '07', 'roxy-interlude', 'extra-1', 'extra-2'],
    [...numbered(13), 'interlude', 'extra'],
    [...numbered(6), 'epilogue', 'extra'],
    ['01', '02', '03', 'sylphiette-1', ...numbered(8).slice(3), 'sylphiette-2', 'epilogue', 'extra'],
    ['01', '02', 'sylphiette-3', ...numbered(6).slice(2), 'sylphiette-4', ...numbered(11).slice(6), 'sylphiette-0', 'extra'],
    [...numbered(12), 'side', 'extra'],
    ['01', '02', 'interlude', ...numbered(14).slice(2), 'extra'],
    numbered(16),
    [...numbered(12), 'extra'],
    [...numbered(11), 'extra'],
    [...numbered(13), 'extra'],
    [...numbered(9), 'extra'],
    [...numbered(14), 'extra'],
    ['prologue', ...numbered(12)],
    ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', 'extra'],
    ['01', '02', '03', '04', 'interlude-1', 'interlude-2', '05', '06', '07', '08', '09', '10'],
    ['01', '02', '03', '04', '05', '06', '07', '08', 'extra-1', 'extra-2', 'extra-3'],
    ['01', '02', '03', '04', '05', 'interlude-1', '06', '07', '08', '09', '10', 'interlude-2', '11', 'extra'],
    ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', 'extra'],
    ['01', '02', '03', '04', '05', '06', '07', 'interlude-1', 'interlude-2', '08', '09', '10'],
    ['01', '02', '03', '04', '05', '06', '07', '08', '09', 'interlude-1', 'interlude-2'],
    ['01', '02', '03', '04', 'story-1', 'story-2', 'story-3', 'appendix', 'afterword', 'epilogue'],
  ].flatMap((volume, index) => volume.map(id => `v${index + 1}-${id}`))
  assert.deepEqual(loadAtlas().chapters.map(chapter => chapter.id), expected)
})

test('the political map records direct holdings and vassal kingdoms separately', () => {
  const { territories } = loadAtlas()
  const realm = territories.find(territory => territory.id === 'king-dragon-realm')
  assert.deepEqual(realm.places, ['wyvern', 'east-port'])
  assert.deepEqual(
    territories.filter(territory => territory.parent === realm.id).map(territory => territory.id),
    ['shirone-kingdom', 'kikka-kingdom', 'sanakia-kingdom'],
  )
})
