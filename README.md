# Nouravie Family Kitchen

A mobile-first web app for family nutrition: a shared recipe box with nutrition scores, a shopping basket and fridge, per-person nutrition tracking on a growing family tree, and a small social layer for sharing recipes and meals.

Live site (GitHub Pages): https://aljazkras.github.io/Nouravie/

## Features

- **Family**: a family tree that grows with generations (great-grandparents to great-grandchildren). Each generation is a tier of the tree, labelled down the side, with branches forking out of the trunk. Tap a member to see their day: calories against an estimated goal, macronutrients, 10 micronutrients and history (7 days, month, year, all time).
- **Recipes**: 50 starter recipes and your own, each scored A–E from its ingredients. Search across titles, ingredients and shelves; filter by meal, **Veggie** or **Quick** (20 minutes or less); sort by score, likes, newest, quickest or lightest. Every ingredient can go straight into the basket.
- **Fridge**: ticked basket items land here, grouped by shelf. Anything sitting more than a week is flagged to use up, and "Cook from your fridge" ranks recipes by how many of their ingredients you already have, nudging the ones that use up the oldest items.
- **Foodies**: recipe reels, a feed of shared meals, and a community view where each family is a bubble with its own miniature tree.
- **Profile**: Instagram-style profile with recipes, meals, likes and cooked history. Other families' profiles open from any recipe author.
- **Settings**: theme, demo community, fridge behaviour, export/import backup, reset.
- **Installable and offline**: a service worker caches the whole app, so it keeps working with no connection and can be added to the home screen.

## Project structure

```
index.html              markup and script order
manifest.webmanifest    install as an app ("Add to Home Screen")
sw.js                   service worker: caches the app for offline use
css/app.css             base styles and components
css/social.css          scrolling, family tree, feed, community, settings
css/mobile.css          phone-first layout
js/core.js              ingredient data, nutrient targets, scoring model, starter recipes
js/demo-data.js         demo community families, posts and starter-recipe authors
js/state.js             helpers, app state, storage and the memoised recipe/like indexes
js/plate.js             generated plate illustrations
js/recipes.js           recipe list, search and filters, likes, recipe detail, posting recipes
js/foodies.js           reels
js/family.js            family tracker, logging meals, member form, kcal estimates
js/fridge.js            basket and fridge
js/tree.js              people, avatars and the family tree
js/community.js         meals feed, community bubbles, sharing meals
js/settings.js          create menu and settings
js/profile.js           profiles
js/main.js              routing, events and start-up
assets/                 logo and app icons
```

No build step: the files are plain HTML, CSS and JavaScript loaded in order by `index.html`. Serve the folder (the service worker needs http, not `file:`):

```
python -m http.server 8000
```

## Scoring model

Each ingredient gets a nutrient-density score per 100 kcal (NRF-style): positive nutrients (protein, fibre, vitamins A, C, B12, folate, calcium, iron, magnesium, potassium) minus limited nutrients (saturated fat, sodium, added sugar), mapped to 0–100 with a logistic curve:

S = 100 / (1 + e^(−(NRF − 50)/60))

A recipe combines its ingredients:

R = 0.8·Q + 0.2·B + V − P

- Q: calorie-weighted mean of ingredient scores
- B: macro balance, 100·e^(−d/40), where d is the percentage points outside protein 10–35 %, carbs 45–65 %, fat 20–35 % of energy
- V: +3 per whole-food group present (vegetables, fruit, legumes, grains, nuts), max 12
- P: 1.5 × added-sugar energy above 5 %

Grades: A ≥ 80, B ≥ 65, C ≥ 50, D ≥ 35, E below.

Daily calorie goals use Mifflin–St Jeor for adults with height and weight, multiplied by an activity factor, and age/sex reference values otherwise (+300 kcal in pregnancy).

## The family tree

`treeHTML()` draws the tree into a 100-unit-wide SVG viewBox, so one unit is one per cent of the tree's width. Members are grouped into generation tiers, oldest at the bottom, and a generation wider than five people is split across neighbouring rows. Avatar size (`--s`) is set in those same units and applied with container-query units, so people, calorie rings and name chips all scale with the tree and never collide, from a single member up to ten across four generations. The same function draws the miniature trees inside the community bubbles.

## Data and limits

- 133 ingredients with approximate per-100 g averages. These are demo data, not medical advice.
- Everything is stored in the browser (localStorage) on each device. Use Settings → Export to back up.
- The other families in the community are demo data. Real shared posts, followers and profiles need a backend (for example Firebase or Supabase).
