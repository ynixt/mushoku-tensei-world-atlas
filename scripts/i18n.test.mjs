import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getLanguage, saveLanguage } from '../src/atlas/i18n.ts'

test('uses saved choices, then supported browser languages in preference order', t => {
  const browser = { languages: ['fr-FR', 'pt-PT', 'en-GB'], language: 'fr-FR' }
  t.mock.getter(globalThis, 'navigator', () => browser)

  const storage = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
  })
  t.after(() => delete globalThis.localStorage)

  assert.equal(getLanguage(), 'pt-BR')
  browser.languages = ['en-GB', 'pt-BR']
  assert.equal(getLanguage(), 'en-US')
  browser.languages = ['fr-FR']
  assert.equal(getLanguage(), 'en-US')
  browser.languages = []
  browser.language = 'pt'
  assert.equal(getLanguage(), 'pt-BR')

  saveLanguage('en-US')
  assert.equal(getLanguage(), 'en-US')
  saveLanguage('pt-BR')
  browser.languages = ['en-GB']
  assert.equal(getLanguage(), 'pt-BR')

  delete globalThis.localStorage
  browser.languages = ['pt-BR']
  assert.equal(getLanguage(), 'pt-BR')
})
