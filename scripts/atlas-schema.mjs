import { z } from 'zod'

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const text = z.string().trim().min(1)
const localized = z.strictObject({ 'en-US': text, 'pt-BR': text.optional() })
const source = z.strictObject({ url: z.url({ protocol: /^https$/ }), locator: text })
const wiki = z.url({ protocol: /^https$/, hostname: /^mushokutensei\.fandom\.com$/ })
const alias = z.strictObject({ name: localized, wiki }).optional()
const year = z.number().int().positive().max(9999)
const month = z.number().int().min(1).max(12)
const datePoint = z.strictObject({ year, month: month.optional() })
const date = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('unknown') }),
  z.strictObject({ kind: z.literal('year'), year }),
  z.strictObject({ kind: z.literal('month'), year, month }),
  z.strictObject({ kind: z.literal('range'), from: datePoint, to: datePoint }),
])
const coordinate = z.number().min(0).max(1)
const point = z.tuple([coordinate, coordinate])
const evidence = {
  from: id,
  through: id.optional(),
  revealed: id,
  source,
}

export const geographySchema = z.strictObject({
  places: z.array(z.strictObject({
    id, name: localized, description: localized, point,
    kind: z.enum(['city', 'port', 'landmark', 'region']).optional(),
    detail: z.boolean().optional(),
    wiki,
  })),
  areas: z.array(z.strictObject({ id, name: localized, polygon: z.array(point).min(3) })),
  characters: z.array(z.strictObject({ id, name: localized, wiki })),
  territories: z.array(z.strictObject({
    id, name: localized, description: localized, point, polygon: z.array(point).min(3),
    color: z.string().regex(/^#[0-9a-f]{6}$/i),
    kind: z.enum(['realm', 'vassal', 'region']),
    parent: id.optional(),
    places: z.array(id).default([]),
    source,
  })).default([]),
})

export const volumeSections = {
  chapters: z.array(z.strictObject({ id, title: localized, moment: id, source })).min(1),
  moments: z.array(z.strictObject({
    id, order: z.number().int().nonnegative(), date, source,
  })).default([]),
  placeStates: z.array(z.strictObject({ place: id, description: localized, ...evidence })).default([]),
  positions: z.array(z.discriminatedUnion('certainty', [
    z.strictObject({
      character: id, certainty: z.literal('confirmed'), target: z.enum(['place', 'area']),
      geometry: id, alias, ...evidence,
    }),
    z.strictObject({
      character: id, certainty: z.literal('estimated'), target: z.literal('area'),
      geometry: id, reason: localized, alias, ...evidence,
    }),
  ])).default([]),
}
