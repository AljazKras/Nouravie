# Nouravie Family Kitchen

A mobile-first web app for family nutrition: a shared recipe box with nutrition scores, a shopping basket and fridge, per-person nutrition tracking on a growing family tree, and a small social layer for sharing recipes and meals.

Live site (GitHub Pages): https://aljazkras.github.io/Nouravie/

## Features

- **Family**: a family tree that grows with generations (great-grandparents to great-grandchildren). Tap a member to see their day: calories against an estimated goal, macronutrients, 10 micronutrients and history (7 days, month, year, all time).
- **Recipes**: starter recipes and your own, each scored A–E from its ingredients. Liked recipes, search, categories, and every ingredient can go straight into the basket.
- **Fridge**: ticked basket items land here. "Cook from your fridge" ranks recipes by how many of their ingredients you already have. Logging a meal can take its ingredients out of the fridge.
- **Foodies**: recipe reels, a feed of shared meals, and a community view with families as bubbles.
- **Profile**: Instagram-style profile with recipes, meals, likes and cooked history. Other families' profiles open from any recipe author.
- **Settings**: theme, demo community, fridge behaviour, export/import backup, reset.

## Project structure

```
index.html              markup and script order
manifest.webmanifest    install as an app ("Add to Home Screen")
css/app.css             base styles and components
css/social.css          scrolling, family tree, feed, community, settings
css/mobile.css          phone-first layout
js/core.js              ingredient data, nutrient targets and scoring model
js/demo-data.js         demo community families, posts and starter-recipe authors
js/state.js             helpers, app state and local storage
js/plate.js             generated plate illustrations
js/recipes.js           recipe list, likes, recipe detail, posting recipes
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

No build step: the files are plain HTML, CSS and JavaScript loaded in order by `index.html`. Open `index.html` in a browser or serve the folder:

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

## Data and limits

- Nutrient values are approximate per-100 g averages and are demo data, not medical advice.
- Everything is stored in the browser (localStorage) on each device. Use Settings → Export to back up.
- The other families in the community are demo data. Real shared posts, followers and profiles need a backend (for example Firebase or Supabase).
