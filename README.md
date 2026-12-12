# Nouravie Family Kitchen

A mobile-first web app for family nutrition: a weekly meal plan built around what is in the fridge, gradual habit goals, voice meal logging, a recipe box with nutrition scores, a shopping cart with store comparison, and per-person nutrition progress on a growing family tree.

Live site (GitHub Pages): https://aljazkras.github.io/Nouravie/

## The five main screens

- **Today** (start screen): today's meal plan; an activity checklist (what still has to be cooked, by whom and when to start, missing ingredients, meals to log); an achievement checklist (today's habit goal, e.g. "You ate 3 vegetables", plus small wins); and this week's habit progress.
- **Meal plan**: the plan as a month calendar. Dots show planned meals, filled dots meals that were eaten and logged. Tap a day to change a meal, its cook or its time, or mark it as leftovers. Missing ingredients for the week go to the cart in one tap.
- **Recipes + Profile**: one tab with a Recipes/Profile switch. Every recipe lists its ingredients, a nutrition score (A–E) and the estimated cooking time.
- **Fridge**: what is at home, oldest items first, and recipes ranked by how much of them you already have.
- **Family**: each person's estimated macro- and micronutrient intake from confirmed (logged) meals, next to the planned nutrition for the day and the family's habit progress.

The **voice button** (microphone, bottom right, above the shopping cart) works on every screen. The **shopping cart** sits in Recipes and Fridge. The Foodies tab is gone; shared meals stay on profiles.

## Weekly planning

Before the plan is made, four short steps:

1. Check the pantry and fridge (fix amounts, add staples you have).
2. Say how busy next week is: relaxed, normal (dinners up to 40 min) or busy (dinners up to 25 min, and dinner doubles as the next day's lunch). Choose who cooks dinner and when you eat.
3. Choose the habit goal and difficulty (see below).
4. Pick recipes you fancy. The plan is built around them, fills the rest with well-scored recipes that fit the time limit, uses up the fridge first and avoids repeats.

## Gradual habit formation

Each habit (vegetables, fruit, water, home cooking, whole grains, less sugar, family meals) is a ladder that starts at the easiest step. At the weekly check-in you see how many days you met last week's goal and choose to **repeat it, simplify it or advance one step**; the app suggests one.

- **Beginner**: one goal at a time, always from the first step, met on 4 of 7 days.
- **Advanced**: up to three goals, start on any step, met on 5 of 7 days.
- If the app is not used for two weeks, every goal drops back to the easiest step.

## Through the day

1. The person responsible for cooking gets a reminder when it is time to start (meal time minus the recipe's cooking time). Turn it on in Settings and choose whose phone it is.
2. After a meal or in the evening, log what was eaten by voice ("Ana and Lina had the lentil bolognese for dinner"). The app finds the recipe, the meal and the people, and you confirm. Typing works too.
3. Tick off achievements during the day.

## Grocery stores

Choose a preferred store, or let the app recommend the cheapest one for the current list, and switch between in-store shopping and online delivery (only stores that deliver are offered). The in-store option copies the shopping list. Prices are rough demo estimates per shelf.

## Look

Deep forest green background, warm cream logo and text, apricot for rewards, highlights and encouragement.

## Project structure

```
index.html              markup and script order
manifest.webmanifest    install as an app ("Add to Home Screen")
sw.js                   service worker: caches the app for offline use
css/app.css             base styles and components
css/social.css          scrolling, family tree, feed, community, settings
css/mobile.css          phone-first layout
css/plan.css            Today, meal plan, weekly planning, habits, voice
js/core.js              ingredient data, nutrient targets, scoring model, starter recipes
js/demo-data.js         demo community families, posts and starter-recipe authors
js/state.js             helpers, app state, storage and the memoised recipe/like indexes
js/plate.js             generated plate illustrations
js/recipes.js           recipe list, search and filters, likes, recipe detail, posting recipes
js/family.js            family tracker, logging meals, member form, kcal estimates
js/fridge.js            basket and fridge
js/tree.js              people, avatars and the family tree
js/community.js         shared meals on profiles
js/settings.js          create menu and settings
js/profile.js           profiles
js/plan.js              Today, meal plan calendar, weekly planning, habits, voice logging, cook reminders, stores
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
- Cook reminders fire while the app is open or running in the background. Reminders on a phone with the app fully closed need push notifications from a server.
- Voice logging uses the browser's speech recognition (Chrome, Edge, Safari). Where it is missing, type what was eaten instead.
- Store prices are demo estimates, not live prices.
