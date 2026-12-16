<div align="center">

# FamilyMenu (妈妈今天做啥菜)

### Elder-Friendly Chinese Family Meal Planner Mini Program — Instant Meal Picks, Smart Headcount Scaling & Auto-Merged Grocery Lists

[简体中文](README.md) | **English**

[![CI](https://github.com/jason131415/FamilyMenu/actions/workflows/ci.yml/badge.svg)](https://github.com/jason131415/FamilyMenu/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![uni-app + Vue 3](https://img.shields.io/badge/uni--app-Vue%203%20%2B%20TS-42B883?logo=vuedotjs&logoColor=white)](package.json)
[![WeChat Mini Program](https://img.shields.io/badge/Platform-WeChat%20Mini%20Program%20%2B%20H5-07C160?logo=wechat&logoColor=white)](src/pages.json)
[![Recipes: 100](https://img.shields.io/badge/Curated%20Recipes-100%20Home%20Dishes-DB613B)](data/catalog/recipes.json)
[![Tests: 55 Passing](https://img.shields.io/badge/Unit%20Tests-55%20Passing-22C55E)](tests/recommendation.test.mjs)

[Why FamilyMenu](#why-familymenu) · [Key Features](#key-features) · [Product Tour](#product-tour) · [Quick Start](#5-minute-quick-start) · [Scaling Rules](#headcount--portion-scaling-rules) · [Architecture](#architecture--project-structure) · [Contributing](#contributing)

<br />

<img src="docs/images/hero-showcase.png" alt="FamilyMenu Today's Menu, Cooking Steps, and Merged Shopping List" width="96%" />

</div>

---

## Why FamilyMenu?

For older parents cooking at home every day, the hardest part isn't cooking technique — it's deciding **"what to cook today, how many dishes to make, and how much to buy."** Mainstream recipe apps are crowded with ads and short videos, force users to assemble meals dish by dish, and naively multiply a single stir-fry plate by headcount instead of matching how Chinese home kitchens actually cook.

**FamilyMenu (妈妈今天做啥菜)** is an open-source, **local-first, zero-backend, ad-free, elder-friendly** WeChat Mini Program (with H5 browser preview) built with **uni-app, Vue 3, and TypeScript**:

| Everyday Kitchen Pain Point | How FamilyMenu Solves It |
|---|---|
| Daily meal fatigue; generic recipe apps require searching dish by dish | **Recommendation-first home screen**: opens directly to a complete lunch or dinner plan — primary actions are simply **"Cook These (就做这些)"** or **"Shuffle Set (换一套)"** |
| Naive scaling doubles a single stir-fry plate for 4 people or forces soup for 1 person | **Realistic Chinese home-cooking scaling**: larger groups add more dishes rather than oversized single plates; dishes cap at one family plate, soups scale up to a 6-serving pot (~1.8 L), and staples scale linearly |
| Off-season vegetables recommended in the wrong month | **Seasonal calendar for 17 seasonal vegetables**: off-season dishes are excluded from auto-recommendations, yet remain searchable with an "Off-Season (反季)" badge and reason; year-round staples like tomatoes stay available |
| Dietary restrictions & food allergies accidentally bypassed | **Hard-constraint filter engine**: applies spice, avoided ingredients, and allergens uniformly across recommendations, search, and manual picks — explaining clearly why a searched dish is hidden |
| Different headcounts for lunch vs. dinner complicate grocery math | **Independent lunch/dinner memory + unified grocery list**: scales recipe ingredients, inline cooking steps, and single-meal or full-day merged shopping lists from one source of truth |

---

## End-to-End Daily Meal Workflow

```mermaid
flowchart LR
    A["1. Open to Current Meal<br/>Auto Lunch / Dinner Detection<br/>1–12 People Dish Count"] --> B["2. Confirm or Tweak Inline<br/>Cook These · Shuffle Set<br/>Swap / Drop Dish · 1-Tap Undo"]
    B --> C["3. Step-by-Step Cooking<br/>18px Readable Steps<br/>Highlighted Heat & Timing"]
    C --> D["4. Auto-Merged Groceries<br/>Lunch / Dinner / Full Day<br/>Combined Units · Saved Checks"]
    D --> E["5. Household Preferences<br/>Per-Meal Headcount & Appetite<br/>Spice / Soft Texture / Allergens"]
```

---

## Key Features

- **Elder-Friendly UX Built for Everyday Use**:
  - Warm off-white & terracotta palette with ≥ 44 px tap targets, 18 px step typography, and highlighted cooking times/heat cues;
  - Native WeChat `tabBar` navigation and inline **"Swap (换一道)" / "Skip (这道不做)" / "Steps (看做法 ›)"** actions on every dish card — no hidden "edit mode";
  - One-tap **Undo** for single-dish changes (restoring menu, confirmation state, and shopping checks), plus manual-dish protection when changing headcount.
- **100 Structured Home Recipes with Provenance**:
  - 100 curated everyday Chinese dishes cross-checked against open cooking references: 44 meats/poultry/seafood, 23 vegetables, 13 eggs & tofu, 13 soups, and 7 staples;
  - Explicit editorial spice ratings (bell peppers are not falsely flagged as spicy), rotating quick-soup memory (`shownIds`) across 10 under-45-min soups, and full source-hash provenance in [`data/catalog/source-review.json`](data/catalog/source-review.json).
- **Strict Dietary Guardrails & Honest Gaps**:
  - Avoids repeating core ingredients (e.g., tomato or tofu) within a meal and diversifies across lunch, dinner, and the past 7 confirmed days;
  - Checks allergens at both recipe and ingredient levels (including soy/wheat in soy sauce) and never silently relaxes restrictions just to pad dish counts;
  - Removing a dish genuinely lowers the count and honestly reports how many dishes are missing rather than refilling behind the user's back.
- **Zero-Backend Ready + CloudBase Scaffolding**:
  - Runs 100% locally out of the box with zero sign-up or API keys;
  - Pre-configured with WeChat `lazyCodeLoading: requiredComponents`, 28 original lightweight UI assets (< 200 KB package check), and optional `cloudbase/` + `cloudfunctions/health/` scaffolding for future multi-member cloud sync.

---

## Product Tour

The hero showcase above highlights the core loop: **Today's Meal Recommendation**, **Step-by-Step Recipe Details**, and the **Auto-Merged Shopping List**.

Below: the **100-Dish Recipe Catalog** (category filters, seasonal toggle, sticky selected-dishes bar) alongside **My Family** (separate lunch/dinner headcounts and household preferences):

<div align="center">
  <img src="docs/images/features-recipes-family.png" alt="FamilyMenu Recipe Catalog and Household Headcount Settings" width="76%" />
</div>

---

## 5-Minute Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) 24+ (tested on Node 24 / npm 11)
- Optional (for WeChat Mini Program simulator & device preview): [WeChat DevTools](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)

### 1. Clone & Install

```bash
git clone https://github.com/jason131415/FamilyMenu.git
cd FamilyMenu
npm ci
```

### 2. Preview Immediately in Browser (H5)

```bash
npm run dev:h5
```

Open **http://localhost:5173** in a mobile viewport (e.g., `393 × 852`) to explore all four tabs, swap dishes, test seasonal/allergen filtering, and check off grocery items.

### 3. Run in WeChat DevTools

```bash
npm run build:mp-weixin
```

1. Import the repository root in **WeChat DevTools** (`project.config.json` maps `miniprogramRoot` to `dist/build/mp-weixin/` and defaults to `touristappid`).
2. For device preview or CloudBase integration, enter your own WeChat Mini Program AppID locally in [`src/manifest.json`](src/manifest.json) (`mp-weixin.appid`) and [`project.config.json`](project.config.json) (`appid`).
3. To cleanly rebuild and clear DevTools compile cache (with DevTools Service Port enabled):
   ```bash
   npm run devtools:reload
   ```

### Optional: CloudBase Setup

Leave `.env.local` unset for pure local mode. To prepare WeChat CloudBase integration, copy `.env.example` to `.env.local` and follow [`cloudbase/README.md`](cloudbase/README.md).

---

## Headcount & Portion Scaling Rules

| Headcount | Default Meal Structure | Stir-Fry / Braised / Steamed Dish | Soup | Staples (Rice / Noodles) |
|---|---|---|---|---|
| **1 person** | 2 dishes (no forced soup) | Scaled for 1 | Optional manual add | Linear by headcount |
| **2–3 people** | 2 dishes + 1 soup (3 total) | Standard family plate (capped at 2 servings) | Scaled by headcount | Linear by headcount |
| **4–5 people** | 3 dishes + 1 soup (4 total) | Standard family plate (capped at 2 servings) | Scaled by headcount | Linear by headcount |
| **6–8 people** | 5 dishes + 1 soup (6 total) | Standard family plate (capped at 2 servings) | Capped at 6 servings (~1.8 L) | Linear by headcount |
| **9–12 people** | 6 dishes + 1 soup (7 total) | Standard family plate (capped at 2 servings) | Capped at 6 servings (~1.8 L) | Linear by headcount |

Ingredient lists, inline step amounts (leaving cooking temperatures, slice thicknesses, and durations untouched), and shopping lists are all computed from the same pure domain module. See [`docs/recommendation.md`](docs/recommendation.md) for full details.

---

## Architecture & Project Structure

```text
uni-app (Vue 3 + TypeScript + Vite 5)  ──►  WeChat Mini Program & H5 Preview
   ├── UI Layer (src/pages + src/components)
   │     ├── today / recipes / recipe-detail / shopping / family
   ├── Pure Domain Layer (src/domain/*.mjs + *.d.mts — framework-free, Node test runner)
   │     ├── recommendation.mjs  Combo ranking, ingredient diversity, shownIds rotation
   │     ├── meal-book.mjs       Per-meal isolation, confirmation, undo stack, V2 migration
   │     ├── household.mjs       Headcount/appetite scaling & inline step amount sync
   │     ├── preferences.mjs     Spice, avoidances, allergens & legacy migration
   │     ├── season.mjs          Monthly seasonal window checks for 17 vegetables
   │     └── menu.mjs            Grocery aggregation, unit merging & water filtering
   ├── Data & Quality Pipeline (data/catalog + scripts/)
   │     └── 100 structured recipes, ingredient catalog, source hashes & verification gates
   └── Cloud Scaffolding (cloudbase/ + cloudfunctions/health + src/services/cloud.ts)
```

### Verification Commands

```bash
# Run full CI verification (typecheck, 55 tests, recipe/catalog/docs checks, mp-weixin & H5 builds)
npm run verify

# Inspect remaining recipe pool coverage across months & allergen combinations
npm run report:pool
```

---

## Roadmap

- [x] Recommendation-first elder-friendly UI across 4 native tabs (Today / Recipes / Shopping / Family)
- [x] 1–12 person dish-count ladder, family-plate scaling, 6-serving soup cap & full-day grocery merging
- [x] 100 curated home recipes (including 13 soups), 17 seasonal vegetable windows & rotation memory
- [x] Hard-constraint spice/allergen filtering with transparent explanations & 1-tap dish undo
- [x] GitHub Actions `verify` CI & WeChat Mini Program package asset gate
- [ ] Expand catalog to 150 → 200 dishes (prioritizing strict soy-free meat options)
- [ ] Real-device Android/iOS WeChat testing & 14-day family trial
- [ ] CloudBase multi-member family sync & shared grocery check-offs
- [ ] Favorites, real cooking history & custom family recipe entry

---

## Contributing

Issues and Pull Requests are welcome! Before submitting, please read:
- Contributing Guide: [CONTRIBUTING.md](CONTRIBUTING.md)
- Security & Privacy Policy: [SECURITY.md](SECURITY.md)
- Engineering Invariants: [AGENTS.md](AGENTS.md)

## Disclaimer & License

> **Food Safety & Allergen Disclaimer**: Built-in recipes, portion scaling, and allergen tags are curated references for everyday home cooking and do not constitute medical or nutritional advice. Actual condiment formulations and cross-contact risks vary by brand and kitchen — always verify product packaging carefully when managing allergies or medical diets.

Original source code, documentation, UI graphics, and the 100-recipe structured catalog are licensed under the [MIT License](LICENSE). Third-party template, dependency, and reference notices are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
