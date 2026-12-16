# Contributing to 妈妈今天做啥菜 (FamilyMenu)

Thank you for your interest in contributing to **妈妈今天做啥菜 (FamilyMenu)**!

## Development Setup

### Prerequisites
- [Node.js](https://nodejs.org/) 24+ (tested on Node 24 / npm 11)
- Optional (for WeChat Mini Program simulator & device preview): [WeChat DevTools (微信开发者工具)](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)

### Quick Local Run

```bash
npm ci
npm run verify
npm run dev:h5
```

Open the local H5 URL printed by Vite in a mobile viewport (e.g., 393×852) to preview pages and flows. For WeChat Mini Program compilation, run `npm run build:mp-weixin` (or `npm run dev:mp-weixin`) and import the repository root in WeChat DevTools (`project.config.json` maps `miniprogramRoot` to `dist/build/mp-weixin/`).

## Coding & Product Guidelines

- **Elder-friendly, recommendation-first UX**: Opening the app should immediately present a complete meal recommendation for the current meal (lunch or dinner), with clear primary actions (`就做这些` / `换一套`). Preserve large touch targets (≥ 44px), readable typography (16–18px body copy), and native WeChat `tabBar`.
- **Respect core meal-plan invariants**: Read [`AGENTS.md`](AGENTS.md) and [`docs/recommendation.md`](docs/recommendation.md) before modifying meal planning logic:
  - Keep pure domain logic in `src/domain/*.mjs` (with `.d.mts` declarations) and cover behavioral changes with unit tests in `tests/*.test.mjs`.
  - Removing a dish (`这道不做`) must not silently refill the same category; headcount changes must never silently delete manually added dishes.
  - Dietary exclusions and allergens are hard constraints — never relax them just to fill a meal slot.
- **Recipe catalog quality**: Any recipe additions or edits in `data/catalog/recipes.json` must pass `npm run check:recipes` and `npm run check:catalog`, preserve source/review provenance, and never fabricate human trial records.
- **Dependency alignment**: `@dcloudio/*` packages are version-locked as a group in `package-lock.json`. Do not upgrade a single `@dcloudio/*` package in isolation.
- **No secrets or personal identifiers**: Never commit real WeChat AppSecrets, CloudBase admin credentials, `.env.local`, or `project.private.config.json`. Keep `project.config.json` on `touristappid` and `src/manifest.json` `mp-weixin.appid` empty in version control.

## Verification Before Opening a PR

Run the full verification pipeline before submitting:

```bash
npm run verify
```

This runs:
1. TypeScript check (`vue-tsc --noEmit`)
2. All 55 unit & integration tests (`node --test tests/*.test.mjs`)
3. Recipe schema & catalog provenance checks (`check:recipes`, `check:catalog`)
4. Documentation & link integrity check (`check:docs`)
5. Production WeChat Mini Program build + package asset size check (`build:mp-weixin`, `check:mp-package`)
6. Production H5 build (`build:h5`)

## Submitting Changes

1. Fork the repository and create a focused branch (`feat/...` or `fix/...`).
2. Keep commits concise with clear descriptions.
3. Open a Pull Request explaining the motivation, UX or rule changes, and verification results.
