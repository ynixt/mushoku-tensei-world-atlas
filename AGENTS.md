# Atlas curation and maintenance

## Add chapters

1. Check the table of contents in the reference edition of the light novel. Add an entry to `data/volume-N/chapters.yaml` with a stable `id`, a localized `title`, the `moment` shown on the map, and a `source`. Start each volume at chapter 1 and keep side stories and extra chapters in reading order.
2. Choose an identifiable event to represent on the map. Reuse its moment if the event already exists. When adding a moment to `moments.yaml`, provide an `id`, `order`, `date`, and `source`. Each `order` value is unique across the atlas and follows the chronology of the story. A flashback can point to an earlier story moment from a later reading chapter.
3. Record the precision supported by the source in `date`. The accepted kinds are `month`, `year`, `range`, and `unknown`. Check the selected scene and adjacent chapters when adding or adjusting positions.
4. Record changes to place descriptions in `placeStates.yaml` when they are supported at that point in the reading order. Use `place`, `description`, `from`, `revealed`, and `source`. Add `through` when the description applies to a span of moments.

Each volume folder contains `chapters.yaml`, `moments.yaml`, `placeStates.yaml`, and `positions.yaml`. Use indented block YAML. When expanding coverage beyond volume 3, update the volume limit in `scripts/atlas-data.mjs` and the expected chapter order in `scripts/atlas-data.test.mjs`.

## Find and map characters

Find as many characters as the evidence supports for the selected moment. First review the scene itself. Then look for off-screen characters whose residence, work, routine, or travel may place them in a region. Consider supporting characters, parallel scenes, letters, and reports. Search for nicknames and alternate spellings. Read around each match to establish whether it describes a character's whereabouts at that moment, recalls an earlier event, or simply mentions the character.

Use the review script with a local EPUB. Index mentions by name, then filter an individual chapter to read short passages in context.

```sh
python -X utf8 scripts/review-epub.py "volume.epub" --names "Rudeus|Rudy,Sylphiette|Sylphie|Sylphy,Paul,Zenith,Lilia"
python -X utf8 scripts/review-epub.py "volume.epub" --chapter 3 --find "Sylph|Paul|Zenith|Lilia|Buena" --limit 12
```

- Register new characters under `characters` in `data/geography.yaml`. Give each character a stable `id`, a localized `name`, and an HTTPS `wiki` link to their article or the relevant section of a shared article on the Mushoku Tensei Wiki. Reuse the same record for nicknames and alternate spellings.
- Reuse existing places and areas from `data/geography.yaml`. When you need new geometry, add a point to `places` or a polygon to `areas` using base-map coordinates normalized to the 0–1 range.
- Set `certainty: confirmed` when the source places the character at the selected moment. Use `target: place` for a known locality and `target: area` when the source establishes their presence within a region.
- When presence is uncertain, use `certainty: estimated` if there is concrete evidence for a likely area. Use `target: area`, point `geometry` to the plausible region or travel corridor, and add a localized `reason` explaining the inference. Leave the position unlisted when the available evidence cannot place the character in an area.
- Record the position in `positions.yaml` in the volume where the evidence becomes available. Include `character`, `certainty`, `target`, `geometry`, `from`, `revealed`, and `source`. The `from` and optional `through` fields reference story moments and define an inclusive interval. Set `revealed` to the first chapter that supplies the evidence, including when that chapter clarifies a moment from an earlier volume.
- Keep estimates based on residence and routine across the chapters where the evidence still applies. Check whether a departure, move, or dispersal ends that interval. When both a confirmation and an estimate apply to the same character and moment, the atlas uses the confirmation. Resolve overlapping records with the same level of certainty.
- In `source`, provide an HTTPS `url` and a `locator` that identifies the edition, chapter, and relevant scene. For local EPUBs, link to a public reference for the edition and describe the passage in your own words.

## Add languages

1. Choose a BCP 47 language tag and add it to `Language` and the fields accepted by `Localized` in `src/atlas/types.ts`. Update the `localized` schema in `scripts/atlas-schema.mjs` to accept the same tag. Keep `en-US` as a required field.
2. Add a UI message catalog in `src/atlas/i18n.ts` using the English catalog's keys. Update `message` to select the new catalog and `getLanguage` to restore the saved language after reload. Missing translations fall back to English.
3. Add an option in `src/App.tsx` using the language's native name. Check that `saveLanguage` updates the document's `lang` attribute, page title, and saved preference.
4. Add the tag to localized YAML content, including chapter titles, names, descriptions, and reasons for estimates. English remains the fallback while the translation is partial.
5. Check month, year, and range formatting in `src/atlas/dates.ts` and add examples to `scripts/dates.test.mjs`. In the browser, switch languages after selecting a chapter. Check that the chapter stays selected, that missing strings fall back to English, and that the language preference survives a reload.

## Verify changes

Run `npm run validate:data`, `npm test`, and `npm run build`. For narrative changes, check the updated chapter and its neighbors in the atlas. Use `scripts/reading.test.mjs` to cover positions that persist, change certainty, or disappear after a relocation.
