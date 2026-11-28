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
  const unmappedChapters = atlas.chapters.filter((_, index) => resolve(index).positions.length === 0)
  assert.deepEqual(unmappedChapters.map(chapter => chapter.id), [
    'v17-extra', 'v26-story-3', 'v26-afterword', 'v26-epilogue',
  ])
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

test('volume 5 gates Paul’s flashback and keeps both interludes in their story context', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const position = (id, character) => {
    const item = at(id).positions.find(position => position.character === character)
    return item && [item.certainty, item.geometry]
  }

  assert.equal(at('v5-02').moment.id, at('v3-01').moment.id)
  assert.equal(position('v3-01', 'paul'), undefined)
  assert.deepEqual(position('v5-02', 'paul'), ['confirmed', 'southern-asura'])
  assert.deepEqual(position('v5-02', 'norn'), ['confirmed', 'southern-asura'])
  assert.deepEqual(position('v5-02', 'sylphiette'), ['confirmed', 'ars'])
  assert.deepEqual(position('v5-01', 'norn'), ['estimated', 'millis-continent'])
  assert.deepEqual(position('v5-03', 'norn'), ['confirmed', 'millishion'])
  assert.equal(position('v5-03', 'cliff'), undefined)
  assert.ok(at('v5-eris-interlude').moment.order < at('v5-04').moment.order)
  assert.deepEqual(position('v5-eris-interlude', 'cliff'), ['confirmed', 'millishion-surroundings'])
  assert.deepEqual(position('v5-eris-interlude', 'therese'), ['confirmed', 'millishion-surroundings'])
  assert.deepEqual(position('v5-06', 'geese'), ['confirmed', 'millishion'])
  assert.equal(position('v5-07', 'geese'), undefined)
  assert.deepEqual(position('v5-07', 'therese'), ['confirmed', 'west-port'])
  assert.deepEqual(position('v5-07', 'rowin'), ['estimated', 'migurd-surroundings'])
  assert.deepEqual(position('v5-roxy-interlude', 'rowin'), ['confirmed', 'migurd'])
  assert.deepEqual(position('v5-roxy-interlude', 'talhand'), ['confirmed', 'migurd-surroundings'])
  assert.deepEqual(position('v5-extra-1', 'rudeus'), ['confirmed', 'east-port'])
  assert.deepEqual(position('v5-extra-1', 'randolph'), ['confirmed', 'east-port'])
  assert.equal(position('v5-extra-1', 'ariel'), undefined)
  assert.deepEqual(position('v5-extra-2', 'ariel'), ['confirmed', 'red-dragon-upper-jaw'])
  assert.equal(
    at('v5-extra-2').positions.find(position => position.character === 'sylphiette').alias.name['pt-BR'],
    'Fitz',
  )
})

test('volume 6 tracks the Shirone rescue, the departures in Fittoa, and the later reports', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const position = (id, character) => {
    const item = at(id).positions.find(position => position.character === character)
    return item && [item.certainty, item.geometry]
  }

  assert.deepEqual(position('v6-01', 'rudeus'), ['confirmed', 'east-port'])
  assert.deepEqual(position('v6-01', 'aisha'), ['estimated', 'shirone-region'])
  assert.deepEqual(position('v6-02', 'rudeus'), ['confirmed', 'wyvern'])
  assert.deepEqual(position('v6-03', 'aisha'), ['confirmed', 'ratakia'])
  assert.deepEqual(position('v6-04', 'lilia'), ['confirmed', 'ratakia'])
  assert.deepEqual(position('v6-05', 'zanoba'), ['confirmed', 'ratakia'])
  assert.deepEqual(position('v6-06', 'pax'), ['confirmed', 'ratakia'])
  assert.deepEqual(position('v6-08', 'pax'), ['estimated', 'king-dragon-realm-region'])
  assert.equal(position('v6-08', 'zanoba'), undefined)
  assert.deepEqual(position('v6-09', 'nanahoshi'), ['confirmed', 'red-dragon-lower-jaw'])
  assert.equal(position('v6-10', 'orsted'), undefined)
  assert.deepEqual(position('v6-11', 'ruijerd'), ['confirmed', 'fittoa'])
  assert.equal(position('v6-12', 'ruijerd'), undefined)
  assert.deepEqual(position('v6-12', 'ghislaine'), ['confirmed', 'roa'])
  assert.equal(position('v6-13', 'eris'), undefined)
  assert.equal(position('v6-13', 'ghislaine'), undefined)
  assert.match(at('v6-12').places.find(place => place.id === 'roa').description['pt-BR'], /campo de refugiados/)

  assert.deepEqual(position('v6-13', 'paul'), ['estimated', 'millishion-surroundings'])
  assert.equal(position('v6-13', 'zenith'), undefined)
  assert.deepEqual(position('v6-interlude', 'aisha'), ['confirmed', 'millishion'])
  assert.deepEqual(position('v6-interlude', 'zenith'), ['estimated', 'rapan-surroundings'])
  assert.deepEqual(position('v6-interlude', 'roxy'), ['confirmed', 'kurasuma'])
  assert.ok(at('v6-07').moment.order < at('v6-extra').moment.order)
  assert.ok(at('v6-extra').moment.order < at('v6-08').moment.order)
  assert.deepEqual(position('v6-extra', 'aisha'), ['confirmed', 'sanakia-region'])
  assert.deepEqual(position('v6-extra', 'ginger'), ['confirmed', 'sanakia-region'])
})

test('volume 7 tracks Counter Arrow, the search for Rudeus, and the university council', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const position = (id, character) => {
    const item = at(id).positions.find(position => position.character === character)
    return item && [item.certainty, item.geometry]
  }

  assert.deepEqual(position('v7-01', 'bruno'), ['estimated', 'rosenburg-surroundings'])
  assert.deepEqual(position('v7-01', 'sara'), ['confirmed', 'rosenburg'])
  assert.deepEqual(position('v7-02', 'mimir'), ['confirmed', 'lake-cucuru'])
  assert.deepEqual(position('v7-03', 'soldat'), ['confirmed', 'galgau-ruins'])
  assert.deepEqual(position('v7-04', 'sara'), ['confirmed', 'trier-forest'])
  assert.equal(position('v7-04', 'mimir'), undefined)
  assert.deepEqual(position('v7-04', 'suzanne'), ['estimated', 'rosenburg-surroundings'])
  assert.deepEqual(position('v7-04', 'norn'), ['estimated', 'millishion-surroundings'])
  assert.match(at('v7-04').places.find(place => place.id === 'rosenburg').description['en-US'], /winter snow/)
  assert.deepEqual(position('v7-05', 'sara'), ['confirmed', 'rosenburg'])
  assert.deepEqual(position('v7-06', 'suzanne'), ['confirmed', 'rosenburg'])
  assert.deepEqual(position('v7-06', 'patris'), ['estimated', 'rosenburg-surroundings'])
  assert.equal(position('v7-epilogue', 'sara'), undefined)
  assert.deepEqual(position('v7-epilogue', 'rudeus'), ['estimated', 'basherant-region'])
  assert.deepEqual(position('v7-epilogue', 'elinalise'), ['confirmed', 'eastern-northern-territories'])
  assert.deepEqual(position('v7-epilogue', 'zenith'), ['estimated', 'rapan-surroundings'])

  const council = groupPositions(atlas, at('v7-extra').positions)
    .find(group => group.id === 'position-confirmed-place-ranoa-academy')
  assert.equal(position('v7-epilogue', 'ariel'), undefined)
  assert.deepEqual(position('v7-extra', 'ariel'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(position('v7-extra', 'zanoba'), ['estimated', 'sharia-surroundings'])
  assert.equal(council.characters.find(character => character.id === 'sylphiette').name['pt-BR'], 'Fitz')
})

test('volume 8 follows the move to Ranoa, Juliette’s arrival, and the island farewell', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const position = (id, character) => at(id).positions.find(item => item.character === character)
  const location = (id, character) => {
    const item = position(id, character)
    return item && [item.certainty, item.geometry]
  }

  assert.deepEqual(location('v7-epilogue', 'rudeus'), ['estimated', 'basherant-region'])
  assert.deepEqual(location('v8-01', 'rudeus'), ['confirmed', 'pipin'])
  assert.deepEqual(location('v8-01', 'soldat'), ['confirmed', 'pipin'])
  assert.equal(location('v8-02', 'soldat'), undefined)
  assert.deepEqual(location('v8-02', 'jenius'), ['confirmed', 'ranoa-academy'])
  assert.equal(position('v8-02', 'sylphiette').alias.name['en-US'], 'Fitz')
  assert.deepEqual(location('v8-sylphiette-1', 'sylphiette'), ['confirmed', 'sharia'])
  assert.equal(position('v8-sylphiette-1', 'sylphiette').alias, undefined)
  assert.equal(position('v8-04', 'sylphiette').alias.name['pt-BR'], 'Fitz')
  assert.equal(location('v8-05', 'juliette'), undefined)
  assert.deepEqual(location('v8-06', 'juliette'), ['confirmed', 'sharia'])
  assert.deepEqual(location('v8-07', 'juliette'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v8-08', 'linia'), ['confirmed', 'ranoa-academy'])
  assert.equal(location('v8-sylphiette-2', 'badigadi'), undefined)
  assert.deepEqual(location('v8-epilogue', 'badigadi'), ['confirmed', 'ogre-island'])
  assert.equal(position('v8-epilogue', 'badigadi').alias.name['pt-BR'], 'Hóspede de seis braços')
  assert.deepEqual(location('v8-epilogue', 'juliette'), ['estimated', 'sharia-surroundings'])
  assert.deepEqual(location('v8-extra', 'juliette'), ['confirmed', 'ranoa-academy'])
  assert.equal(location('v8-extra', 'badigadi'), undefined)
  assert.deepEqual(location('v8-extra', 'zenith'), ['estimated', 'rapan-surroundings'])
})

test('volume 9 follows the school term, the Hail Forest trip and the Sword Sanctuary flashback', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const position = (id, character) => at(id).positions.find(item => item.character === character)
  const location = (id, character) => {
    const item = position(id, character)
    return item && [item.certainty, item.geometry]
  }

  assert.deepEqual(location('v9-01', 'zenith'), ['estimated', 'rapan-surroundings'])
  assert.equal(position('v9-03', 'nanahoshi').alias.name['en-US'], 'Silent Sevenstar')
  assert.deepEqual(location('v9-03', 'brook'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v9-04', 'badigadi'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v9-05', 'badigadi'), ['estimated', 'sharia-surroundings'])
  assert.deepEqual(location('v9-05', 'nanahoshi'), ['confirmed', 'ranoa-academy'])
  assert.equal(position('v9-05', 'nanahoshi').alias, undefined)
  assert.equal(location('v9-04', 'nina-farion'), undefined)
  assert.deepEqual(location('v9-08', 'soldat'), ['confirmed', 'sharia'])
  assert.equal(location('v9-09', 'soldat'), undefined)
  assert.deepEqual(location('v9-09', 'sylphiette'), ['confirmed', 'hail-forest'])
  assert.equal(position('v9-09', 'sylphiette').alias.name['pt-BR'], 'Fitz')
  assert.deepEqual(location('v9-10', 'rudeus'), ['confirmed', 'hail-forest'])
  assert.equal(position('v9-10', 'sylphiette').alias, undefined)
  assert.deepEqual(location('v9-11', 'sylphiette'), ['confirmed', 'ranoa-academy'])
  assert.equal(at('v9-sylphiette-0').moment.id, at('v8-02').moment.id)
  assert.deepEqual(location('v9-extra', 'eris'), ['confirmed', 'holy-land-of-swords'])
  assert.deepEqual(location('v9-extra', 'nina-farion'), ['confirmed', 'holy-land-of-swords'])
  assert.equal(location('v9-extra', 'badigadi'), undefined)
})

test('volume 10 follows the move to the Sharia house and the East Port flashback', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const location = (id, character) => {
    const position = at(id).positions.find(item => item.character === character)
    return position && [position.certainty, position.geometry]
  }
  const houseDescription = id => at(id).places.find(place => place.id === 'sharia-greyrat-house').description['en-US']

  assert.deepEqual(location('v10-01', 'rudeus'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v10-02', 'rudeus'), ['confirmed', 'sharia-greyrat-house'])
  assert.match(houseDescription('v10-02'), /kept buyers away/)
  assert.match(houseDescription('v10-03'), /workshop/)
  assert.deepEqual(location('v10-04', 'balda'), ['confirmed', 'sharia-greyrat-house'])
  assert.equal(location('v10-05', 'balda'), undefined)
  assert.deepEqual(location('v10-06', 'ellemoi'), ['confirmed', 'sharia-greyrat-house'])
  assert.deepEqual(location('v10-08', 'ellemoi'), ['estimated', 'sharia-surroundings'])
  assert.deepEqual(location('v10-09', 'zenith'), ['estimated', 'rapan-surroundings'])
  assert.equal(location('v10-09', 'paul'), undefined)
  assert.deepEqual(location('v10-10', 'nanahoshi'), ['confirmed', 'sharia-greyrat-house'])
  assert.deepEqual(location('v10-11', 'nanahoshi'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v10-12', 'norn'), ['confirmed', 'sharia-greyrat-house'])
  assert.deepEqual(location('v10-12', 'ruijerd'), ['confirmed', 'sharia-greyrat-house'])
  assert.deepEqual(location('v10-side', 'auber-corbett'), ['confirmed', 'holy-land-of-swords'])
  assert.equal(location('v10-side', 'norn'), undefined)
  assert.deepEqual(location('v10-extra', 'paul'), ['confirmed', 'east-port'])
  assert.deepEqual(location('v10-extra', 'ruijerd'), ['confirmed', 'east-port'])
  assert.deepEqual(location('v10-extra', 'aisha'), ['confirmed', 'east-port'])
  assert.ok(at('v10-extra').moment.order < at('v10-01').moment.order)
})

test('volume 11 separates the household, the caravan and the church flashback', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const location = (id, character) => {
    const position = at(id).positions.find(item => item.character === character)
    return position && [position.certainty, position.geometry]
  }

  assert.deepEqual(location('v11-01', 'norn'), ['confirmed', 'sharia-greyrat-house'])
  assert.deepEqual(location('v11-02', 'norn'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v11-02', 'marissa'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v11-interlude', 'ginger'), ['confirmed', 'ranoa-academy'])
  assert.equal(location('v11-03', 'badigadi'), undefined)
  assert.equal(location('v11-06', 'geese'), undefined)
  assert.deepEqual(location('v11-07', 'geese'), ['estimated', 'rapan-surroundings'])
  assert.deepEqual(location('v11-08', 'elinalise'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v11-09', 'elinalise'), ['confirmed', 'sharia-southwest-forest'])
  assert.deepEqual(location('v11-10', 'rudeus'), ['confirmed', 'bazar-southern-desert'])
  assert.deepEqual(location('v11-13', 'galban'), ['confirmed', 'bazar'])
  assert.deepEqual(location('v11-14', 'rudeus'), ['confirmed', 'rapan'])
  assert.deepEqual(location('v11-14', 'sylphiette'), ['estimated', 'sharia-surroundings'])
  assert.deepEqual(location('v11-14', 'zenith'), ['estimated', 'rapan-surroundings'])
  assert.equal(location('v11-14', 'tont'), undefined)
  assert.deepEqual(location('v11-extra', 'rudeus'), ['confirmed', 'bazar-rapan-road'])
  assert.deepEqual(location('v11-extra', 'norn'), ['confirmed', 'sharia'])
  assert.deepEqual(location('v11-extra', 'cliff'), ['confirmed', 'sharia'])
  assert.ok(at('v11-extra').moment.order < at('v11-14').moment.order)
})

test('volume 12 follows the labyrinth expeditions and the return to Sharia', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const position = (id, character) => at(id).positions.find(item => item.character === character)
  const location = (id, character) => {
    const item = position(id, character)
    return item && [item.certainty, item.geometry]
  }

  assert.deepEqual(location('v12-01', 'paul'), ['confirmed', 'rapan'])
  assert.deepEqual(location('v12-01', 'roxy'), ['estimated', 'rapan-surroundings'])
  assert.deepEqual(location('v12-03', 'lilia'), ['estimated', 'rapan-surroundings'])
  assert.deepEqual(location('v12-04', 'roxy'), ['confirmed', 'teleportation-labyrinth'])
  assert.deepEqual(location('v12-05', 'roxy'), ['confirmed', 'rapan'])
  assert.deepEqual(location('v12-07', 'zenith'), ['estimated', 'rapan-surroundings'])
  assert.deepEqual(location('v12-08', 'zenith'), ['confirmed', 'teleportation-labyrinth'])
  assert.deepEqual(location('v12-09', 'paul'), ['confirmed', 'teleportation-labyrinth'])
  assert.equal(location('v12-10', 'paul'), undefined)
  assert.equal(location('v12-10', 'labyrinth-hydra'), undefined)
  assert.deepEqual(location('v12-10', 'zenith'), ['confirmed', 'rapan'])
  assert.equal(position('v12-12', 'dillo').alias.name['pt-BR'], 'Tatu de carga')
  assert.deepEqual(location('v12-12', 'zenith'), ['confirmed', 'bazar-southern-desert'])
  assert.deepEqual(location('v12-14', 'zenith'), ['confirmed', 'sharia-greyrat-house'])
  assert.equal(position('v12-15', 'dillo').alias, undefined)
  assert.equal(location('v12-15', 'lucy'), undefined)
  assert.deepEqual(location('v12-16', 'rudeus'), ['confirmed', 'sharia-surroundings'])
  assert.deepEqual(location('v12-16', 'lucy'), ['estimated', 'sharia-surroundings'])
  assert.equal(at('v12-16').moment.date.year, 424)
})

test('volume 13 follows school and household routines through the graduation and Sword Sanctuary visit', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const location = (id, character) => {
    const position = at(id).positions.find(item => item.character === character)
    return position && [position.certainty, position.geometry]
  }

  assert.ok(at('v13-01').moment.order < at('v12-16').moment.order)
  assert.deepEqual(location('v13-01', 'roxy'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v13-02', 'samson'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v13-02', 'ren-neris'), ['confirmed', 'neris-region'])
  assert.equal(location('v13-03', 'beat'), undefined)
  assert.deepEqual(location('v13-04', 'beat'), ['confirmed', 'sharia-greyrat-house'])
  assert.deepEqual(location('v13-05', 'suzanne'), ['confirmed', 'sharia-greyrat-house'])
  assert.deepEqual(location('v13-06', 'roxy'), ['confirmed', 'sharia-surroundings'])
  assert.deepEqual(location('v13-07', 'elinalise'), ['confirmed', 'sharia-millis-church'])
  assert.deepEqual(location('v13-10', 'sara'), ['confirmed', 'sharia'])
  assert.equal(location('v13-11', 'sara'), undefined)
  assert.deepEqual(location('v13-11', 'linia'), ['confirmed', 'ranoa-academy'])
  assert.equal(location('v13-12', 'linia'), undefined)
  assert.equal(location('v13-12', 'pursena'), undefined)
  assert.deepEqual(location('v13-12', 'nanahoshi'), ['confirmed', 'sharia'])
  assert.deepEqual(location('v13-extra', 'isolde-cluel'), ['confirmed', 'holy-land-of-swords'])
  assert.deepEqual(location('v13-extra', 'eris'), ['confirmed', 'holy-land-of-swords'])
})

test('volume 14 follows the fortress visit and the expedition without revealing the study visitor early', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const position = (id, character) => at(id).positions.find(item => item.character === character)
  const location = (id, character) => {
    const item = position(id, character)
    return item && [item.certainty, item.geometry]
  }

  assert.equal(location('v13-extra', 'perugius'), undefined)
  assert.deepEqual(location('v14-01', 'roxy'), ['confirmed', 'fort-scott'])
  assert.deepEqual(location('v14-02', 'roxy'), ['estimated', 'sharia-surroundings'])
  assert.deepEqual(location('v14-02', 'perugius'), ['confirmed', 'chaos-breaker'])
  assert.deepEqual(location('v14-04', 'yuruzu'), ['confirmed', 'chaos-breaker'])
  assert.deepEqual(location('v14-05', 'rudeus'), ['confirmed', 'rikarisu-surroundings'])
  assert.deepEqual(location('v14-05', 'nanahoshi'), ['confirmed', 'chaos-breaker'])
  assert.equal(location('v14-05', 'nokopara'), undefined)
  assert.deepEqual(location('v14-06', 'nokopara'), ['confirmed', 'rikarisu'])
  assert.equal(position('v14-06', 'moore').alias.name['pt-BR'], 'Capitão de armadura negra')
  assert.deepEqual(location('v14-07', 'moore'), ['confirmed', 'old-kishirika-castle'])
  assert.deepEqual(location('v14-08', 'perugius'), ['confirmed', 'rikarisu-surroundings'])
  assert.deepEqual(location('v14-09', 'rudeus'), ['confirmed', 'chaos-breaker'])
  assert.equal(location('v14-09', 'atofe'), undefined)
  assert.equal(location('v14-09', 'rudeus-future'), undefined)
  assert.equal(position('v14-10', 'rudeus-future').alias.name['pt-BR'], 'Velho')
  assert.deepEqual(location('v14-11', 'rudeus-future'), ['confirmed', 'sharia-greyrat-house'])
  assert.equal(position('v14-11', 'rudeus-future').alias, undefined)
  assert.equal(location('v14-extra', 'rudeus-future'), undefined)
  assert.deepEqual(location('v14-extra', 'eris'), ['confirmed', 'holy-land-of-swords'])
  assert.deepEqual(location('v14-extra', 'ghislaine'), ['estimated', 'sword-sanctuary-surroundings'])
})

test('volume 15 follows the present-day diary readings, the move from the Sword Sanctuary, and the extra chapter', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const location = (id, character) => {
    const item = at(id).positions.find(position => position.character === character)
    return item && [item.certainty, item.geometry]
  }

  assert.ok(at('v14-11').moment.order < at('v15-01').moment.order)
  assert.deepEqual(location('v15-01', 'rudeus'), ['confirmed', 'sharia-greyrat-house'])
  assert.equal(location('v15-01', 'rudeus-future'), undefined)
  assert.deepEqual(location('v15-02', 'aisha'), ['confirmed', 'sharia-greyrat-house'])
  assert.deepEqual(location('v15-03', 'norn'), ['estimated', 'sharia-surroundings'])
  assert.deepEqual(location('v15-04', 'nanahoshi'), ['confirmed', 'chaos-breaker'])
  assert.deepEqual(location('v15-04', 'eris'), ['estimated', 'sword-sanctuary-surroundings'])
  assert.deepEqual(location('v15-05', 'eris'), ['confirmed', 'holy-land-of-swords'])
  assert.equal(location('v15-06', 'eris'), undefined)
  assert.deepEqual(location('v15-06', 'cliff'), ['confirmed', 'sharia-workshop-cabin'])
  assert.deepEqual(location('v15-07', 'ginger'), ['confirmed', 'sharia-surroundings'])
  assert.deepEqual(location('v15-08', 'orsted'), ['confirmed', 'sharia-northeast-forest'])
  assert.equal(location('v15-08', 'nanahoshi'), undefined)
  assert.deepEqual(location('v15-09', 'eris'), ['confirmed', 'sharia-northeast-forest'])
  assert.deepEqual(location('v15-10', 'ghislaine'), ['estimated', 'sharia-surroundings'])
  assert.deepEqual(location('v15-11', 'ghislaine'), ['confirmed', 'sharia-surroundings'])
  assert.deepEqual(location('v15-12', 'orsted'), ['confirmed', 'sharia-workshop-cabin'])
  assert.deepEqual(location('v15-13', 'eris'), ['confirmed', 'sharia-workshop-cabin'])
  assert.equal(location('v15-10', 'richard-moanarius'), undefined)
  assert.deepEqual(location('v15-extra', 'richard-moanarius'), ['confirmed', 'sharia-greyrat-house'])
  assert.ok(at('v15-09').moment.order < at('v15-extra').moment.order)
  assert.ok(at('v15-extra').moment.order < at('v15-11').moment.order)
})

test('volume 16 follows the guardian beast, the Library Labyrinth visit, and the departure from Sharia', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const position = (id, character) => at(id).positions.find(item => item.character === character)
  const location = (id, character) => {
    const item = position(id, character)
    return item && [item.certainty, item.geometry]
  }

  assert.ok(at('v15-13').moment.order < at('v16-01').moment.order)
  assert.deepEqual(location('v16-01', 'zanoba'), ['confirmed', 'sharia-workshop-cabin'])
  assert.equal(position('v16-01', 'sacred-beast'), undefined)
  assert.deepEqual(location('v16-02', 'sacred-beast'), ['confirmed', 'sharia-greyrat-house'])
  assert.equal(position('v16-02', 'sacred-beast').alias.name['pt-BR'], 'Léo')
  assert.deepEqual(location('v16-03', 'luke'), ['confirmed', 'sharia-greyrat-house'])
  assert.deepEqual(location('v16-04', 'sacred-beast'), ['estimated', 'sharia-surroundings'])
  assert.deepEqual(location('v16-05', 'nanahoshi'), ['confirmed', 'chaos-breaker'])
  assert.deepEqual(location('v16-06', 'ariel'), ['confirmed', 'sharia-surroundings'])
  assert.equal(position('v16-06', 'beethove-tovetha'), undefined)
  assert.deepEqual(location('v16-07', 'beethove-tovetha'), ['confirmed', 'demon-continent'])
  assert.deepEqual(location('v16-07', 'ariel'), ['confirmed', 'demon-continent'])
  assert.deepEqual(location('v16-08', 'ariel'), ['confirmed', 'chaos-breaker'])
  assert.deepEqual(location('v16-08', 'clearnight'), ['confirmed', 'chaos-breaker'])
  assert.deepEqual(location('v16-09', 'ellemoi'), ['confirmed', 'sharia-surroundings'])
  assert.deepEqual(location('v16-09', 'roxy'), ['estimated', 'sharia-surroundings'])
  assert.deepEqual(location('v16-extra', 'ghislaine'), ['confirmed', 'sharia'])
  assert.deepEqual(location('v16-extra', 'elinalise'), ['confirmed', 'sharia'])
  assert.ok(at('v16-extra').moment.order < at('v16-09').moment.order)
})

test('volume 17 follows the Asura expedition and keeps the unnamed tavern unmapped', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const position = (id, character) => at(id).positions.find(item => item.character === character)
  const location = (id, character) => {
    const item = position(id, character)
    return item && [item.certainty, item.geometry]
  }

  assert.ok(at('v16-09').moment.order < at('v17-01').moment.order)
  assert.deepEqual(location('v17-01', 'rudeus'), ['confirmed', 'upper-jaw-northwest'])
  assert.deepEqual(location('v17-02', 'wi-taa'), ['confirmed', 'asura-wyrm-whiskers'])
  assert.equal(position('v17-03', 'tristina-purplehorse'), undefined)
  assert.deepEqual(location('v17-04', 'orsted'), ['confirmed', 'asura-wyrm-whiskers'])
  assert.equal(position('v17-05', 'tristina-purplehorse').alias.name['pt-BR'], 'Triss')
  assert.deepEqual(location('v17-06', 'ariel'), ['confirmed', 'rikket'])
  assert.deepEqual(location('v17-06', 'roxy'), ['estimated', 'sharia-surroundings'])
  assert.deepEqual(location('v17-07', 'isolde-cluel'), ['confirmed', 'ars'])
  assert.deepEqual(location('v17-08', 'nuckelgard'), ['confirmed', 'ars'])
  assert.equal(position('v17-09', 'wi-taa'), undefined)
  assert.equal(position('v17-09', 'tristina-purplehorse').alias, undefined)
  assert.deepEqual(location('v17-09', 'perugius'), ['confirmed', 'ars-silver-palace'])
  assert.deepEqual(location('v17-10', 'orsted'), ['confirmed', 'ars-silver-palace'])
  assert.equal(position('v17-11', 'darius'), undefined)
  assert.deepEqual(location('v17-12', 'orsted'), ['confirmed', 'ars'])
  assert.deepEqual(location('v17-13', 'ghislaine'), ['confirmed', 'ars'])
  assert.deepEqual(location('v17-14', 'ghislaine'), ['estimated', 'ars-surroundings'])
  assert.deepEqual(location('v17-14', 'sacred-beast'), ['confirmed', 'sharia-greyrat-house'])
  assert.equal(at('v17-extra').moment.date.kind, 'unknown')
  assert.deepEqual(at('v17-extra').positions, [])
})

test('volume 18 distinguishes the births, the visits to Doldia, and the return to Sharia', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const at = id => resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
  const position = (id, character) => at(id).positions.find(item => item.character === character)
  const location = (id, character) => {
    const item = position(id, character)
    return item && [item.certainty, item.geometry]
  }

  assert.equal(position('v17-14', 'lara'), undefined)
  assert.equal(at('v18-prologue').moment.date.year, 426)
  assert.deepEqual(location('v18-prologue', 'lara'), ['confirmed', 'sharia-greyrat-house'])
  assert.deepEqual(location('v18-01', 'pham-haindora'), ['confirmed', 'western-king-dragon-woodlands'])
  assert.deepEqual(location('v18-02', 'linia'), ['confirmed', 'sharia-greyrat-house'])
  assert.deepEqual(location('v18-03', 'grannel-zafin-asura'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v18-04', 'orsted'), ['confirmed', 'sharia-workshop-cabin'])
  assert.deepEqual(location('v18-07', 'aisha'), ['confirmed', 'sharia-ruquag-office'])
  assert.equal(position('v18-07', 'pursena'), undefined)
  assert.deepEqual(location('v18-08', 'sacred-beast'), ['confirmed', 'dedoldia'])
  assert.equal(position('v18-08', 'gustav'), undefined)
  assert.deepEqual(location('v18-09', 'pursena'), ['confirmed', 'dedoldia'])
  assert.deepEqual(location('v18-10', 'pursena'), ['estimated', 'sharia-surroundings'])
  assert.deepEqual(location('v18-10', 'belfried'), ['confirmed', 'sharia-belfried-workshop'])
  assert.deepEqual(location('v18-11', 'juliette'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v18-12', 'zanoba'), ['confirmed', 'ranoa-academy'])
  assert.deepEqual(location('v18-12', 'clive'), ['confirmed', 'ranoa-academy'])
  assert.equal(at('v18-12').moment.date.year, 427)
})

test('volume 19 resolves positions across adjacent chapters', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const location = (id, character) => {
    const reading = resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
    const position = reading.positions.find(item => item.character === character)
    return position && [position.certainty, position.geometry]
  }

  assert.deepEqual(location('v19-07', 'bista-captive'), ['confirmed','fort-karon'])
  assert.deepEqual(location('v19-07', 'ginger'), ['estimated','shirone-region'])
  assert.deepEqual(location('v19-08', 'ginger'), ['confirmed','fort-karon'])
  assert.deepEqual(location('v19-10', 'pax'), ['confirmed','ratakia'])
  assert.equal(location('v19-11', 'pax'), undefined)
  assert.equal(location('v19-12', 'ars-greyrat'), undefined)
  assert.deepEqual(location('v19-13', 'ars-greyrat'), ['confirmed','sharia-greyrat-house'])
  assert.deepEqual(location('v19-extra', 'pax'), ['confirmed','king-dragon-realm-region'])
})

test('volume 20 resolves positions across adjacent chapters', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const location = (id, character) => {
    const reading = resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
    const position = reading.positions.find(item => item.character === character)
    return position && [position.certainty, position.geometry]
  }

  assert.deepEqual(location('v20-04', 'cliff'), ['confirmed','ranoa-academy'])
  assert.deepEqual(location('v20-interlude-1', 'nina-farion'), ['confirmed','ars'])
  assert.deepEqual(location('v20-interlude-2', 'aisha'), ['confirmed','sharia-greyrat-house'])
  assert.deepEqual(location('v20-05', 'rudeus'), ['confirmed','ranoa-academy'])
  assert.deepEqual(location('v20-06', 'aisha'), ['confirmed','millishion'])
  assert.deepEqual(location('v20-07', 'harry'), ['estimated','millishion-surroundings'])
  assert.deepEqual(location('v20-08', 'claire-latria'), ['confirmed','millishion'])
  assert.deepEqual(location('v20-09', 'blessed-child'), ['confirmed','millishion'])
  assert.deepEqual(location('v20-10', 'harry'), ['confirmed','millishion'])
  assert.deepEqual(location('v20-10', 'sylphiette'), ['estimated','sharia-surroundings'])
})

test('volume 21 resolves positions across adjacent chapters', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const location = (id, character) => {
    const reading = resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
    const position = reading.positions.find(item => item.character === character)
    return position && [position.certainty, position.geometry]
  }

  assert.deepEqual(location('v21-01', 'zenith'), ['estimated','millishion-surroundings'])
  assert.deepEqual(location('v21-03', 'dusklight-morchite'), ['confirmed','millishion'])
  assert.deepEqual(location('v21-04', 'zenith'), ['confirmed','millishion'])
  assert.deepEqual(location('v21-05', 'leblanc-mcfarlane'), ['confirmed','millishion'])
  assert.deepEqual(location('v21-07', 'geese'), ['confirmed','millishion'])
  assert.equal(location('v21-08', 'geese'), undefined)
  assert.equal(location('v21-08', 'therese'), undefined)
  assert.deepEqual(location('v21-extra-1', 'therese'), ['confirmed','millishion'])
  assert.deepEqual(location('v21-extra-3', 'geese'), ['confirmed','northern-central-continent'])
})

test('volume 22 resolves positions across adjacent chapters', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const location = (id, character) => {
    const reading = resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
    const position = reading.positions.find(item => item.character === character)
    return position && [position.certainty, position.geometry]
  }

  assert.deepEqual(location('v22-02', 'pax-ii'), ['confirmed','wyvern'])
  assert.deepEqual(location('v22-04', 'dohga'), ['confirmed','ars-silver-palace'])
  assert.deepEqual(location('v22-06', 'roxy'), ['confirmed','fort-necross'])
  assert.deepEqual(location('v22-07', 'calina'), ['confirmed','fort-necross'])
  assert.deepEqual(location('v22-08', 'rudeus'), ['confirmed','fort-necross'])
  assert.deepEqual(location('v22-09', 'arcantos'), ['confirmed','fort-necross'])
  assert.deepEqual(location('v22-interlude-2', 'lara'), ['confirmed','migurd'])
  assert.equal(location('v22-10', 'sieghart'), undefined)
  assert.deepEqual(location('v22-11', 'sieghart'), ['confirmed','sharia-greyrat-house'])
  assert.deepEqual(location('v22-extra', 'geese'), ['confirmed','begaritt-continent'])
})

test('volume 23 resolves positions across adjacent chapters', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const location = (id, character) => {
    const reading = resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
    const position = reading.positions.find(item => item.character === character)
    return position && [position.certainty, position.geometry]
  }

  assert.deepEqual(location('v23-02', 'sieghart'), ['confirmed','divine-continent'])
  assert.deepEqual(location('v23-03', 'sieghart'), ['confirmed','aluce'])
  assert.deepEqual(location('v23-04', 'sieghart'), ['confirmed','mount-aluce'])
  assert.deepEqual(location('v23-05', 'nanahoshi'), ['confirmed','chaos-breaker'])
  assert.deepEqual(location('v23-06', 'nanahoshi'), ['confirmed','chaos-breaker'])
  assert.equal(location('v23-07', 'gal-farion'), undefined)
  assert.deepEqual(location('v23-07', 'jino-britts'), ['estimated','sword-sanctuary-surroundings'])
  assert.deepEqual(location('v23-08', 'sara'), ['confirmed','strife-zone-region'])
  assert.deepEqual(location('v23-09', 'soldat'), ['confirmed','strife-zone-region'])
  assert.deepEqual(location('v23-10', 'geese'), ['confirmed','biheiril-region'])
  assert.deepEqual(location('v23-extra', 'badigadi'), ['confirmed','biegoya'])
})

test('volume 24 resolves positions across adjacent chapters', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const location = (id, character) => {
    const reading = resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
    const position = reading.positions.find(item => item.character === character)
    return position && [position.certainty, position.geometry]
  }

  assert.deepEqual(location('v24-02', 'dohga'), ['confirmed','irel'])
  assert.deepEqual(location('v24-03', 'dohga'), ['confirmed','earthwyrm-ravine'])
  assert.deepEqual(location('v24-04', 'ruijerd'), ['confirmed','superd-village'])
  assert.deepEqual(location('v24-05', 'vita'), ['confirmed','superd-village'])
  assert.equal(location('v24-06', 'vita'), undefined)
  assert.deepEqual(location('v24-06', 'cliff'), ['confirmed','superd-village'])
  assert.deepEqual(location('v24-interlude-1', 'cliff'), ['confirmed','sharia-greyrat-house'])
  assert.deepEqual(location('v24-interlude-2', 'vita'), ['confirmed','divine-continent'])
  assert.deepEqual(location('v24-08', 'gal-farion'), ['confirmed', 'biheiril'])
  const audience = resolve(atlas.chapters.findIndex(chapter => chapter.id === 'v24-08'))
  assert.equal(audience.positions.find(item => item.character === 'gal-farion').alias.name['en-US'], 'Galixon')
  assert.deepEqual(location('v24-09', 'gal-farion'), ['confirmed','earthwyrm-ravine'])
  assert.deepEqual(location('v24-10', 'fariastia'), ['confirmed','sharia-workshop-cabin'])
  assert.deepEqual(location('v24-10', 'roxy'), ['confirmed','heirul'])
})

test('volume 25 resolves positions across adjacent chapters', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const location = (id, character) => {
    const reading = resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
    const position = reading.positions.find(item => item.character === character)
    return position && [position.certainty, position.geometry]
  }

  assert.equal(location('v25-01', 'dohga'), undefined)
  assert.deepEqual(location('v25-02', 'dohga'), ['confirmed','earthwyrm-ravine'])
  assert.deepEqual(location('v25-03', 'ogre-god-marta'), ['confirmed','earthwyrm-ravine'])
  assert.deepEqual(location('v25-04', 'gal-farion'), ['confirmed','biheiril-forest-no-return'])
  assert.equal(location('v25-05', 'gal-farion'), undefined)
  assert.deepEqual(location('v25-05', 'alexander-rybak'), ['confirmed','biheiril-forest-no-return'])
  assert.deepEqual(location('v25-06', 'atofe'), ['confirmed','biheiril-forest-no-return'])
  assert.deepEqual(location('v25-07', 'alexander-rybak'), ['confirmed','earthwyrm-ravine'])
  assert.equal(location('v25-08', 'alexander-rybak'), undefined)
  assert.deepEqual(location('v25-09', 'badigadi'), ['confirmed','heirul'])
  assert.deepEqual(location('v25-interlude-1', 'badigadi'), ['confirmed','ringus-sea'])
  assert.deepEqual(location('v25-interlude-2', 'alexander-rybak'), ['confirmed','earthwyrm-ravine'])
})

test('volume 26 resolves positions across adjacent chapters', () => {
  const atlas = loadAtlas()
  const resolve = createReadingIndex(atlas)
  const location = (id, character) => {
    const reading = resolve(atlas.chapters.findIndex(chapter => chapter.id === id))
    const position = reading.positions.find(item => item.character === character)
    return position && [position.certainty, position.geometry]
  }

  assert.deepEqual(location('v26-01', 'ogre-god-marta'), ['confirmed','heirul'])
  assert.equal(location('v26-02', 'ogre-god-marta'), undefined)
  assert.deepEqual(location('v26-02', 'roxy'), ['confirmed','superd-village'])
  assert.deepEqual(location('v26-03', 'geese'), ['confirmed','biheiril-forest-no-return'])
  assert.deepEqual(location('v26-03', 'alexander-rybak'), ['confirmed','biheiril-forest-no-return'])
  assert.equal(location('v26-04', 'geese'), undefined)
  assert.deepEqual(location('v26-04', 'badigadi'), ['confirmed','earthwyrm-ravine'])
  assert.deepEqual(location('v26-04', 'norn'), ['confirmed','superd-new-settlement'])
  assert.deepEqual(location('v26-story-1', 'feris-greyrat'), ['confirmed','sharia-greyrat-house'])
  assert.equal(location('v26-story-1', 'eris'), undefined)
  assert.deepEqual(location('v26-story-2', 'rudeus'), ['confirmed','sharia'])
  assert.equal(location('v26-story-3', 'rudeus'), undefined)
  assert.deepEqual(location('v26-appendix', 'clule-elrond'), ['estimated','ars-surroundings'])
  assert.equal(location('v26-afterword', 'rudeus'), undefined)
  assert.equal(location('v26-epilogue', 'rudeus'), undefined)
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
