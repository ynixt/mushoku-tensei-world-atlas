import { localize, message } from './i18n'
import type { PositionGroup } from './positions'
import type { Language } from './types'

type Props = {
  language: Language
  groups: PositionGroup[]
  selectedId?: string
  onInspect: (target: PositionGroup, opener: HTMLElement) => void
}

export function PositionPanel({ language, groups, selectedId, onInspect }: Props) {
  const t = (key: Parameters<typeof message>[1]) => message(language, key)
  return (
    <details className="positions-panel" open>
      <summary>{t('characters')}</summary>
      <div className="positions-content" aria-label={t('positions')}>
        {groups.length > 0 ? (
          <ul className="position-list">
            {groups.map(group => <li key={group.id}>
              <button type="button" aria-expanded={selectedId === group.id}
                aria-controls={selectedId === group.id ? 'map-card' : undefined}
                onClick={event => onInspect(group, event.currentTarget)}>
                <span className={`position-status position-status--${group.certainty}`}>
                  {t(group.certainty)} · {t(group.polygon ? 'region' : 'location')}
                </span>
                <strong>{localize(language, group.label)}</strong>
              </button>
              <ul className="position-characters" aria-label={t('characters')}>
                {group.characters.map(character => (
                  <li key={character.id}>
                    <button type="button" aria-expanded={selectedId === group.id}
                      aria-controls={selectedId === group.id ? 'map-card' : undefined}
                      onClick={event => onInspect(group, event.currentTarget)}>
                      {localize(language, character.name)}
                    </button>
                  </li>
                ))}
              </ul>
            </li>)}
          </ul>
        ) : <p className="positions-empty">{t('noPositions')}</p>}
        <ul className="map-legend" aria-label={t('mapKey')}>
          <li><span className="legend-place" />{t('location')}</li>
          <li><span className="legend-confirmed" />{t('confirmed')}</li>
          <li><span className="legend-estimated" />{t('estimated')}</li>
        </ul>
      </div>
    </details>
  )
}
