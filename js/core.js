/* Nouravie core: ingredient data, nutrient targets and the scoring model.
   Values per 100 g, approximate (USDA FoodData Central-style averages). */
(function (root) {
  const F = ['kcal','prot','carb','fat','fib','sug','sat','na','fe','ca','vc','va','fol','k','mg','b12','zn'];
  // id, name, group, colour, then the fields above
  const RAW = [
    ['oats','Rolled oats','grain','#d9b77e',389,16.9,66.3,6.9,10.6,1,1.2,2,4.7,54,0,0,56,429,177,0,4],
    ['brownrice','Brown rice, cooked','grain','#c9a46b',112,2.3,23.5,0.8,1.8,0.4,0.2,5,0.4,10,0,0,4,43,39,0,0.6],
    ['whiterice','White rice, cooked','grain','#efe7d6',130,2.7,28,0.3,0.4,0.1,0.1,1,0.2,10,0,0,3,35,12,0,0.5],
    ['wwpasta','Wholewheat pasta, cooked','grain','#c8995a',149,5.8,30,1.7,3.9,0.8,0.3,4,1.7,13,0,0,5,96,54,0,1],
    ['quinoa','Quinoa, cooked','grain','#e3cf9c',120,4.4,21.3,1.9,2.8,0.9,0.2,7,1.5,17,0,0,42,172,64,0,1.1],
    ['bread','Wholegrain bread','grain','#a8743e',247,13,41,3.4,7,6,0.7,450,2.5,107,0,0,42,248,82,0,1.8],
    ['flour','White flour','grain','#f3ecdf',364,10.3,76,1,2.7,0.3,0.2,2,1.2,15,0,0,26,107,22,0,0.7],
    ['potato','Potato, boiled','veg','#e8cf8a',87,1.9,20,0.1,1.8,0.9,0,4,0.3,5,13,0,10,379,22,0,0.3],
    ['sweetpotato','Sweet potato, baked','veg','#e0863e',90,2,20.7,0.2,3.3,6.5,0,36,0.7,38,19.6,961,6,475,27,0,0.3],
    ['spinach','Spinach','veg','#2f6b3a',23,2.9,3.6,0.4,2.2,0.4,0.1,79,2.7,99,28,469,194,558,79,0,0.5],
    ['broccoli','Broccoli','veg','#4c8b3f',34,2.8,6.6,0.4,2.6,1.7,0,33,0.7,47,89,31,63,316,21,0,0.4],
    ['carrot','Carrot','veg','#ec8a2e',41,0.9,9.6,0.2,2.8,4.7,0,69,0.3,33,5.9,835,19,320,12,0,0.2],
    ['tomato','Tomato','veg','#d9472f',18,0.9,3.9,0.2,1.2,2.6,0,5,0.3,10,13.7,42,15,237,11,0,0.2],
    ['passata','Tomato passata','veg','#b9302a',32,1.6,7,0.2,1.5,4.5,0,230,1.3,30,9,30,9,290,20,0,0.3],
    ['pepper','Red bell pepper','veg','#d63a2a',31,1,6,0.3,2.1,4.2,0,4,0.4,7,128,157,46,211,12,0,0.3],
    ['onion','Onion','veg','#e9d6b8',40,1.1,9.3,0.1,1.7,4.2,0,4,0.2,23,7.4,0,19,146,10,0,0.2],
    ['garlic','Garlic','veg','#f4ead2',149,6.4,33,0.5,2.1,1,0.1,17,1.7,181,31,0,3,401,25,0,1.2],
    ['zucchini','Courgette','veg','#7fa44a',17,1.2,3.1,0.3,1,2.5,0.1,8,0.4,16,17.9,10,24,261,18,0,0.3],
    ['peas','Green peas','legume','#6fb04a',81,5.4,14.5,0.4,5.1,5.7,0.1,5,1.5,25,40,38,65,244,33,0,1.2],
    ['lentils','Lentils, cooked','legume','#9a5b34',116,9,20,0.4,7.9,1.8,0.1,2,3.3,19,1.5,0,181,369,36,0,1.3],
    ['chickpeas','Chickpeas, cooked','legume','#d7aa63',164,8.9,27.4,2.6,7.6,4.8,0.3,7,2.9,49,1.3,1,172,291,48,0,1.5],
    ['tofu','Tofu, firm','legume','#f1e6c8',144,17.3,2.8,8.7,2.3,0.6,1.3,14,2.7,683,0.2,0,29,237,58,0,1.6],
    ['avocado','Avocado','fruit','#7a9a3a',160,2,8.5,14.7,6.7,0.7,2.1,7,0.6,12,10,7,81,485,29,0,0.6],
    ['banana','Banana','fruit','#f2d24b',89,1.1,22.8,0.3,2.6,12.2,0.1,1,0.3,5,8.7,3,20,358,27,0,0.2],
    ['apple','Apple','fruit','#c9443c',52,0.3,13.8,0.2,2.4,10.4,0,1,0.1,6,4.6,3,3,107,5,0,0],
    ['blueberries','Blueberries','fruit','#3f4f9a',57,0.7,14.5,0.3,2.4,10,0,1,0.3,6,9.7,3,6,77,6,0,0.2],
    ['chicken','Chicken breast, cooked','animal','#e8c39a',165,31,0,3.6,0,0,1,74,1,15,0,6,4,256,29,0.3,1],
    ['salmon','Salmon, cooked','animal','#ee8f6a',206,22,0,12,0,0,2.5,61,0.3,15,0,15,26,384,30,3.2,0.4],
    ['egg','Egg','animal','#f6c844',143,12.6,0.7,9.5,0,0.4,3.1,142,1.8,56,0,160,47,138,12,0.9,1.3],
    ['beef','Lean beef mince, cooked','animal','#8c3b2c',250,26,0,15,0,0,6,72,2.6,18,0,0,9,318,21,2.6,6.3],
    ['ham','Cooked ham','animal','#e79a9a',145,21,1.5,6,0,1,2,1200,0.9,10,0,0,3,287,22,0.6,2],
    ['yogurt','Greek yogurt, 2%','dairy','#f7f3ea',73,10,3.9,2,0,3.6,1.3,34,0.1,115,0,10,7,141,11,0.8,0.5],
    ['milk','Milk, 1.5%','dairy','#fbf8f0',47,3.4,4.9,1.5,0,4.9,1,44,0,120,1,20,5,150,11,0.4,0.4],
    ['cheese','Hard cheese','dairy','#f0c04a',403,25,1.3,33,0,0.5,21,621,0.7,721,0,265,18,98,28,1.1,3.1],
    ['feta','Feta','dairy','#f5f1e6',264,14.2,3.9,21.3,0,4.1,14.9,1116,0.7,493,0,125,32,62,19,1.7,2.9],
    ['walnuts','Walnuts','nuts','#a77a4a',654,15.2,13.7,65.2,6.7,2.6,6.1,2,2.9,98,1.3,1,98,441,158,0,3.1],
    ['pb','Peanut butter','nuts','#b9773a',588,25,20,50,6,9,10,17,1.9,43,0,0,87,649,154,0,2.9],
    ['oliveoil','Olive oil','fat','#c7b23c',884,0,0,100,0,0,14,2,0.6,1,0,0,0,1,0,0,0],
    ['butter','Butter','fat','#f4dc8a',717,0.9,0.1,81,0,0.1,51,11,0,24,0,684,3,24,2,0.2,0.1],
    ['coconutmilk','Coconut milk','fat','#f6f1e4',197,2,2.8,21,0,2.8,18,13,3.3,18,1,0,14,220,46,0,0.6],
    ['honey','Honey','sweet','#e3a72f',304,0.3,82,0,0.2,82,0,4,0.4,6,0.5,0,2,52,2,0,0.2],
    ['sugar','Sugar','sweet','#fbfaf7',387,0,100,0,0,100,0,1,0,1,0,0,0,2,0,0,0],
    ['salt','Salt','condiment','#ffffff',0,0,0,0,0,0,0,38758,0,24,0,0,0,8,1,0,0],
  ];
  const ING = {};
  RAW.forEach(r => { const o = { id: r[0], name: r[1], group: r[2], color: r[3] }; F.forEach((f, i) => o[f] = r[4 + i]); ING[o.id] = o; });

  // Reference values for the density score (adult daily values)
  const POS = { prot: 50, fib: 28, va: 900, vc: 90, ca: 1000, fe: 18, mg: 420, k: 3500, fol: 400, b12: 2.4 };
  const LIM = { sat: 20, sug: 50, na: 2300 }; // sugar counts only for added sweeteners

  // Ingredient Nutrient Density score, NRF9.3-style per 100 kcal, mapped to 0–100
  function nrf(n) {
    const per = 100 / Math.max(n.kcal, 25);
    let pos = 0, neg = 0;
    for (const k in POS) pos += Math.min(100, 100 * (n[k] || 0) / POS[k] * per);
    for (const k in LIM) { const v = k === 'sug' && n.group !== 'sweet' ? 0 : (n[k] || 0); neg += 100 * v / LIM[k] * per; }
    return pos - neg;
  }
  function ingScore(n) { return 100 / (1 + Math.exp(-(nrf(n) - 50) / 60)); }
  Object.values(ING).forEach(i => { i.nrf = nrf(i); i.score = ingScore(i); });

  // Sum nutrients of an ingredient list [{id,g}]
  function totals(items) {
    const t = {}; F.forEach(f => t[f] = 0);
    for (const it of items) { const n = ING[it.id]; if (!n) continue; F.forEach(f => t[f] += n[f] * it.g / 100); }
    return t;
  }

  // Recipe score: R = clamp(0.8·Q + 0.2·B + V − P, 0, 100)
  //   Q = energy-weighted mean of ingredient scores
  //   B = 100·exp(−d/40), d = percentage points outside the protein/carb/fat energy ranges
  //   V = variety bonus, +3 per whole-food group present (veg, fruit, legume, grain, nuts), max 12
//   P = 1.5 × (free-sugar energy % above 5 %)  (WHO guideline)
  const RANGES = { prot: [10, 35], carb: [45, 65], fat: [20, 35] };
  function recipeScore(items) {
    const valid = items.filter(it => ING[it.id] && it.g > 0);
    if (!valid.length) return null;
    let wsum = 0, ssum = 0;
    for (const it of valid) { const n = ING[it.id]; const w = Math.max(n.kcal, 15) * it.g / 100; wsum += w; ssum += w * n.score; }
    const Q = ssum / wsum;
    const t = totals(valid);
    const e = { prot: t.prot * 4, carb: t.carb * 4, fat: t.fat * 9 };
    const E = e.prot + e.carb + e.fat || 1;
    let dev = 0; const split = {};
    for (const k in RANGES) { const p = 100 * e[k] / E; split[k] = p; const [lo, hi] = RANGES[k]; dev += p < lo ? lo - p : p > hi ? p - hi : 0; }
    const B = 100 * Math.exp(-dev / 40);
    const groups = new Set(valid.filter(it => it.g >= 20).map(it => ING[it.id].group).filter(g => ['veg','fruit','legume','grain','nuts'].includes(g)));
    const V = Math.min(12, 3 * groups.size);
    const free = valid.reduce((a, it) => a + (ING[it.id].group === 'sweet' ? ING[it.id].sug * it.g / 100 : 0), 0);
    const sugPct = 100 * free * 4 / (t.kcal || 1);
    const P = Math.max(0, sugPct - 5) * 1.5;
    const R = Math.max(0, Math.min(100, 0.8 * Q + 0.2 * B + V - P));
    return { R, Q, B, V, P, sugPct, split, groups: [...groups], totals: t };
  }
  function grade(s) { return s >= 80 ? 'A' : s >= 65 ? 'B' : s >= 50 ? 'C' : s >= 35 ? 'D' : 'E'; }

  // Daily targets per person type
  const TYPES = {
    adult: { label: 'Adult', kcal: 2200, prot: 50, fib: 28, fe: 14, ca: 1000, vc: 80, va: 800, fol: 400, k: 3500, mg: 375, b12: 2.5, zn: 10 },
    pregnancy: { label: 'Pregnancy', kcal: 2300, prot: 71, fib: 28, fe: 27, ca: 1000, vc: 85, va: 770, fol: 600, k: 3500, mg: 350, b12: 2.6, zn: 11 },
    teen: { label: 'Teen 11–17', kcal: 2400, prot: 45, fib: 26, fe: 12, ca: 1300, vc: 70, va: 700, fol: 330, k: 3000, mg: 300, b12: 2.2, zn: 9 },
    child: { label: 'Child 4–10', kcal: 1600, prot: 25, fib: 20, fe: 9, ca: 900, vc: 40, va: 450, fol: 250, k: 2300, mg: 150, b12: 1.2, zn: 6 },
    toddler: { label: 'Toddler 1–3', kcal: 1100, prot: 13, fib: 14, fe: 7, ca: 700, vc: 15, va: 300, fol: 150, k: 2000, mg: 80, b12: 0.9, zn: 3 },
  };
  const MICROS = [['fe','Iron','mg'],['ca','Calcium','mg'],['vc','Vitamin C','mg'],['va','Vitamin A','µg'],['fol','Folate','µg'],['k','Potassium','mg'],['mg','Magnesium','mg'],['b12','Vitamin B12','µg'],['zn','Zinc','mg'],['fib','Fibre','g']];

  const STARTERS = [
    { id:'s1', title:'Overnight oats with blueberries', cat:'Breakfast', mins:10, servings:2, desc:'Make it the night before; breakfast is ready when the kids are.', items:[['oats',100],['milk',250],['yogurt',150],['blueberries',150],['walnuts',25],['honey',10]], steps:['Stir oats, milk and yogurt together in a jar.','Cover and refrigerate overnight.','Top with blueberries, chopped walnuts and a little honey.'] },
    { id:'s2', title:'Spinach & feta omelette', cat:'Breakfast', mins:12, servings:2, desc:'Two minutes of chopping, ten of cooking, plenty of iron and folate.', items:[['egg',300],['spinach',120],['feta',50],['tomato',150],['oliveoil',10]], steps:['Wilt the spinach in the oil.','Pour over the beaten eggs and crumble in the feta.','Cook gently, fold, and serve with sliced tomato.'] },
    { id:'s3', title:'Banana peanut pancakes', cat:'Breakfast', mins:20, servings:3, desc:'No added sugar; the banana does the sweetening. A toddler favourite.', items:[['oats',100],['banana',240],['egg',100],['milk',150],['pb',30]], steps:['Blend oats into a flour.','Add banana, eggs and milk and blend until smooth.','Fry small pancakes in a hot non-stick pan, 2 minutes a side.','Serve with a thin spread of peanut butter.'] },
    { id:'s4', title:'Lentil bolognese', cat:'Dinner', mins:35, servings:4, desc:'The family classic with lentils in place of mince. Freezes well.', items:[['lentils',400],['passata',400],['carrot',150],['onion',120],['garlic',10],['oliveoil',15],['wwpasta',600],['salt',3]], steps:['Soften the chopped onion, carrot and garlic in the oil.','Add lentils and passata and simmer for 20 minutes.','Season and serve over the pasta.'] },
    { id:'s5', title:'Salmon & sweet potato tray bake', cat:'Dinner', mins:35, servings:4, desc:'One tray, one wash-up. Omega-3s and vitamin A for everyone.', items:[['salmon',480],['sweetpotato',600],['broccoli',350],['oliveoil',20],['garlic',8],['salt',2]], steps:['Roast sweet potato wedges in oil at 200 °C for 15 minutes.','Add broccoli and salmon fillets with garlic.','Roast 12–15 minutes more, until the salmon flakes.'] },
    { id:'s6', title:'Chickpea & spinach coconut curry', cat:'Dinner', mins:30, servings:4, desc:'Mild enough for kids; add chilli at the table for adults.', items:[['chickpeas',480],['spinach',200],['coconutmilk',200],['passata',250],['onion',120],['garlic',10],['brownrice',600],['salt',3]], steps:['Fry onion and garlic until soft.','Add chickpeas, passata and coconut milk; simmer 15 minutes.','Stir in the spinach until wilted. Serve with brown rice.'] },
    { id:'s7', title:'Chicken & veggie rice bowls', cat:'Dinner', mins:30, servings:4, desc:'Build-your-own bowls: everyone picks their toppings.', items:[['chicken',450],['brownrice',600],['pepper',200],['zucchini',200],['avocado',150],['oliveoil',15],['salt',3]], steps:['Pan-fry sliced chicken in the oil.','Roast or sauté the pepper and courgette.','Layer rice, vegetables, chicken and avocado in bowls.'] },
    { id:'s8', title:'Hidden-veg mac & cheese', cat:'Dinner', mins:25, servings:4, desc:'Broccoli and peas blended into the sauce. Picky-eater approved.', items:[['wwpasta',600],['cheese',120],['milk',350],['butter',20],['broccoli',250],['peas',150]], steps:['Boil the pasta, adding broccoli and peas for the last 4 minutes.','Melt butter, add milk and cheese, stir until smooth.','Blend half the vegetables into the sauce and toss everything together.'] },
    { id:'s9', title:'Tofu stir-fry with quinoa', cat:'Dinner', mins:25, servings:3, desc:'Plant protein with calcium from the tofu.', items:[['tofu',300],['quinoa',500],['pepper',150],['broccoli',200],['carrot',120],['garlic',8],['oliveoil',15],['salt',2]], steps:['Cook the quinoa.','Fry cubed tofu until golden; set aside.','Stir-fry the vegetables with garlic, return the tofu, serve over quinoa.'] },
    { id:'s10', title:'Yogurt fruit bowls', cat:'Snack', mins:5, servings:3, desc:'After-school snack in five minutes.', items:[['yogurt',350],['apple',150],['banana',120],['walnuts',25],['honey',10]], steps:['Divide yogurt between bowls.','Top with chopped apple, banana and walnuts.','Drizzle with honey.'] },
    { id:'s11', title:'Potato & pea frittata', cat:'Lunch', mins:30, servings:4, desc:'A Slovenian fritaja; good warm or packed cold for lunch.', items:[['potato',350],['egg',350],['peas',150],['onion',100],['cheese',40],['oliveoil',10],['salt',2]], steps:['Fry sliced potatoes and onion in the oil until tender.','Add peas and the beaten eggs, top with grated cheese.','Cook on low with a lid until set.'] },
    { id:'s12', title:'Avocado & egg toast', cat:'Lunch', mins:10, servings:2, desc:'Quick lunch for the adults.', items:[['bread',140],['avocado',140],['egg',100],['tomato',120]], steps:['Toast the bread.','Mash avocado on top.','Add a sliced boiled egg and tomato.'] },
    { id:'s13', title:'Apple-oat muffins', cat:'Snack', mins:35, servings:12, desc:'A weekend treat. Lower score than the rest, which is fine now and then.', items:[['flour',150],['oats',80],['apple',200],['egg',100],['milk',120],['butter',60],['sugar',70]], steps:['Mix the dry ingredients.','Whisk egg, milk and melted butter; fold in with the grated apple.','Bake in muffin cups at 180 °C for 22 minutes.'] },
  ];

  root.NV = { F, ING, POS, LIM, TYPES, MICROS, STARTERS, totals, recipeScore, grade, nrf };
})(typeof window !== 'undefined' ? window : globalThis);
