import { localize, message } from './i18n'
import type { Language, Place, Territory } from './types'

type Props = {
  territory: Territory
  territories: Territory[]
  places: Place[]
  language: Language
  onTerritory: (id: string) => void
  onPlace: (id: string) => void
}

export function TerritoryDetails({ territory, territories, places, language, onTerritory, onPlace }: Props) {
  const t = (key: Parameters<typeof message>[1]) => message(language, key)
  const parent = territories.find(item => item.id === territory.parent)
  const vassals = territories.filter(item => item.parent === territory.id)
  const locations = places.filter(place => territory.places.includes(place.id))
  const classification = territory.kind === 'region' ? 'geographicRegion' : 'directTerritory'

  return (
    <>
      <div className="territory-classification">
        {parent ? <>{t('vassalOf')} <button type="button" onClick={() => onTerritory(parent.id)}>{localize(language, parent.name)}</button></> : t(classification)}
      </div>
      <p>{localize(language, territory.description)}</p>
      {locations.length > 0 && <>
        <h3>{t('mappedPlaces')}</h3>
        <ul className="territory-links">
          {locations.map(place => <li key={place.id}><button type="button" onClick={() => onPlace(place.id)}>{localize(language, place.name)}</button></li>)}
        </ul>
      </>}
      {vassals.length > 0 && <>
        <h3>{t('vassalKingdoms')}</h3>
        <ul className="territory-links">
          {vassals.map(item => <li key={item.id}><button type="button" onClick={() => onTerritory(item.id)}>{localize(language, item.name)}</button></li>)}
        </ul>
      </>}
      <a href={territory.source.url} title={territory.source.locator} target="_blank" rel="noopener noreferrer">{t('source')} <span aria-hidden="true">↗</span></a>
    </>
  )
}
