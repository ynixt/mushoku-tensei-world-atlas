# Contributing

## Run the atlas

Use Node.js 22.18 or later. Install the dependencies and start the local server.

```sh
npm ci
npm run dev
```

For narrative data and translations, follow the [atlas maintenance guide](AGENTS.md).

## Prepare a change

- **Narrative data.** Identify the volume, chapter, and story moment. Cite the source and relevant passage for each position. Mark positions supported by indirect evidence as estimates and explain the chosen area. Check adjacent chapters for omissions and premature reveals.
- **Translations.** Follow the atlas's established terminology, preserve data identifiers, and review labels, dates, and descriptions where they appear in the interface.
- **Map and interface.** Credit geographic references and new assets. For visual or interaction changes, check the atlas at wide and narrow screen sizes and test any affected keyboard controls.
- **Reference material.** Use links, chapter or scene locators, and short paraphrases. Keep EPUBs, long excerpts, and other third-party material without redistribution permission on your local machine.

## Open a pull request

1. Work on a dedicated branch. Use a fork if you need to submit the change from your own account.
2. Run `npm run validate:data`, `npm test`, and `npm run build`.
3. Summarize the change, describe how you verified it, and list any affected chapters, languages, or controls. Include sources for data edits and screenshots for visual changes when they help reviewers.

Contributions to the atlas are covered by the [MIT License](LICENSE).
