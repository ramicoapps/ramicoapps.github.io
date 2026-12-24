---
name: ramicoapps-web-design
description: Brand, design-system, quality and release rules for the RamiCoApps website (Astro, he/en, GitHub Pages). Use for any change to the site's look, content, motion, assets or release.
---

# RamiCoApps web design: single source of truth

## Brand
- Studio: RamiCoApps, independent studio for apps and games. Official mark: the tile "R" (`src/components/Logo.astro`), never recolour, redraw or replace without the owner's approval.
- Signature: the logo's rounded tiles. The hero tile pattern, brand SVGs (`public/brand/`) and accent colours come from it. Extend this language rather than adding unrelated decoration.
- Voice: plain, warm, specific. No invented claims, ratings, prices, dates, awards or numbers. Numbers on the page come from `src/data/*`.

## System
- Tokens: `src/styles/tokens.css` (dark studio shell A, `[data-theme=light]` apps B, `[data-theme=game]` games C). Add tokens before adding one-off values.
- Type: Heebo (he + latin body), Space Grotesk (display/latin), self-hosted, variable. Fluid scale via clamp. Hebrew and English get equal care; mark Latin names with `.latin`/`bdi`.
- Data: released products in `src/data/products.ts`; in-development games in `src/data/upcoming.ts` (no store buttons until they exist). Strings in `src/i18n/ui.ts` (he + en together).
- Layout: logical CSS properties only (RTL first). Mirror directional arrows, never logos/screenshots.

## Motion
- Purposeful, short (150-700 ms), ease-out `--ease-out`. Transform/opacity only. No infinite animation without a reason. Respect `prefers-reduced-motion` (CSS and JS). Never hijack scroll.
- Pointer depth effects only for fine pointers.

## Assets
- Real screenshots and original renders only. Never fabricate gameplay or UI. Work on copies of game/app source files; never modify originals.
- Images via `astro:assets` `<Picture>` (AVIF/WebP, explicit dimensions). First visible image: `fetchpriority=high`.
- 3D: prefer static Blender renders; add WebGL only when it clearly beats a render, with a no-JS fallback and a size budget.

## Quality gates (run before any release)
- `npm test` (build, legal checksums, store links, links, axe on 7 viewport/scheme combos, keyboard) must pass. `npm run check:visual` locally; update baselines only for intended changes.
- Lighthouse mobile target 95+/100/95+/100, LCP <= 2.5 s, CLS <= 0.1. Measure; never claim unmeasured numbers.
- Touch targets >= 44px, contrast AA, no horizontal overflow at 320px.

## Hard limits (stop and ask the owner)
- Legal documents (`public/**/privacy|terms|accessibility|licenses`) stay byte-identical; store links and app ids unchanged.
- No analytics, cookies, trackers or third-party scripts: the site serves a children's game.
- Do not reveal unannounced projects (e.g. THE FLOOD). Toilet King and Tide Chest are approved as "in development".
- No force push, no reset --hard, no mass deletion. Publishing = merge to `main` (GitHub Actions deploys) and needs explicit owner approval each time. Rollback: `git revert` the merge; tags `baseline-before-redesign-2026-12-24`, `restore-before-v2-refinement-2026-12-24`.
- Planning docs live outside the repo (`~/RamiCoApps/site-docs`) because the repo is public.

## Visual QA loop
Change -> build -> screenshots at 390/820/1440 in he and en (`npm run shots`) -> read them critically (hierarchy, rhythm, alignment, originality, product focus) -> fix -> axe + keyboard + Lighthouse -> update visual baselines -> report evidence.

## Definition of done
Everything in the quality gates passes, screenshots reviewed in both languages, legal and store links verified, reports updated, owner approval received before publishing.
