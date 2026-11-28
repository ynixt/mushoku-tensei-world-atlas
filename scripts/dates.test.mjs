import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatDate } from '../src/atlas/dates.ts'

test('the Armored Dragon Calendar displays the available date precision in both languages', () => {
  const cases = [
    [{ kind: 'month', year: 417, month: 4 }, 'Month 4, K417', 'Mês 4 de K417'],
    [{ kind: 'year', year: 417 }, 'K417', 'K417'],
    [{ kind: 'range', from: { year: 412 }, to: { year: 413 } }, 'K412 – K413', 'K412 – K413'],
    [{ kind: 'range', from: { year: 417, month: 2 }, to: { year: 417, month: 4 } }, 'Month 2, K417 – Month 4, K417', 'Mês 2 de K417 – Mês 4 de K417'],
    [{ kind: 'unknown' }, 'Date unknown', 'Data desconhecida'],
  ]
  for (const [date, english, portuguese] of cases) {
    assert.equal(formatDate(date, 'en-US'), english)
    assert.equal(formatDate(date, 'pt-BR'), portuguese)
  }
})
