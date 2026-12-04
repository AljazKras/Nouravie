/* Nouravie core: ingredient data, nutrient targets and the scoring model.
   Values per 100 g, approximate (USDA FoodData Central-style averages). */
(function (root) {
  const F = ['kcal','prot','carb','fat','fib','sug','sat','na','fe','ca','vc','va','fol','k','mg','b12','zn'];
  // id, name, group, colour, then the fields above
  const RAW = [
    ['oats','Rolled oats','grain','#d9b77e',389,16.9,66.3,6.9,10.6,1,1.2,2,4.7,54,0,0,56,429,177,0,4],
    ['muesli','Muesli, no added sugar','grain','#c9a877',352,9.7,60,5.9,7.8,12,1,60,4,60,1,0,40,400,90,0,2.5],
    ['cornflakes','Cornflakes, fortified','grain','#e8b84b',357,7.5,84,0.4,3,8,0.1,729,28,7,22,180,200,110,12,2,0.4],
    ['brownrice','Brown rice, cooked','grain','#c9a46b',112,2.3,23.5,0.8,1.8,0.4,0.2,5,0.4,10,0,0,4,43,39,0,0.6],
    ['whiterice','White rice, cooked','grain','#efe7d6',130,2.7,28,0.3,0.4,0.1,0.1,1,0.2,10,0,0,3,35,12,0,0.5],
    ['wwpasta','Wholewheat pasta, cooked','grain','#c8995a',149,5.8,30,1.7,3.9,0.8,0.3,4,1.7,13,0,0,5,96,54,0,1],
    ['pasta','Pasta, cooked','grain','#eddfbe',158,5.8,31,0.9,1.8,0.6,0.2,1,1.3,7,0,0,7,44,18,0,0.5],
    ['quinoa','Quinoa, cooked','grain','#e3cf9c',120,4.4,21.3,1.9,2.8,0.9,0.2,7,1.5,17,0,0,42,172,64,0,1.1],
    ['buckwheat','Buckwheat, cooked','grain','#a9876a',92,3.4,19.9,0.6,2.7,0.9,0.1,4,0.8,7,0,0,14,88,51,0,0.6],
    ['barley','Pearl barley, cooked','grain','#d6c396',123,2.3,28.2,0.4,3.8,0.3,0.1,3,1.3,11,0,0,16,93,22,0,0.8],
    ['bulgur','Bulgur, cooked','grain','#cdb485',83,3.1,18.6,0.2,4.5,0.1,0,5,1,10,0,0,18,68,32,0,0.6],
    ['couscous','Couscous, cooked','grain','#e9dcb8',112,3.8,23.2,0.2,1.4,0.1,0,5,0.4,8,0,0,15,58,8,0,0.3],
    ['polenta','Polenta, cooked','grain','#f0c94e',85,2,18,0.4,1,0.2,0.1,4,0.4,3,0,5,12,35,18,0,0.3],
    ['bread','Wholegrain bread','grain','#a8743e',247,13,41,3.4,7,6,0.7,450,2.5,107,0,0,42,248,82,0,1.8],
    ['whitebread','White bread','grain','#f0e3c9',265,9,49,3.2,2.7,5,0.7,490,3.6,144,0,0,85,115,23,0,0.7],
    ['ryebread','Rye bread','grain','#8c5f3c',259,8.5,48,3.3,5.8,3.9,0.6,603,2.8,73,0.4,0,61,166,40,0,1.2],
    ['pita','Wholemeal pita','grain','#dcc18d',275,9.1,55.7,1.2,2.2,1.2,0.2,536,2.5,86,0,0,120,120,26,0,0.8],
    ['tortilla','Wheat tortilla','grain','#ecd9b2',306,8.2,51,7.7,3.1,2.5,2,630,3.4,150,0,0,55,140,27,0,0.6],
    ['flour','White flour','grain','#f3ecdf',364,10.3,76,1,2.7,0.3,0.2,2,1.2,15,0,0,26,107,22,0,0.7],
    ['wwflour','Wholemeal flour','grain','#c3a070',340,13.2,72,2.5,10.7,0.4,0.4,2,3.6,34,0,0,44,363,137,0,2.6],
    ['potato','Potato, boiled','veg','#e8cf8a',87,1.9,20,0.1,1.8,0.9,0,4,0.3,5,13,0,10,379,22,0,0.3],
    ['sweetpotato','Sweet potato, baked','veg','#e0863e',90,2,20.7,0.2,3.3,6.5,0,36,0.7,38,19.6,961,6,475,27,0,0.3],
    ['spinach','Spinach','veg','#2f6b3a',23,2.9,3.6,0.4,2.2,0.4,0.1,79,2.7,99,28,469,194,558,79,0,0.5],
    ['kale','Kale','veg','#2b6b35',49,4.3,8.8,0.9,3.6,2.3,0.1,38,1.5,150,120,500,141,491,47,0,0.6],
    ['lettuce','Lettuce','veg','#7fb84d',15,1.4,2.9,0.2,1.3,0.8,0,28,0.9,36,9.2,370,38,194,13,0,0.2],
    ['broccoli','Broccoli','veg','#4c8b3f',34,2.8,6.6,0.4,2.6,1.7,0,33,0.7,47,89,31,63,316,21,0,0.4],
    ['cauliflower','Cauliflower','veg','#eee6cf',25,1.9,5,0.3,2,1.9,0.1,30,0.4,22,48,0,57,299,15,0,0.3],
    ['cabbage','White cabbage','veg','#d7e2b6',25,1.3,5.8,0.1,2.5,3.2,0,18,0.5,40,36.6,5,43,170,12,0,0.2],
    ['sauerkraut','Sauerkraut','veg','#e2dfb8',19,0.9,4.3,0.1,2.9,1.8,0,661,1.5,30,14.7,1,24,170,13,0,0.2],
    ['carrot','Carrot','veg','#ec8a2e',41,0.9,9.6,0.2,2.8,4.7,0,69,0.3,33,5.9,835,19,320,12,0,0.2],
    ['beetroot','Beetroot','veg','#8e2f54',43,1.6,9.6,0.2,2.8,6.8,0,78,0.8,16,4.9,2,109,325,23,0,0.4],
    ['tomato','Tomato','veg','#d9472f',18,0.9,3.9,0.2,1.2,2.6,0,5,0.3,10,13.7,42,15,237,11,0,0.2],
    ['passata','Tomato passata','veg','#b9302a',32,1.6,7,0.2,1.5,4.5,0,230,1.3,30,9,30,9,290,20,0,0.3],
    ['tomatopaste','Tomato paste','veg','#8f2118',82,4.3,18.9,0.5,4.1,12.2,0.1,59,3,36,21.9,75,21,1014,42,0,0.6],
    ['pepper','Red bell pepper','veg','#d63a2a',31,1,6,0.3,2.1,4.2,0,4,0.4,7,128,157,46,211,12,0,0.3],
    ['onion','Onion','veg','#e9d6b8',40,1.1,9.3,0.1,1.7,4.2,0,4,0.2,23,7.4,0,19,146,10,0,0.2],
    ['springonion','Spring onion','veg','#9bc45a',32,1.8,7.3,0.2,2.6,2.3,0,16,1.5,72,18.8,50,64,276,20,0,0.4],
    ['leek','Leek','veg','#b9d08a',61,1.5,14.2,0.3,1.8,3.9,0,20,2.1,59,12,83,64,180,28,0,0.1],
    ['garlic','Garlic','veg','#f4ead2',149,6.4,33,0.5,2.1,1,0.1,17,1.7,181,31,0,3,401,25,0,1.2],
    ['zucchini','Courgette','veg','#7fa44a',17,1.2,3.1,0.3,1,2.5,0.1,8,0.4,16,17.9,10,24,261,18,0,0.3],
    ['aubergine','Aubergine','veg','#5b3a6b',25,1,5.9,0.2,3,3.5,0,2,0.2,9,2.2,1,22,229,14,0,0.2],
    ['pumpkin','Pumpkin','veg','#dd7b24',26,1,6.5,0.1,0.5,2.8,0.1,1,0.8,21,9,426,16,340,12,0,0.3],
    ['mushroom','Mushrooms','veg','#c9b291',22,3.1,3.3,0.3,1,2,0,5,0.5,3,2.1,0,17,318,9,0,0.5],
    ['cucumber','Cucumber','veg','#99c45e',15,0.7,3.6,0.1,0.5,1.7,0,2,0.3,16,2.8,5,7,147,13,0,0.2],
    ['greenbeans','Green beans','veg','#5f9440',31,1.8,7,0.1,2.7,3.3,0,6,1,37,12.2,35,33,211,25,0,0.2],
    ['asparagus','Asparagus','veg','#6ba04a',20,2.2,3.9,0.1,2.1,1.9,0,2,2.1,24,5.6,38,52,202,14,0,0.5],
    ['corn','Sweetcorn','veg','#f2c53d',86,3.2,19,1.2,2.7,3.2,0.2,15,0.5,2,6.8,9,42,270,37,0,0.5],
    ['celery','Celery','veg','#b7cf7a',16,0.7,3,0.2,1.6,1.3,0,80,0.2,40,3.1,22,36,260,11,0,0.1],
    ['peas','Green peas','legume','#6fb04a',81,5.4,14.5,0.4,5.1,5.7,0.1,5,1.5,25,40,38,65,244,33,0,1.2],
    ['lentils','Lentils, cooked','legume','#9a5b34',116,9,20,0.4,7.9,1.8,0.1,2,3.3,19,1.5,0,181,369,36,0,1.3],
    ['redlentils','Red lentils, cooked','legume','#d4703a',110,8.6,19,0.4,5.5,1.5,0.1,3,2.6,15,1,0,90,300,32,0,1.2],
    ['chickpeas','Chickpeas, cooked','legume','#d7aa63',164,8.9,27.4,2.6,7.6,4.8,0.3,7,2.9,49,1.3,1,172,291,48,0,1.5],
    ['beans','Kidney beans, cooked','legume','#8e3a31',127,8.7,22.8,0.5,6.4,0.3,0.1,1,2.9,35,1.2,0,130,405,45,0,1],
    ['blackbeans','Black beans, cooked','legume','#36323a',132,8.9,23.7,0.5,8.7,0.3,0.1,1,2.1,27,0,0,149,355,70,0,1.1],
    ['whitebeans','White beans, cooked','legume','#ece2c8',139,9.7,25.1,0.4,6.3,0.3,0.1,6,3.7,90,0,0,81,561,63,0,1.1],
    ['edamame','Edamame','legume','#8bbf4a',121,11.9,8.9,5.2,5.2,2.2,0.6,6,2.3,63,6.1,9,311,436,64,0,1.3],
    ['tofu','Tofu, firm','legume','#f1e6c8',144,17.3,2.8,8.7,2.3,0.6,1.3,14,2.7,683,0.2,0,29,237,58,0,1.6],
    ['tempeh','Tempeh','legume','#d8c79a',192,20.3,7.6,10.8,0,0,2.2,9,2.7,111,0,0,24,412,81,0.1,1.1],
    ['hummus','Hummus','legume','#ddc48d',166,7.9,14.3,9.6,6,0.3,1.4,379,2.4,38,0,1,83,228,71,0,1.8],
    ['avocado','Avocado','fruit','#7a9a3a',160,2,8.5,14.7,6.7,0.7,2.1,7,0.6,12,10,7,81,485,29,0,0.6],
    ['banana','Banana','fruit','#f2d24b',89,1.1,22.8,0.3,2.6,12.2,0.1,1,0.3,5,8.7,3,20,358,27,0,0.2],
    ['apple','Apple','fruit','#c9443c',52,0.3,13.8,0.2,2.4,10.4,0,1,0.1,6,4.6,3,3,107,5,0,0],
    ['pear','Pear','fruit','#c2cc6a',57,0.4,15.2,0.1,3.1,9.8,0,1,0.2,9,4.3,1,7,116,7,0,0.1],
    ['orange','Orange','fruit','#ef8c1c',47,0.9,11.8,0.1,2.4,9.4,0,0,0.1,40,53.2,11,30,181,10,0,0.1],
    ['lemon','Lemon','fruit','#f3de4a',29,1.1,9.3,0.3,2.8,2.5,0,2,0.6,26,53,1,11,138,8,0,0.1],
    ['peach','Peach','fruit','#f0a35c',39,0.9,9.5,0.3,1.5,8.4,0,0,0.3,6,6.6,16,4,190,9,0,0.2],
    ['grapes','Grapes','fruit','#6b4a7a',69,0.7,18.1,0.2,0.9,15.5,0.1,2,0.4,10,10.8,3,2,191,7,0,0.1],
    ['kiwi','Kiwi','fruit','#8bb04a',61,1.1,14.7,0.5,3,9,0,3,0.3,34,92.7,4,25,312,17,0,0.1],
    ['mango','Mango','fruit','#f0a627',60,0.8,15,0.4,1.6,13.7,0.1,1,0.2,11,36.4,54,43,168,10,0,0.1],
    ['blueberries','Blueberries','fruit','#3f4f9a',57,0.7,14.5,0.3,2.4,10,0,1,0.3,6,9.7,3,6,77,6,0,0.2],
    ['strawberries','Strawberries','fruit','#d93a4e',32,0.7,7.7,0.3,2,4.9,0,1,0.4,16,58.8,1,24,153,13,0,0.1],
    ['raspberries','Raspberries','fruit','#c0335a',52,1.2,11.9,0.7,6.5,4.4,0,1,0.7,25,26.2,2,21,151,22,0,0.4],
    ['frozenberries','Frozen mixed berries','fruit','#8c3a6b',45,0.8,11,0.3,3.5,7,0,2,0.5,20,25,3,15,110,12,0,0.2],
    ['raisins','Raisins','fruit','#6b4a2f',299,3.1,79.2,0.5,3.7,59.2,0.1,11,1.9,50,2.3,0,5,749,32,0,0.2],
    ['driedapricot','Dried apricots','fruit','#e07b2a',241,3.4,62.6,0.5,7.3,53.4,0,10,2.7,55,1,180,10,1162,32,0,0.4],
    ['chicken','Chicken breast, cooked','animal','#e8c39a',165,31,0,3.6,0,0,1,74,1,15,0,6,4,256,29,0.3,1],
    ['chickenthigh','Chicken thigh, cooked','animal','#d3a070',209,26,0,11,0,0,3,88,1.3,12,0,0,8,230,23,0.7,2.1],
    ['turkey','Turkey breast, cooked','animal','#e3c7a3',135,29,0,1.7,0,0,0.5,60,1.2,12,0,0,6,300,28,0.4,1.7],
    ['minceturkey','Turkey mince, cooked','animal','#dcb892',176,22,0,9,0,0,2.4,70,1.6,21,0,0,7,270,25,0.9,2.6],
    ['beef','Lean beef mince, cooked','animal','#8c3b2c',250,26,0,15,0,0,6,72,2.6,18,0,0,9,318,21,2.6,6.3],
    ['pork','Pork loin, cooked','animal','#d99a8a',242,27,0,14,0,0,5,62,0.9,19,0.6,2,0,423,28,0.7,2.4],
    ['ham','Cooked ham','animal','#e79a9a',145,21,1.5,6,0,1,2,1200,0.9,10,0,0,3,287,22,0.6,2],
    ['bacon','Bacon','animal','#b9503f',541,37,1.4,42,0,0,14,1717,1.4,11,0,0,0,565,33,0.9,3.5],
    ['sausage','Pork sausage','animal','#a8503c',301,12,3,27,0,1,10,900,1,15,0,0,4,250,15,1,1.8],
    ['egg','Egg','animal','#f6c844',143,12.6,0.7,9.5,0,0.4,3.1,142,1.8,56,0,160,47,138,12,0.9,1.3],
    ['salmon','Salmon, cooked','fish','#ee8f6a',206,22,0,12,0,0,2.5,61,0.3,15,0,15,26,384,30,3.2,0.4],
    ['trout','Trout, cooked','fish','#e59a84',148,21,0,6.6,0,0,1.9,52,0.3,43,2.4,17,12,375,28,4.5,0.7],
    ['cod','Cod, cooked','fish','#f2ead8',105,23,0,0.9,0,0,0.2,78,0.4,18,1,12,8,244,36,1.1,0.5],
    ['mackerel','Mackerel','fish','#6d8294',262,24,0,18,0,0,4.2,83,1.6,15,0.4,54,1,341,60,19,0.9],
    ['sardines','Sardines, tinned','fish','#9aa3a8',208,25,0,11.5,0,0,1.5,307,2.9,382,0,32,10,397,39,8.9,1.3],
    ['tuna','Tuna, tinned in water','fish','#c9b9a0',116,26,0,0.8,0,0,0.2,247,1.3,11,0,16,2,237,33,2.2,0.6],
    ['prawns','Prawns, cooked','fish','#f0a08a',99,24,0.2,0.3,0,0,0.1,111,0.5,70,0,54,19,259,39,1.1,1.6],
    ['yogurt','Greek yogurt, 2%','dairy','#f7f3ea',73,10,3.9,2,0,3.6,1.3,34,0.1,115,0,10,7,141,11,0.8,0.5],
    ['skyr','Skyr, plain','dairy','#fbf7ee',63,11,4,0.2,0,4,0.1,50,0,150,0,2,8,160,12,0.4,0.5],
    ['kefir','Kefir','dairy','#f6f2e6',55,3.3,4.5,2.5,0,4.5,1.5,40,0,120,0.2,30,5,150,12,0.3,0.4],
    ['cottage','Cottage cheese','dairy','#fbf8f2',98,11,3.4,4.3,0,2.7,1.7,364,0.1,83,0,37,12,104,8,0.4,0.4],
    ['milk','Milk, 1.5%','dairy','#fbf8f0',47,3.4,4.9,1.5,0,4.9,1,44,0,120,1,20,5,150,11,0.4,0.4],
    ['oatmilk','Oat drink, fortified','dairy','#eee3cd',45,0.3,6.7,1.5,0.8,4,0.2,50,0.1,120,0,0,0,40,9,0.4,0.1],
    ['soymilk','Soy drink, fortified','dairy','#efe7d2',43,3.3,1.8,1.8,0.5,0.9,0.3,39,0.4,123,0,60,9,118,15,0.4,0.3],
    ['cheese','Hard cheese','dairy','#f0c04a',403,25,1.3,33,0,0.5,21,621,0.7,721,0,265,18,98,28,1.1,3.1],
    ['mozzarella','Mozzarella','dairy','#f8f4e8',280,22,2.2,22,0,1,13,627,0.4,505,0,174,7,76,20,2.3,2.9],
    ['feta','Feta','dairy','#f5f1e6',264,14.2,3.9,21.3,0,4.1,14.9,1116,0.7,493,0,125,32,62,19,1.7,2.9],
    ['cream','Double cream','dairy','#fdfaf2',292,2.1,3,30,0,3,19,38,0,80,0.8,280,6,120,9,0.2,0.3],
    ['walnuts','Walnuts','nuts','#a77a4a',654,15.2,13.7,65.2,6.7,2.6,6.1,2,2.9,98,1.3,1,98,441,158,0,3.1],
    ['almonds','Almonds','nuts','#c99a6a',579,21.2,21.6,49.9,12.5,4.4,3.8,1,3.7,269,0,0,44,733,270,0,3.1],
    ['hazelnuts','Hazelnuts','nuts','#8f6440',628,15,16.7,60.8,9.7,4.3,4.5,0,4.7,114,6.3,1,113,680,163,0,2.5],
    ['cashews','Cashews','nuts','#e0c491',553,18.2,30.2,43.8,3.3,5.9,7.8,12,6.7,37,0.5,0,25,660,292,0,5.8],
    ['pb','Peanut butter','nuts','#b9773a',588,25,20,50,6,9,10,17,1.9,43,0,0,87,649,154,0,2.9],
    ['tahini','Tahini','nuts','#dcc79a',595,17,21.2,53.8,9.3,0.5,7.6,115,8.9,426,0,1,98,414,95,0,4.6],
    ['sunflowerseeds','Sunflower seeds','nuts','#8c7a52',584,20.8,20,51.5,8.6,2.6,4.5,9,5.2,78,1.4,3,227,645,325,0,5],
    ['pumpkinseeds','Pumpkin seeds','nuts','#6f8a3a',559,30.2,10.7,49,6,1.4,8.7,7,8.8,46,1.9,1,58,809,592,0,7.8],
    ['chia','Chia seeds','nuts','#4a4038',486,16.5,42.1,30.7,34.4,0,3.3,16,7.7,631,1.6,0,49,407,335,0,4.6],
    ['flaxseed','Ground flaxseed','nuts','#9a7347',534,18.3,28.9,42.2,27.3,1.6,3.7,30,5.7,255,0.6,0,87,813,392,0,4.3],
    ['sesame','Sesame seeds','nuts','#e2d2b0',573,17.7,23.4,49.7,11.8,0.3,7,11,14.6,975,0,0,97,468,351,0,7.8],
    ['oliveoil','Olive oil','fat','#c7b23c',884,0,0,100,0,0,14,2,0.6,1,0,0,0,1,0,0,0],
    ['rapeseedoil','Rapeseed oil','fat','#e8d86a',884,0,0,100,0,0,7.4,0,0,0,0,0,0,0,0,0,0],
    ['butter','Butter','fat','#f4dc8a',717,0.9,0.1,81,0,0.1,51,11,0,24,0,684,3,24,2,0.2,0.1],
    ['coconutmilk','Coconut milk','fat','#f6f1e4',197,2,2.8,21,0,2.8,18,13,3.3,18,1,0,14,220,46,0,0.6],
    ['olives','Olives','fat','#5d6b3a',115,0.8,6,10.7,3.2,0,1.4,1556,3.3,88,0,20,3,8,4,0,0.2],
    ['honey','Honey','sweet','#e3a72f',304,0.3,82,0,0.2,82,0,4,0.4,6,0.5,0,2,52,2,0,0.2],
    ['sugar','Sugar','sweet','#fbfaf7',387,0,100,0,0,100,0,1,0,1,0,0,0,2,0,0,0],
    ['maple','Maple syrup','sweet','#b5702a',260,0,67,0.1,0,60.4,0,12,0.1,102,0,0,0,212,21,0,1.5],
    ['jam','Fruit jam','sweet','#c0334a',278,0.4,69,0.1,1.1,49,0,32,0.5,20,8.8,2,7,77,7,0,0.1],
    ['darkchoc','Dark chocolate 70%','sweet','#4a2f26',546,4.9,61,31,7,48,18.6,24,8,56,0,2,12,559,146,0,3.3],
    ['salt','Salt','condiment','#ffffff',0,0,0,0,0,0,0,38758,0,24,0,0,0,8,1,0,0],
    ['soysauce','Soy sauce','condiment','#43281c',53,8.1,4.9,0.6,0.8,0.4,0,5493,1.9,20,0,0,14,212,43,0,0.5],
    ['mustard','Mustard','condiment','#d8b63a',66,3.7,5.8,3.3,3.3,2.9,0.2,1135,1.5,58,1.5,3,8,152,48,0,0.6],
    ['vinegar','Vinegar','condiment','#d8c9a8',21,0,0.9,0,0,0.4,0,5,0.2,7,0,0,0,73,5,0,0],
    ['basil','Fresh basil','herb','#3f7a38',23,3.2,2.7,0.6,1.6,0.3,0,4,3.2,177,18,264,68,295,64,0,0.8],
    ['parsley','Fresh parsley','herb','#49883a',36,3,6.3,0.8,3.3,0.9,0.1,56,6.2,138,133,421,152,554,50,0,1.1],
    ['curry','Curry powder','herb','#c98a1e',325,14,58,14,53,2.8,2.2,52,29.6,478,11.4,49,154,1543,254,0,4.1],
    ['paprika','Paprika','herb','#c0392b',282,14.1,54,12.9,34.9,10.3,2.1,68,21.1,229,0.9,2463,49,2280,178,0,4.3],
    ['yeastflakes','Nutritional yeast','herb','#e0c04a',325,51,36,5,27,5,0.9,50,5,30,0,0,1000,2000,200,40,8],
  ];
  const ING = {};
  RAW.forEach(r => { const o = { id: r[0], name: r[1], group: r[2], color: r[3] }; F.forEach((f, i) => o[f] = r[4 + i]); ING[o.id] = o; });

  // Shelf names for each ingredient group, used by the fridge and the basket
  const GROUPS = { veg:'Vegetables', fruit:'Fruit', legume:'Legumes, beans & tofu', grain:'Grains & bread',
    animal:'Meat & eggs', fish:'Fish & seafood', dairy:'Dairy & alternatives', nuts:'Nuts & seeds',
    fat:'Oils & fats', sweet:'Sweet things', herb:'Herbs & spices', condiment:'Store cupboard' };
  // groups that count towards a recipe's variety bonus
  const WHOLE = ['veg','fruit','legume','grain','nuts'];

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
    const groups = new Set(valid.filter(it => it.g >= 20).map(it => ING[it.id].group).filter(g => WHOLE.includes(g)));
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

  { id:'s14', title:'Skyr bowl with berries & pumpkin seeds', cat:'Breakfast', mins:5, servings:2, desc:'High protein, five minutes, no cooking. Frozen berries work all year.', items:[['skyr',300],['frozenberries',150],['pumpkinseeds',20],['honey',10]], steps:['Spoon the skyr into two bowls.','Warm the berries for a minute, or let them thaw, and spoon over.','Scatter pumpkin seeds and trickle over the honey.'] },
  { id:'s15', title:'Shakshuka', cat:'Breakfast', mins:25, servings:3, desc:'Eggs poached in a smoky pepper and tomato sauce. One pan, bread to mop it up.', items:[['egg',300],['passata',400],['pepper',200],['onion',120],['garlic',10],['oliveoil',15],['paprika',4],['bread',150]], steps:['Soften the sliced onion, pepper and garlic in the oil, 8 minutes.','Stir in paprika and passata and simmer until thick.','Make wells, crack in the eggs, cover and cook until just set.','Serve straight from the pan with bread.'] },
  { id:'s16', title:'Apple & cinnamon porridge', cat:'Breakfast', mins:12, servings:2, desc:'Grated apple melts into the oats, so it needs no sugar.', items:[['oats',90],['milk',350],['apple',160],['walnuts',20],['raisins',20]], steps:['Simmer oats and milk with the grated apple, stirring, for 6 minutes.','Rest off the heat for 2 minutes to thicken.','Top with walnuts and raisins.'] },
  { id:'s17', title:'Cottage cheese toast with tomato', cat:'Breakfast', mins:6, servings:2, desc:'The fastest high-protein breakfast in the box.', items:[['bread',120],['cottage',150],['tomato',150],['oliveoil',5],['parsley',5]], steps:['Toast the bread.','Spread thickly with cottage cheese.','Top with sliced tomato, a little oil and torn parsley.'] },
  { id:'s18', title:'Chia pudding with mango', cat:'Breakfast', mins:10, servings:2, desc:'Stir it before bed. Enormous amounts of fibre and calcium.', items:[['chia',40],['oatmilk',320],['mango',160],['almonds',15]], steps:['Whisk chia into the oat drink and leave 5 minutes.','Whisk again to break up clumps, then chill overnight.','Top with diced mango and chopped almonds.'] },
  { id:'s19', title:'Buckwheat porridge with pear', cat:'Breakfast', mins:20, servings:2, desc:'Nutty, naturally gluten-free, and a change from oats.', items:[['buckwheat',300],['milk',200],['walnuts',25],['honey',10],['pear',140]], steps:['Warm the cooked buckwheat with the milk until creamy.','Spoon into bowls.','Top with sliced pear, walnuts and honey.'] },
  { id:'s20', title:'Scrambled eggs with spinach on rye', cat:'Breakfast', mins:10, servings:2, desc:'Soft eggs, a handful of greens, dark bread underneath.', items:[['egg',200],['spinach',100],['ryebread',110],['butter',10]], steps:['Wilt the spinach in half the butter and set aside.','Scramble the eggs slowly in the rest of the butter.','Fold the spinach through and pile onto toasted rye.'] },
  { id:'s21', title:'Minestrone with white beans', cat:'Lunch', mins:35, servings:4, desc:'A whole vegetable drawer in one pot. Better on the second day.', items:[['whitebeans',300],['passata',300],['carrot',150],['celery',100],['onion',120],['zucchini',150],['pasta',120],['oliveoil',20],['garlic',8],['basil',10],['salt',3]], steps:['Soften onion, carrot and celery in the oil for 10 minutes.','Add garlic, passata, beans and 1 litre of water; simmer 15 minutes.','Add courgette and pasta and cook until the pasta is done.','Season and finish with torn basil.'] },
  { id:'s22', title:'Tuna & white bean salad', cat:'Lunch', mins:10, servings:2, desc:'Store-cupboard lunch with no cooking at all.', items:[['tuna',160],['whitebeans',240],['tomato',150],['springonion',40],['oliveoil',15],['lemon',20],['parsley',10]], steps:['Drain the tuna and beans and tip into a bowl.','Add chopped tomato, spring onion and parsley.','Dress with oil and lemon and fold together gently.'] },
  { id:'s23', title:'Hummus & roasted veg wrap', cat:'Lunch', mins:20, servings:2, desc:'Roast the vegetables once, eat them in wraps for two days.', items:[['tortilla',120],['hummus',120],['pepper',150],['zucchini',120],['spinach',40],['oliveoil',10]], steps:['Roast sliced pepper and courgette in the oil at 200 °C for 15 minutes.','Warm the tortillas and spread with hummus.','Fill with the roasted vegetables and spinach and roll up.'] },
  { id:'s24', title:'Pumpkin & red lentil soup', cat:'Lunch', mins:30, servings:4, desc:'Blended smooth so nobody picks out the vegetables.', items:[['pumpkin',600],['redlentils',200],['carrot',150],['onion',120],['garlic',10],['oliveoil',15],['curry',5],['salt',3]], steps:['Soften onion and garlic in the oil, then stir in the curry powder.','Add pumpkin, carrot, lentils and 1 litre of water; simmer 20 minutes.','Blend smooth and season.'] },
  { id:'s25', title:'Greek salad with feta', cat:'Lunch', mins:10, servings:3, desc:'No lettuce, no dressing to make: just good oil and ripe tomatoes.', items:[['cucumber',300],['tomato',350],['feta',120],['olives',60],['onion',60],['oliveoil',25],['basil',8]], steps:['Cut the cucumber and tomatoes into rough chunks.','Add thinly sliced onion and the olives.','Top with sliced feta, basil and a generous pour of oil.'] },
  { id:'s26', title:'Mackerel on rye with cucumber', cat:'Lunch', mins:8, servings:2, desc:'A week of omega-3s and B12 in one open sandwich.', items:[['ryebread',120],['mackerel',120],['cucumber',150],['lemon',15],['parsley',5]], steps:['Flake the mackerel over the rye bread.','Layer thin cucumber slices on top.','Squeeze over lemon and scatter with parsley.'] },
  { id:'s27', title:'Beetroot, walnut & feta salad', cat:'Lunch', mins:15, servings:3, desc:'Earthy, sweet and sharp all at once. Good with bread on the side.', items:[['beetroot',400],['walnuts',40],['feta',90],['lettuce',80],['oliveoil',20],['vinegar',10]], steps:['Dice the cooked beetroot and toss with oil and vinegar.','Pile onto the leaves.','Crumble over feta and scatter with toasted walnuts.'] },
  { id:'s28', title:'Barley & mushroom risotto', cat:'Dinner', mins:45, servings:4, desc:'Barley instead of rice: more fibre and it will not turn to mush.', items:[['barley',700],['mushroom',350],['onion',120],['garlic',10],['oliveoil',20],['cheese',50],['parsley',10],['salt',3]], steps:['Brown the mushrooms hard in half the oil; set aside.','Soften onion and garlic in the rest, stir in the barley.','Add hot stock a ladle at a time until creamy, 30 minutes.','Fold in the mushrooms, cheese and parsley.'] },
  { id:'s29', title:'Baked cod with potatoes & green beans', cat:'Dinner', mins:35, servings:4, desc:'Lean, light and on the table in one tray.', items:[['cod',500],['potato',600],['greenbeans',300],['oliveoil',20],['lemon',30],['garlic',8],['salt',3]], steps:['Roast sliced potatoes in oil at 200 °C for 20 minutes.','Add the beans, garlic and cod fillets with lemon.','Bake 12 minutes more, until the cod flakes.'] },
  { id:'s30', title:'Turkey meatballs in tomato sauce', cat:'Dinner', mins:35, servings:4, desc:'Lighter than beef and the children never notice.', items:[['minceturkey',500],['passata',500],['onion',100],['garlic',10],['egg',50],['bread',60],['oliveoil',15],['basil',10],['wwpasta',500],['salt',3]], steps:['Blitz the bread to crumbs and mix with turkey, egg and half the onion.','Roll into balls and brown in the oil.','Add the rest of the onion, garlic and passata; simmer 20 minutes.','Serve on pasta with torn basil.'] },
  { id:'s31', title:'Black bean & sweet potato chilli', cat:'Dinner', mins:40, servings:4, desc:'Smoky, filling and cheap. Doubles easily for the freezer.', items:[['blackbeans',480],['sweetpotato',500],['passata',400],['pepper',180],['onion',120],['garlic',10],['oliveoil',15],['paprika',6],['brownrice',500]], steps:['Soften onion, pepper and garlic in the oil.','Stir in paprika, then add sweet potato, beans and passata.','Simmer 25 minutes until the sweet potato is soft.','Serve over brown rice.'] },
  { id:'s32', title:'Sardine pasta with lemon & parsley', cat:'Dinner', mins:20, servings:3, desc:'A tin of sardines turned into dinner. Huge on calcium and B12.', items:[['wwpasta',450],['sardines',200],['garlic',10],['lemon',30],['parsley',20],['oliveoil',20],['salt',2]], steps:['Cook the pasta, keeping a cup of the water.','Warm garlic in the oil, add the sardines and break them up.','Toss with the pasta, lemon, parsley and a splash of pasta water.'] },
  { id:'s33', title:'Stuffed peppers with quinoa & feta', cat:'Dinner', mins:45, servings:4, desc:'Make the filling ahead; bake when everyone is home.', items:[['pepper',600],['quinoa',450],['feta',100],['tomato',200],['onion',100],['oliveoil',15],['parsley',10]], steps:['Halve and seed the peppers.','Mix quinoa with chopped tomato, softened onion, feta and parsley.','Fill the peppers, trickle with oil and bake at 190 °C for 30 minutes.'] },
  { id:'s34', title:'Chicken traybake with lemon', cat:'Dinner', mins:45, servings:4, desc:'Everything goes in raw and comes out done together.', items:[['chicken',500],['potato',500],['carrot',250],['zucchini',200],['lemon',40],['oliveoil',20],['garlic',10],['salt',3]], steps:['Toss potatoes and carrots in oil and roast 20 minutes at 200 °C.','Add chicken, courgette, garlic and lemon wedges.','Roast 25 minutes more until the chicken is cooked through.'] },
  { id:'s35', title:'Tempeh & broccoli stir-fry', cat:'Dinner', mins:25, servings:3, desc:'Fermented soy with real bite. Sesame on top at the end.', items:[['tempeh',300],['broccoli',350],['pepper',150],['carrot',120],['garlic',10],['soysauce',25],['rapeseedoil',15],['brownrice',450],['sesame',10]], steps:['Fry the sliced tempeh until browned on both sides.','Stir-fry the vegetables hard for 4 minutes with the garlic.','Return the tempeh, add soy sauce, and serve on rice with sesame.'] },
  { id:'s36', title:'Beef & barley stew', cat:'Dinner', mins:75, servings:4, desc:'Sunday food. Leave it alone on a low heat and it looks after itself.', items:[['beef',450],['barley',400],['carrot',250],['celery',120],['onion',150],['tomatopaste',40],['oliveoil',15],['salt',3]], steps:['Brown the beef in the oil in batches.','Add the vegetables and tomato paste and cook 5 minutes.','Cover with water, add barley and simmer gently for an hour.'] },
  { id:'s37', title:'Prawn & courgette pasta', cat:'Dinner', mins:20, servings:3, desc:'Weeknight fast and still feels like a treat.', items:[['prawns',300],['wwpasta',450],['zucchini',250],['garlic',10],['oliveoil',20],['lemon',20],['parsley',10],['salt',2]], steps:['Cook the pasta.','Fry grated courgette and garlic in the oil for 5 minutes.','Add the prawns for 2 minutes, then toss with pasta, lemon and parsley.'] },
  { id:'s38', title:'Cauliflower & chickpea curry', cat:'Dinner', mins:35, servings:4, desc:'Mild and creamy; the cauliflower soaks up all the sauce.', items:[['cauliflower',500],['chickpeas',400],['passata',300],['coconutmilk',200],['onion',120],['garlic',10],['curry',8],['rapeseedoil',15],['brownrice',500]], steps:['Fry onion and garlic, then the curry powder, for a minute.','Add cauliflower, chickpeas, passata and coconut milk.','Simmer 20 minutes and serve with rice.'] },
  { id:'s39', title:"Lentil shepherd's pie", cat:'Dinner', mins:55, servings:4, desc:'All the comfort, none of the mince. Good cold the next day too.', items:[['lentils',500],['potato',700],['carrot',200],['onion',120],['peas',150],['tomatopaste',40],['milk',80],['butter',25],['oliveoil',15],['salt',3]], steps:['Soften onion and carrot in the oil, add lentils and tomato paste.','Simmer 15 minutes, then stir in the peas.','Mash the boiled potatoes with milk and butter.','Spread the mash over the lentils and bake 25 minutes at 190 °C.'] },
  { id:'s40', title:'Sauerkraut, potato & sausage', cat:'Dinner', mins:40, servings:4, desc:'A winter plate from the old country. One pan, deeply savoury.', items:[['sauerkraut',450],['potato',600],['sausage',280],['onion',120],['oliveoil',15],['paprika',5]], steps:['Brown the sliced sausage, then set aside.','Soften the onion, add paprika, sauerkraut and potatoes with a little water.','Cover and cook 25 minutes, returning the sausage for the last 5.'] },
  { id:'s41', title:'Baked trout with new potatoes', cat:'Dinner', mins:35, servings:3, desc:'Whole fillets, herbs, butter. Hard to get wrong.', items:[['trout',450],['potato',500],['asparagus',200],['parsley',15],['lemon',30],['butter',20],['garlic',8]], steps:['Boil the potatoes until just tender.','Lay the trout on a tray with butter, garlic, lemon and parsley.','Bake at 200 °C for 12 minutes, adding the asparagus halfway.'] },
  { id:'s42', title:'Egg & vegetable muffins', cat:'Snack', mins:30, servings:6, desc:'Bake a tray on Sunday; grab them all week.', items:[['egg',400],['spinach',120],['pepper',120],['cheese',60],['milk',60]], steps:['Beat the eggs with the milk.','Stir in chopped spinach, pepper and grated cheese.','Pour into muffin cups and bake at 180 °C for 20 minutes.'] },
  { id:'s43', title:'Oat & peanut energy balls', cat:'Snack', mins:15, servings:10, desc:'No baking. The lunchbox filler that actually keeps them going.', items:[['oats',150],['pb',120],['raisins',80],['honey',40],['sunflowerseeds',30]], steps:['Mix everything in a bowl until it holds together.','Roll into walnut-sized balls.','Chill for an hour; they keep a week in the fridge.'] },
  { id:'s44', title:'Apple slices with peanut butter', cat:'Snack', mins:3, servings:2, desc:'The three-minute answer to "I am hungry".', items:[['apple',250],['pb',30],['sunflowerseeds',10]], steps:['Slice the apples into rounds.','Spread each with a little peanut butter.','Scatter with sunflower seeds.'] },
  { id:'s45', title:'Banana oat cookies', cat:'Snack', mins:25, servings:12, desc:'Three ingredients plus whatever you add. No added sugar at all.', items:[['banana',300],['oats',200],['raisins',60],['walnuts',40]], steps:['Mash the bananas and stir in the oats.','Fold in raisins and chopped walnuts.','Spoon onto a lined tray and bake at 180 °C for 15 minutes.'] },
  { id:'s46', title:'Fruit, nut & chocolate plate', cat:'Snack', mins:5, servings:4, desc:'A pudding that is mostly fruit and nuts, with real chocolate.', items:[['almonds',60],['driedapricot',80],['darkchoc',40],['orange',300]], steps:['Peel and segment the oranges.','Arrange with the apricots and almonds.','Break the chocolate over the top.'] },
  { id:'s47', title:'Tomato & white bean soup', cat:'Lunch', mins:25, servings:4, desc:'Pantry soup. Blend half of it to make it creamy without cream.', items:[['whitebeans',400],['passata',500],['carrot',150],['onion',120],['garlic',10],['oliveoil',20],['basil',10],['bread',160]], steps:['Soften onion, carrot and garlic in the oil.','Add passata, beans and 500 ml water; simmer 15 minutes.','Blend half, stir back in, and serve with bread and basil.'] },
  { id:'s48', title:'Mushroom & barley soup', cat:'Lunch', mins:40, servings:4, desc:'Thick enough to be dinner. Dried mushrooms deepen it further.', items:[['mushroom',400],['barley',400],['leek',150],['carrot',150],['celery',100],['oliveoil',15],['parsley',10],['salt',3]], steps:['Brown the mushrooms in the oil, then add leek, carrot and celery.','Add barley and 1.2 litres of water; simmer 25 minutes.','Season and finish with parsley.'] },
  { id:'s49', title:'Couscous salad with chickpeas', cat:'Lunch', mins:15, servings:3, desc:'Travels well: make it the night before for a packed lunch.', items:[['couscous',450],['chickpeas',300],['cucumber',150],['tomato',200],['parsley',20],['lemon',25],['oliveoil',20]], steps:['Fork through the cooked couscous to separate the grains.','Fold in chickpeas, diced cucumber, tomato and plenty of parsley.','Dress with lemon and oil and leave 10 minutes before eating.'] },
  { id:'s50', title:'Polenta with mushrooms', cat:'Dinner', mins:30, servings:3, desc:'Soft polenta under a pile of garlicky mushrooms.', items:[['polenta',600],['mushroom',300],['cheese',60],['butter',20],['garlic',8],['parsley',10],['salt',2]], steps:['Keep the polenta soft and loose with a little extra water.','Fry the mushrooms hard with garlic until browned.','Beat butter and cheese into the polenta and spoon the mushrooms on top.'] },
  ];

  root.NV = { F, ING, POS, LIM, TYPES, MICROS, STARTERS, GROUPS, WHOLE, totals, recipeScore, grade, nrf };
})(typeof window !== 'undefined' ? window : globalThis);
