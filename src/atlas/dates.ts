import { message } from './i18n.ts'
import type { Language, NarrativeDate } from './types'

type DatePoint = { year: number; month?: number }

function formatPoint({ year, month }: DatePoint, language: Language) {
  const number = new Intl.NumberFormat(language, { useGrouping: false })
  const storyYear = `K${number.format(year)}`
  if (month === undefined) return storyYear
  const prefix = `${message(language, 'month')} ${number.format(month)}`
  return language === 'pt-BR' ? `${prefix} de ${storyYear}` : `${prefix}, ${storyYear}`
}

export function formatDate(date: NarrativeDate, language: Language) {
  switch (date.kind) {
    case 'unknown': return message(language, 'unknownDate')
    case 'range': return `${formatPoint(date.from, language)} – ${formatPoint(date.to, language)}`
    default: return formatPoint(date, language)
  }
}
