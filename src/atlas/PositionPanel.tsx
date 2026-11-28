import { useState } from 'react'
import { localize, message } from './i18n'
import type { PositionGroup } from './positions'
import type { Language } from './types'

type Props = {
  language: Language
  groups: PositionGroup[]
  selectedId?: string
  onInspect: (target: PositionGroup, opener: HTMLElement) => void
}

function normalizeSearch(value: string, language: Language) {
  return value.toLocaleLowerCase(language).normalize('NFD').replace(/\p{M}/gu, '')
}

export function PositionPanel({ language, groups, selectedId, onInspect }: Props) {
  // Match the mobile breakpoint in styles.css.
  const [open, setOpen] = useState(() => !window.matchMedia('(max-width: 640px)').matches)
  const [search, setSearch] = useState('')
  const t = (key: Parameters<typeof message>[1]) => message(language, key)
  const query = normalizeSearch(search.trim(), language)
  const matchingGroups = query ? groups.flatMap(group => {
    const characters = group.characters.filter(character =>
      normalizeSearch(localize(language, character.name), language).includes(query),
    )
    return characters.length ? [{ group, characters }] : []
  }) : groups.map(group => ({ group, characters: group.characters }))

  return (
    <details className="positions-panel" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>{t('characters')}</summary>
      <div className="positions-content" aria-label={t('positions')}>
        <input
          className="character-search"
          type="search"
          aria-label={t('searchCharacters')}
          placeholder={t('searchCharacters')}
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
        {matchingGroups.length > 0 ? (
          <ul className="position-list">
            {matchingGroups.map(({ group, characters }) => <li key={group.id}>
              <button type="button" aria-expanded={selectedId === group.id}
                aria-controls={selectedId === group.id ? 'map-card' : undefined}
                onClick={event => onInspect(group, event.currentTarget)}>
                <span className={`position-status position-status--${group.certainty}`}>
                  {t(group.certainty)} · {t(group.polygon ? 'region' : 'location')}
                </span>
                <strong>{localize(language, group.label)}</strong>
              </button>
              <ul className="position-characters" aria-label={t('characters')}>
                {characters.map(character => (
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
        ) : <p className="positions-empty" role="status">{t(groups.length ? 'noMatchingCharacters' : 'noPositions')}</p>}
        <ul className="map-legend" aria-label={t('mapKey')}>
          <li><span className="legend-place" />{t('location')}</li>
          <li><span className="legend-confirmed" />{t('confirmed')}</li>
          <li><span className="legend-estimated" />{t('estimated')}</li>
        </ul>
      </div>
    </details>
  )
}
