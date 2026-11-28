# Mushoku Tensei World Atlas

An unofficial interactive map for readers of *Mushoku Tensei: Jobless Reincarnation*. Choose your chapter to see where characters are and track what the story has revealed about the world so far. The atlas covers **volumes 1–12** of the main light novel in English and Brazilian Portuguese.

### [Click here to see the interactive map](https://ynixt.github.io/mushoku-tensei-world-atlas/)

![Illustrated world map showing continents, settlements, and travel routes](src/assets/world-map.webp)

## Explore the atlas

- **Follow the chapter timeline.** Choose a volume and move to your current chapter. The atlas shows the story date when known and uses evidence available through that chapter, including for flashbacks.
- **Find a character.** Select a name in the **Characters** panel to open their position on the map. Confirmed positions and estimates have distinct labels. Estimated areas include a reason based on evidence such as a known residence, routine, or travel route. Character names in the position pop-up link to the wiki.
- **Explore the world.** Pan and zoom, jump to a location with **Places**, or turn on **Borders** to see territories and vassal relationships. Place cards link to the wiki, and the map key distinguishes roads from sea crossings.

## Run locally

Requires Node.js 22.18 or later and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To preview the production build, run the following commands.

```sh
npm run build
npm run preview
```

The build validates the YAML and bundles the atlas into `dist/` as a static site.

## Data and sources

Each volume has a folder under `data/` with four YAML files.

| File | Content |
| --- | --- |
| `chapters.yaml` | Reading order, chapter labels, and the story moment shown on the map |
| `moments.yaml` | Narrative chronology and dates in the Armored Dragon Calendar |
| `placeStates.yaml` | Changes to place descriptions as the story progresses |
| `positions.yaml` | Confirmed and estimated character positions, with evidence and the chapter where it becomes available |

Shared places, areas, characters, and territories are defined in [`data/geography.yaml`](data/geography.yaml).

The chapter index contains 38 entries from the Seven Seas edition, including side and extra chapters. Map labels summarize the selected scene, and YAML records include source references. [Light novel series](https://sevenseasentertainment.com/series/mushoku-tensei-jobless-reincarnation-light-novel/) · [Reference timeline](https://mushokutensei.fandom.com/wiki/Timeline)

The base map is an original illustration for this project. Coordinates, routes, and borders are approximate. The political layer uses the K486 map as a visual reference and follows the sources for the period represented. The raster map can be regenerated with Python and Pillow using the [map drawing script](scripts/draw-world-map.py). [World map](https://mushokutensei.fandom.com/wiki/World_Map) · [Central Continent](https://mushokutensei.fandom.com/wiki/Central_Continent) · [Millis Continent](https://mushokutensei.fandom.com/wiki/Millis_Continent)

## Contribute

Corrections to character positions, chapter evidence, map details, and translations are welcome. See the contribution guide for the review process and the atlas maintenance guide for the data and localization workflow. [Contributing](CONTRIBUTING.md) · [Atlas maintenance](AGENTS.md)

## Deploy to GitHub Pages

In the GitHub repository, select **GitHub Actions** under **Settings → Pages → Source**. The included workflow runs the tests, builds the site, and publishes `dist/` on pushes to `main` or `master`. You can also run it from the **Actions** tab. The deployment job reports the site URL. [Deployment workflow](.github/workflows/pages.yaml) · [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## License

The atlas is available under the MIT License. [License text](LICENSE)
