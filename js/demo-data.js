// Demo community: example families, starter-recipe authors and posts (shown when 'Demo community' is on)

// which family posted which starter recipe; anything not listed belongs to the Nouravie kitchen
const STARTER_BY={
 s3:'novak', s6:'kovac', s9:'kovac', s7:'horvat', s10:'lea', s11:'mira', s13:'mira', s12:'zupan',
 s14:'horvat', s15:'pirc', s16:'mira', s17:'vidmar', s19:'bergant', s20:'kos',
 s21:'kovac', s22:'pirc', s23:'lea', s25:'zupan', s26:'pirc', s27:'kos',
 s28:'bergant', s30:'horvat', s31:'kovac', s32:'pirc', s33:'zupan', s35:'kovac',
 s36:'bergant', s37:'vidmar', s39:'novak', s40:'bergant', s41:'pirc', s43:'novak',
 s45:'mira', s47:'kos', s48:'kos', s49:'vidmar'
};
const BASE_LIKES={
 s1:86,s2:41,s3:203,s4:157,s5:98,s6:122,s7:64,s8:176,s9:71,s10:39,s11:312,s12:27,s13:145,
 s14:118,s15:164,s16:93,s17:58,s18:81,s19:44,s20:67,s21:129,s22:102,s23:76,s24:88,s25:191,
 s26:53,s27:62,s28:97,s29:84,s30:211,s31:168,s32:49,s33:113,s34:142,s35:79,s36:134,s37:91,
 s38:126,s39:187,s40:233,s41:72,s42:154,s43:198,s44:61,s45:177,s46:38,s47:69,s48:46,s49:83,s50:57
};
const DEMO={
 novak:{name:'The Novaks',bio:'Two parents, three kids, one grandma, one dog. Batch-cooking Sundays.',color:'#d4824f',followers:214,following:38,members:[['Vera','adult','gp',68],['Maja','adult','parent',39],['Luka','adult','parent',41],['Ela','child','child',9],['Jan','child','child',7],['Zala','toddler','child',3]]},
 mira:{name:'Grandma Mira',bio:'Grandma cooking for the grandkids every Wednesday.',color:'#5e9e45',followers:892,following:12,members:[['Mira','adult','gp',71],['Tine','child','gc',10],['Pia','child','gc',6]]},
 kovac:{name:'Kovac family',bio:'Vegetarian household. Lentils are a personality.',color:'#3f7fbf',followers:157,following:64,members:[['Tina','adult','parent',44],['Rok','adult','parent',46],['Vid','teen','child',15],['Lara','child','child',8]]},
 lea:{name:'Lea & Matic',bio:'Expecting baby number two; keeping the folate up.',color:'#b5527a',followers:96,following:120,members:[['Lea','pregnancy','parent',32],['Matic','adult','parent',34],['Nik','toddler','child',2]]},
 horvat:{name:'Horvat crew',bio:'Two teen footballers; protein is the love language.',color:'#7a5ab8',followers:311,following:45,members:[['Sara','adult','parent',45],['Marko','adult','parent',47],['Tim','teen','child',16],['Gal','teen','child',14]]},
 zupan:{name:'Zupan home',bio:'Four generations under one roof, and a nut-free kitchen.',color:'#2a9d8f',followers:78,following:51,members:[['Ivanka','adult','ggp',91],['Stane','adult','gp',66],['Mojca','adult','gp',63],['Nina','adult','parent',38],['Blaz','adult','parent',40],['Ajda','child','child',8],['Maks','toddler','child',3]]},
 pirc:{name:'Pirc household',bio:'Dad cooks, the kids plate up. Fish twice a week, without fail.',color:'#1f7a56',followers:143,following:29,members:[['Andrej','adult','parent',43],['Katja','adult','parent',41],['Nejc','teen','child',13],['Iza','child','child',9]]},
 bergant:{name:'Bergant & Nana',bio:'Nana moved in last spring. Three generations, one small kitchen.',color:'#c4483a',followers:267,following:71,members:[['Nana','adult','ggp',77],['Urska','adult','parent',36],['Jure','adult','parent',39],['Taj','toddler','child',2]]},
 kos:{name:'Kos allotment',bio:'Everything from the garden out the back. If it is in season, it is on the table.',color:'#8a6d3b',followers:188,following:52,members:[['Metka','adult','parent',48],['Bojan','adult','parent',50],['Ana','teen','child',17],['Peter','teen','child',15],['Nika','child','child',10]]},
 vidmar:{name:'Vidmar four',bio:'A night-shift nurse and a chef. We eat at strange hours.',color:'#e3b54a',followers:94,following:33,members:[['Spela','adult','parent',34],['Rok','adult','parent',35],['Mila','child','child',6],['Zan','toddler','child',3]]}
};
const DEMO_POSTS=[
 ['novak','s4','Lentil bolognese night. The kids asked for seconds, which never happens.',2,23],
 ['vidmar','s37','Prawns and courgette, done before the night shift. Twenty minutes flat.',4,19],
 ['mira','s11','Wednesday fritaja for the grandkids, straight from the pan.',5,41],
 ['pirc','s26','Mackerel on rye. Iza decided she likes fish today. We are not questioning it.',7,26],
 ['horvat','s7','Post-training rice bowls, round two.',9,18],
 ['kos','s48','Barley and mushrooms from the allotment. Soup weather has arrived.',12,34],
 ['bergant','s40','Nana took over the sauerkraut. Nobody argued.',16,52],
 ['lea','s10','Folate-friendly snack while the toddler naps.',20,15],
 ['kovac','s6','Chickpea curry, mild for Lara and with chilli for us.',27,33],
 ['zupan',null,'Tried a sunflower-seed butter in the pancakes instead of peanut butter. Works great for nut-free!',34,12],
 ['pirc','s32','A tin of sardines, a lemon, dinner. Costs almost nothing.',38,21],
 ['novak','s1','Overnight oats prepped for the whole week.',50,29],
 ['kos','s27','Beetroot the size of a fist this year. Salad for days.',56,17],
 ['horvat','s14','Skyr before training. Gal gets through two of these.',61,24],
 ['bergant','s28','Barley risotto. Took an hour and was worth every minute.',68,39],
 ['mira','s13','Muffins for the weekend. A treat now and then is fine.',75,57],
 ['vidmar','s17','Cottage cheese toast at 6am. Breakfast of the chronically tired.',82,13],
 ['kovac','s35','Tempeh finally converted Vid. Only took three years.',96,45],
 ['lea','s24','Pumpkin soup, blended smooth so Nik cannot pick anything out.',110,28],
 ['novak','s43','Energy balls for the lunchboxes. Zala helped, so they are all different sizes.',128,36]
].map(([by,rid,text,h,likes],i)=>({id:'dp'+i,by,rid,text,t:Date.now()-h*36e5,base:likes,demo:true}));

const PAL=['#d4824f','#e3b54a','#5e9e45','#3f7fbf','#b5527a','#7a5ab8','#2a9d8f','#c4483a','#8a6d3b','#4c8b3f'];
