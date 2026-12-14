# Docs

Project documentation. Specimen `spec.md` files under `src/specimens/` are the artifacts themselves and are not duplicated here.

| Path | What it is |
| --- | --- |
| [../README.md](../README.md) | Hero overview: routes (incl. `/persona`), stack, setup, asset pull, deploy |
| [design-spec.md](./design-spec.md) | Product contract: content model, chrome, playground, quality floor |
| [inspiration-directory.md](./inspiration-directory.md) | Human mirror of `src/specimens/inspiration.ts` |
| [catalogue/](./catalogue/) | Inspiration checklists. Canonical files are the kebab-case `*-specimen-catalogue.md` docs. Older filenames in that folder are redirects or historical prompt batches. |
| [ideation/](./ideation/) | Pasteable briefs for inventing concepts. Not the implementer contract. |
| [releasing.md](./releasing.md) | release-please, npm trusted publishing, and the secrets that requires |
| [performance-budgets.md](./performance-budgets.md) | Mobile Lighthouse CI budgets for pull requests (LCP, CLS, TBT, transfer) |
| [../packages/playground/docs/](../packages/playground/docs/) | API reference and recipes shipped in the npm tarball |
| [media/](./media/) | README screenshots of the catalogue |

**Live site:** [playground.humza.website](https://playground.humza.website) (also [playground.humza-butt.space](https://playground.humza-butt.space)). Persona gallery: `/persona` — assets via `npm run persona:pull` + `P5_ASSETS_KEY` into gitignored `public/persona/` (see [AGENTS.md](../AGENTS.md)).

Agents that change the archive start at [AGENTS.md](../AGENTS.md). Agents that consume the package start at [packages/playground/llms.txt](../packages/playground/llms.txt).

## Catalogue files

Edit the canonical checklist when a listed specimen ships. Do not revive a legacy filename.

| Canonical | Legacy redirect or older batch |
| --- | --- |
| `persona-5-specimen-catalogue.md` | — |
| `persona-3-specimen-catalogue.md` | — |
| `pokemon-specimen-catalogue.md` | — |
| `dragonball-specimen-catalogue.md` | `dragonball-software-animation-effects-checklist.md` |
| `ios-macos-specimen-catalogue.md` | `ios_macos_effects_catalogue.md`, `ios-macos-50-prompts.md` |
| `android-specimen-catalogue.md` | `android_animation_effects_catalogue.md`, `android-50-prompts.md` |
| `my-hero-academia-specimen-catalogue.md` | `my_hero_academia_motion_ui_catalogue.md`, `my-hero-academia-50-prompts.md` |
| `naruto-specimen-catalogue.md` | `naruto_motion_ui_specimen_catalogue.md` |
| `persona-4-specimen-catalogue.md` | `persona_4_motion_ui_specimen_catalogue.md` |
| `netflix-specimen-catalogue.md` | `netflix_motion_ui_specimen_catalogue.md` |
| `playstation-specimen-catalogue.md` | `playstation_motion_ui_specimen_catalogue.md` |
| `newspaper_editorial_motion_ui_specimen_catalogue.md` | — |
| `music_equipment_motion_ui_specimen_catalogue.md` | — |
| `manga_motion_ui_specimen_catalogue.md` | — |
| `final-fantasy-specimen-catalogue.md` | `final_fantasy_motion_ui_specimen_catalogue.md` |

The `*-50-prompts.md` files are historical implementation prompts. Registration instructions inside them are easy to get wrong. Use [CONTRIBUTING.md](../CONTRIBUTING.md) and the canonical checklist instead.
