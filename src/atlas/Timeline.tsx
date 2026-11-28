import { formatDate } from './dates'
import { localize, message } from './i18n'
import type { Chapter, Language, NarrativeDate } from './types'

type TimelineProps = {
  language: Language
  chapters: Chapter[]
  index: number
  date: NarrativeDate
  onChange: (index: number) => void
}

export function Timeline({ language, chapters, index, date, onChange }: TimelineProps) {
  const t = (key: Parameters<typeof message>[1]) => message(language, key)
  const volumeStarts = new Map<number, number>()
  chapters.forEach((chapter, index) => {
    if (!volumeStarts.has(chapter.volume)) volumeStarts.set(chapter.volume, index)
  })
  const chapter = chapters[index]
  const title = localize(language, chapter.title)
  const last = chapters.length - 1

  return (
    <section className="timeline" aria-label={t('timeline')}>
      <div className="timeline-details">
        <div className="field">
          <label className="sr-only" htmlFor="atlas-volume">{t('volume')}</label>
          <select id="atlas-volume" value={chapter.volume} onChange={event => onChange(volumeStarts.get(Number(event.target.value))!)}>
            {[...volumeStarts.keys()].map(volume => <option key={volume} value={volume}>{t('volume')} {volume}</option>)}
          </select>
        </div>
        <div className="timeline-reading" aria-live="polite" aria-atomic="true">
          <h2>{title}</h2>
          <p><span>{t('date')}</span> <strong title={t('calendar')}>{formatDate(date, language)}</strong></p>
        </div>
      </div>
      <div className="timeline-navigation">
        <button className="chapter-button" type="button" aria-label={t('previous')} title={t('previous')} disabled={index === 0} onClick={() => onChange(index - 1)}>←</button>
        <div className="timeline-track">
          <label className="sr-only" htmlFor="atlas-chapter">{t('chapter')}</label>
          <input id="atlas-chapter" type="range" min={0} max={last} step={1} value={index}
            aria-valuetext={`${t('volume')} ${chapter.volume} · ${title}`}
            onChange={event => onChange(Number(event.target.value))}
          />
          <div className="volume-marks" aria-hidden="true">
            {[...volumeStarts].map(([volume, first]) => (
              <span key={volume} style={{ left: `${last ? first / last * 100 : 0}%` }}>Vol. {volume}</span>
            ))}
          </div>
        </div>
        <button className="chapter-button" type="button" aria-label={t('next')} title={t('next')} disabled={index === last} onClick={() => onChange(index + 1)}>→</button>
      </div>
    </section>
  )
}
