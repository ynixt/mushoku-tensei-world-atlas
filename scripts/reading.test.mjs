import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadAtlas } from './atlas-data.mjs'
import { groupPositions } from '../src/atlas/positions.ts'
import { createReadingIndex } from '../src/atlas/reading.ts'

test('the early Buena chapters show family members at the precision supported by the scene', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id)).positions
  for (const [id, characters] of [
    ['v1-01', ['paul', 'rudeus', 'zenith']],
    ['v1-02', ['lilia', 'paul', 'rudeus', 'zenith']],
    ['v1-03', ['rudeus', 'zenith']],
    ['v1-04', ['paul', 'roxy', 'rudeus', 'zenith']],
  ]) {
    assert.deepEqual(
      at(id).filter(position => position.certainty === 'confirmed' && position.geometry === 'buena')
        .map(position => position.character).sort(),
      characters,
    )
  }
  for (const [id, characters] of [
    ['v1-01', ['lilia']],
    ['v1-03', ['lilia', 'paul']],
    ['v1-04', ['lilia']],
    ['v1-05', ['lilia']],
    ['v1-06', ['lilia']],
  ]) {
    const estimates = at(id).filter(position => position.certainty === 'estimated')
    assert.deepEqual(estimates.map(position => position.character).sort(), characters)
    assert.ok(estimates.every(position => position.geometry === 'buena-surroundings' && position.reason['pt-BR']))
  }
})

test('real chapters with the same date project different states and support revelations about an earlier moment', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const chapter = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const before = chapter('v2-07')
  const after = chapter('v2-08')
  assert.deepEqual(before.moment.date, after.moment.date)
  const roa = reading => reading.places.find(place => place.id === 'roa').description
  assert.notDeepEqual(roa(before), roa(after))
  assert.deepEqual(roa(chapter('v2-07')), roa(before))
  const flashback = chapter('v2-extra')
  assert.ok(flashback.moment.order < chapter('v2-epilogue').moment.order)
  assert.deepEqual(flashback.positions.map(position => position.character), ['ghislaine'])
  const revelation = chapter('v3-01')
  assert.equal(revelation.moment.id, flashback.moment.id)
  assert.ok(revelation.positions.some(position => position.character === 'rudeus'))
  assert.ok(chapter('v3-05').positions.every(position => position.certainty === 'estimated'))
  assert.ok(chapter('v3-06').positions.some(position => position.geometry === 'rikarisu' && position.certainty === 'confirmed'))
  assert.ok(chapter('v3-06').positions.some(position => position.geometry === 'migurd-surroundings' && position.certainty === 'estimated'))
})

test('the EPUB review shows people supported by the selected scene and respects later revelations', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id)).positions
  const group = (id, geometry, certainty = 'confirmed') => at(id)
    .filter(position => position.geometry === geometry && position.certainty === certainty)
    .map(position => position.character).sort()

  assert.deepEqual(group('v1-06', 'buena'), ['paul', 'roxy', 'rudeus', 'zenith'])
  assert.deepEqual(group('v1-07', 'buena-surroundings'), ['rudeus', 'sylphiette'])
  assert.deepEqual(group('v1-07', 'buena-surroundings', 'estimated'), ['laws', 'lilia', 'paul', 'zenith'])
  assert.deepEqual(group('v1-08', 'buena'), ['lilia', 'paul', 'rudeus', 'sylphiette'])
  assert.deepEqual(group('v1-09', 'buena'), ['aisha', 'lilia', 'norn', 'paul', 'rudeus', 'zenith'])
  assert.deepEqual(group('v1-09', 'buena-surroundings', 'estimated'), ['laws', 'sylphiette'])
  assert.deepEqual(group('v1-extra', 'buena-surroundings', 'estimated'), ['laws', 'lilia', 'paul', 'sylphiette'])
  assert.deepEqual(group('v2-08', 'fittoa'), ['almanfi', 'eris', 'ghislaine', 'rudeus'])
  assert.deepEqual(group('v2-08', 'shirone'), ['pax', 'roxy'])
  assert.deepEqual(group('v2-extra', 'demon-continent', 'estimated'), [])
  assert.deepEqual(group('v3-01', 'demon-continent', 'estimated'), ['eris'])
  assert.deepEqual(group('v3-02', 'biegoya'), ['eris', 'rudeus', 'ruijerd'])
  assert.deepEqual(group('v3-07', 'rikarisu'), ['eris', 'nokopara', 'rudeus', 'ruijerd'])
  assert.deepEqual(group('v3-10', 'rikarisu'), ['eris', 'jalil', 'meicel', 'nokopara', 'rudeus', 'ruijerd', 'vizquel'])
  assert.deepEqual(group('v3-11', 'rikarisu'), ['eris', 'jalil', 'nokopara', 'rudeus', 'ruijerd', 'vizquel'])
  assert.deepEqual(group('v3-12', 'petrified-forest'), ['blaze', 'eris', 'kurt', 'rudeus', 'ruijerd'])
  assert.ok(atlas.chapters.every((_, index) => resolve(index).positions.length > 0))
})

test('the departure and arrival show Sylphy and the Greyrat household at the supported precision', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const groupsAt = id => groupPositions(atlas, resolve(atlas.chapters.findIndex(chapter => chapter.id === id)).positions)
  const characters = group => group.characters.map(character => character.id).sort()

  const departure = groupsAt('v1-11')
  assert.deepEqual(characters(departure.find(group => group.id === 'position-confirmed-place-buena')),
    ['laws', 'lilia', 'paul', 'sylphiette', 'zenith'])
  assert.deepEqual(characters(departure.find(group => group.id === 'position-estimated-area-buena-surroundings')),
    ['aisha', 'norn'])

  const arrival = groupsAt('v2-01')
  assert.deepEqual(characters(arrival.find(group => group.id === 'position-confirmed-place-roa')),
    ['eris', 'ghislaine', 'philip', 'rudeus', 'sauros'])
  const buena = arrival.find(group => group.id === 'position-estimated-area-buena-surroundings')
  assert.deepEqual(characters(buena), ['aisha', 'laws', 'lilia', 'norn', 'paul', 'sylphiette', 'zenith'])
  assert.equal(buena.reasons.length, 4)
  assert.ok(buena.reasons.every(reason => reason['en-US'] && reason['pt-BR']))

  const sylphy = buena.characters.find(character => character.id === 'sylphiette')
  assert.equal(sylphy.name['pt-BR'], 'Sylphiette (Sylphy)')
  assert.equal(sylphy.wiki, 'https://mushokutensei.fandom.com/wiki/Sylphiette_Greyrat')
})

test('the volume 2 residence estimates persist through Roa and stop at the teleportation', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id)).positions
  const household = ['aisha', 'laws', 'lilia', 'norn', 'paul', 'sylphiette', 'zenith']
  for (const id of ['v2-01', 'v2-02', 'v2-side', 'v2-03', 'v2-04', 'v2-05', 'v2-06', 'v2-07', 'v2-08']) {
    assert.deepEqual(at(id).filter(position => position.geometry === 'buena-surroundings' && position.certainty === 'estimated')
      .map(position => position.character).sort(), household, id)
  }
  for (const id of ['v2-epilogue', 'v2-extra', 'v3-01', 'v3-02']) {
    assert.ok(at(id).every(position => position.geometry !== 'buena-surroundings'), id)
  }
  assert.deepEqual(at('v2-05').filter(position => position.geometry === 'roa' && position.certainty === 'confirmed')
    .map(position => position.character).sort(), ['edna', 'eris', 'ghislaine', 'hilda', 'philip', 'rudeus', 'sauros'])
  assert.ok(at('v2-04').some(position => position.character === 'edna' && position.certainty === 'estimated'))
  assert.ok(at('v2-epilogue').some(position => position.character === 'roxy' && position.geometry === 'fittoa'))
  assert.ok(at('v3-02').some(position => position.character === 'roxy' && position.geometry === 'central-continent' && position.certainty === 'estimated'))
})

test('volume 4 follows the crossing, rescue and departure while hometown estimates persist', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const position = (id, character) => {
    const { certainty, geometry } = at(id).positions.find(item => item.character === character)
    return [certainty, geometry]
  }

  assert.ok(at('v4-side').moment.order < at('v4-03').moment.order)
  assert.equal(at('v4-03').positions.some(({ character }) => character === 'roxy'), false)
  assert.deepEqual(position('v4-side', 'roxy'), ['confirmed', 'wind-port'])
  assert.deepEqual(position('v4-04', 'rudeus'), ['confirmed', 'wind-zant-crossing'])
  assert.deepEqual(position('v4-04', 'ruijerd'), ['estimated', 'wind-zant-crossing'])
  assert.deepEqual(position('v4-05', 'ruijerd'), ['confirmed', 'zant-surroundings'])
  assert.deepEqual(position('v4-06', 'minitona'), ['confirmed', 'zant-surroundings'])
  assert.deepEqual(position('v4-07', 'minitona'), ['estimated', 'dedoldia-surroundings'])
  assert.deepEqual(position('v4-08', 'gallus'), ['confirmed', 'dedoldia-surroundings'])
  assert.equal(at('v4-09').positions.some(({ character }) => character === 'gallus'), false)
  assert.deepEqual(position('v4-09', 'minitona'), ['confirmed', 'dedoldia'])
  assert.deepEqual(position('v4-10', 'minitona'), ['estimated', 'dedoldia-surroundings'])
  assert.deepEqual(position('v4-10', 'geese'), ['confirmed', 'holy-sword-highway'])
  assert.deepEqual(position('v4-10', 'norn'), ['estimated', 'millis-continent'])
  assert.deepEqual(position('v4-10', 'rokkus'), ['estimated', 'migurd-surroundings'])

  const court = at('v4-extra')
  const palace = groupPositions(atlas, court.positions).find(group => group.id === 'position-confirmed-place-ars')
  assert.ok(court.moment.order < at('v4-10').moment.order)
  assert.equal(at('v4-10').positions.some(({ character }) => character === 'sylphiette'), false)
  assert.deepEqual(palace.characters.find(character => character.id === 'sylphiette').name, {
    'en-US': 'Fitz', 'pt-BR': 'Fitz',
  })
  assert.match(palace.characters.find(character => character.id === 'sylphiette').wiki, /Guardian_Fitz$/)
})

test('with identical month and year labels, validity, revelation, and certainty still determine the result', () => {
  const date = { kind: 'month', year: 417, month: 3 }
  const chapters = [
    { id: 'early', moment: 'a' }, { id: 'middle', moment: 'b' }, { id: 'late', moment: 'a' },
  ]
  const moments = [{ id: 'a', order: 1, date }, { id: 'b', order: 2, date }]
  const estimate = { character: 'rudeus', certainty: 'estimated', from: 'a', revealed: 'early' }
  const confirmation = { ...estimate, certainty: 'confirmed', revealed: 'late' }
  const resolve = createReadingIndex({ chapters, moments, places: [], placeStates: [], positions: [confirmation, estimate] })
  assert.deepEqual(resolve(0).positions, [estimate])
  assert.deepEqual(resolve(1).positions, [])
  assert.deepEqual(resolve(2).positions, [confirmation])
  assert.deepEqual(resolve(0).positions, [estimate])
})
