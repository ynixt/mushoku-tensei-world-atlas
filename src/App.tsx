import { useEffect, useState } from 'react'
import atlas from 'virtual:atlas-data'
import { getLanguage, message, saveLanguage, updateDocumentLanguage } from './atlas/i18n'
import { MapViewport } from './atlas/MapViewport'
import { groupPositions } from './atlas/positions'
import { createReadingIndex } from './atlas/reading'
import { Timeline } from './atlas/Timeline'
import type { Language } from './atlas/types'

const resolveReading = createReadingIndex(atlas)

export function App() {
  const [language, setLanguage] = useState(getLanguage)
  const [chapterIndex, setChapterIndex] = useState(0)
  const { moment, places, positions } = resolveReading(chapterIndex)
  const t = (key: Parameters<typeof message>[1]) => message(language, key)

  useEffect(() => updateDocumentLanguage(language), [language])

  function selectLanguage(language: Language) {
    setLanguage(language)
    saveLanguage(language)
  }

  return (
    <main className="atlas-shell">
      <header className="masthead">
        <div className="identity">
          <span className="identity-mark" aria-hidden="true">✧</span>
          <div><p>Mushoku Tensei</p><h1>{t('atlas')}</h1></div>
        </div>
        <div className="masthead-actions">
          <div className="field language-field">
            <label className="sr-only" htmlFor="atlas-language">{t('language')}</label>
            <select id="atlas-language" value={language} onChange={event => selectLanguage(event.target.value as Language)}>
              <option value="en-US">English</option>
              <option value="pt-BR">Português</option>
            </select>
          </div>
          <a
            className="github-star"
            href="https://github.com/ynixt/mushoku-tensei-world-atlas"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('starOnGitHub')}
            title={t('starOnGitHub')}
          >
            <span aria-hidden="true">☆</span> GitHub
          </a>
        </div>
      </header>
      <MapViewport language={language} places={places} groups={groupPositions(atlas, positions)} territories={atlas.territories}>
        <Timeline language={language} chapters={atlas.chapters} index={chapterIndex} date={moment.date} onChange={setChapterIndex} />
      </MapViewport>
    </main>
  )
}
