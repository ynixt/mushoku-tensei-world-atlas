import type { Language, Localized } from './types'

const english = {
  atlas: 'World Atlas',
  language: 'Language',
  starOnGitHub: 'Star the project on GitHub',
  map: 'World map',
  timeline: 'Chapter timeline',
  volume: 'Volume',
  chapter: 'Chapter',
  previous: 'Previous chapter',
  next: 'Next chapter',
  date: 'Story date',
  unknownDate: 'Date unknown',
  month: 'Month',
  positions: 'Character positions',
  characters: 'Characters',
  searchCharacters: 'Search by character name',
  noMatchingCharacters: 'No characters match your search.',
  places: 'Places',
  borders: 'Borders',
  territories: 'Territories',
  approximateBorders: 'Approximate borders',
  directTerritory: 'Direct territory',
  mappedPlaces: 'Mapped places',
  vassalKingdoms: 'Mapped vassal kingdoms',
  vassalOf: 'Vassal of',
  geographicRegion: 'Geographic region',
  source: 'Source',
  mapKey: 'Map key',
  noPositions: 'No character positions are known at this point in the story.',
  confirmed: 'Confirmed',
  estimated: 'Estimated',
  location: 'Location',
  region: 'Region',
  openWiki: 'Read on the wiki',
  close: 'Close',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  reset: 'Reset view',
  fillWindow: 'Fill window',
  holyMillis: 'Holy Country of Millis',
  kingDragonRealm: 'King Dragon Realm',
  hobbitTerritory: 'Hobbit territory',
  dwarfTerritory: 'Dwarf territory',
  elfTerritory: 'Elf territory',
  pan: 'Use the arrow keys to pan and + or − to zoom.',
  road: 'Roads and trails',
  crossing: 'Sea crossings',
  central: 'Central Continent',
  demon: 'Demon Continent',
  millis: 'Millis Continent',
  begaritt: 'Begaritt Continent',
  divine: 'Divine Continent',
  asura: 'Asura Kingdom',
  fittoa: 'Fittoa Region',
  biegoya: 'Biegoya Region',
  ringus: 'Ringus Sea',
  strife: 'Strife Zone',
  swordHighway: 'Holy Sword Highway',
  redDragon: 'Red Dragon Mountains',
  dragonKing: 'Dragon King Mountains',
  blueDragon: 'Blue Dragon Mountains',
  calendar: 'Armored Dragon Calendar',
} as const

type Message = keyof typeof english

const portuguese: Partial<Record<Message, string>> = {
  atlas: 'Atlas do mundo',
  language: 'Idioma',
  starOnGitHub: 'Dar uma estrela ao projeto no GitHub',
  map: 'Mapa-múndi',
  timeline: 'Linha do tempo por capítulo',
  volume: 'Volume',
  chapter: 'Capítulo',
  previous: 'Capítulo anterior',
  next: 'Próximo capítulo',
  date: 'Data narrativa',
  unknownDate: 'Data desconhecida',
  month: 'Mês',
  positions: 'Posições dos personagens',
  characters: 'Personagens',
  searchCharacters: 'Buscar por nome do personagem',
  noMatchingCharacters: 'Nenhum personagem corresponde à busca.',
  places: 'Localidades',
  borders: 'Fronteiras',
  territories: 'Territórios',
  approximateBorders: 'Fronteiras aproximadas',
  directTerritory: 'Território direto',
  mappedPlaces: 'Localidades no mapa',
  vassalKingdoms: 'Reinos vassalos no mapa',
  vassalOf: 'Vassalo de',
  geographicRegion: 'Região geográfica',
  source: 'Fonte',
  mapKey: 'Legenda do mapa',
  noPositions: 'As posições dos personagens ainda são desconhecidas neste ponto da história.',
  confirmed: 'Confirmada',
  estimated: 'Estimada',
  location: 'Localidade',
  region: 'Região',
  openWiki: 'Ler na wiki',
  close: 'Fechar',
  zoomIn: 'Ampliar',
  zoomOut: 'Reduzir',
  reset: 'Restaurar vista',
  fillWindow: 'Preencher janela',
  holyMillis: 'País Sagrado de Millis',
  kingDragonRealm: 'Reino do Rei Dragão',
  hobbitTerritory: 'Território dos hobbits',
  dwarfTerritory: 'Território dos anões',
  elfTerritory: 'Território dos elfos',
  pan: 'Use as setas para deslocar o mapa e + ou − para ajustar o zoom.',
  road: 'Estradas e trilhas',
  crossing: 'Travessias marítimas',
  central: 'Continente Central',
  demon: 'Continente Demoníaco',
  millis: 'Continente de Millis',
  begaritt: 'Continente de Begaritt',
  divine: 'Continente Divino',
  asura: 'Reino de Asura',
  fittoa: 'Região de Fittoa',
  biegoya: 'Região de Biegoya',
  ringus: 'Mar de Ringus',
  strife: 'Zona de Conflito',
  swordHighway: 'Estrada da Espada Sagrada',
  redDragon: 'Montanhas do Dragão Vermelho',
  dragonKing: 'Montanhas do Rei Dragão',
  blueDragon: 'Montanhas do Dragão Azul',
  calendar: 'Calendário do Dragão Blindado',
}

const storageKey = 'world-atlas.language'

export function getLanguage(): Language {
  try {
    const savedLanguage = localStorage.getItem(storageKey)
    if (savedLanguage === 'en-US' || savedLanguage === 'pt-BR') return savedLanguage
  } catch {
    // The atlas also runs when storage is unavailable.
  }

  const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const language of browserLanguages) {
    const baseLanguage = language.toLowerCase().split('-')[0]
    if (baseLanguage === 'pt') return 'pt-BR'
    if (baseLanguage === 'en') return 'en-US'
  }
  return 'en-US'
}

export function updateDocumentLanguage(language: Language) {
  document.documentElement.lang = language
  document.title = `Mushoku Tensei · ${message(language, 'atlas')}`
}

export function saveLanguage(language: Language) {
  try {
    localStorage.setItem(storageKey, language)
  } catch {
    // The in-memory preference still applies for this visit.
  }
}

export function message(language: Language, key: Message) {
  return (language === 'pt-BR' ? portuguese[key] : undefined) ?? english[key]
}

export function localize(language: Language, value: Localized) {
  return value[language] ?? value['en-US']
}
