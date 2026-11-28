import { localize, message } from './i18n'
import type { Character, Language } from './types'

export function CharacterLinks({ characters, language }: { characters: Character[]; language: Language }) {
  return (
    <ul className="character-links" aria-label={message(language, 'characters')}>
      {characters.map(character => (
        <li key={character.id}>
          <a href={character.wiki} target="_blank" rel="noopener noreferrer">
            {localize(language, character.name)} <span aria-hidden="true">↗</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
