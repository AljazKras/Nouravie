// ---------- weekly plan, Today, gradual habits, voice logging, cook reminders, stores ----------
/* Data kept in the tracker (localStorage / account):
   plan    { 'YYYY-MM-DD': [{id, meal, rid, cook, time, leftover, cooked, eaten}] }
   achieve { 'YYYY-MM-DD': { achievementKey: true } }
   habits  { mode:'beginner'|'advanced', goals:[{key, step, since}], history:[…], lastActive, weekOf }
   week    { busy, cook, cookTime }            last answers from the weekly planning
   shop    { store:'auto'|storeKey, mode:'store'|'delivery' }
   notify  { on, me }                          cook reminders on this device */

const MEALS3 = ['Breakfast','Lunch','Dinner'];
const MEAL_TIME = {Breakfast:'07:30', Lunch:'12:30', Dinner:'18:30'};
const PLAN = () => tracker.plan || (tracker.plan={});
const ACH = () => tracker.achieve || (tracker.achieve={});
const HAB = () => tracker.habits || (tracker.habits={mode:'beginner', goals:[], history:[], lastActive:Date.now(), weekOf:null});
const WEEK = () => tracker.week || (tracker.week={busy:'normal', cook:'', cookTime:'18:30'});
const SHOP = () => tracker.shop || (tracker.shop={store:'auto', mode:'store'});
const NOTI = () => tracker.notify || (tracker.notify={on:false, me:''});
const addDays = (d,n) => { const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const fromKey = k => new Date(k+'T12:00');
function weekStart(d){ const x=new Date(d); x.setHours(12,0,0,0); return addDays(x, -((x.getDay()+6)%7)); }   // Monday
const wkKey = d => dayKey(weekStart(d));
const fmtDay = (d,o={weekday:'short',day:'numeric',month:'short'}) => d.toLocaleDateString('en-GB',o);
const memById = id => tracker.members.find(m=>m.id===id);
const firstName = id => memById(id)?.name || 'Someone';
const defaultPortion = m => (m.type==='adult'||m.type==='pregnancy'||m.type==='teen') ? 1 : m.type==='child' ? .75 : .5;
const toMin = t => { const [h,m]=String(t||'0:0').split(':').map(Number); return (h||0)*60+(m||0); };
const fromMin = n => { n=((n%1440)+1440)%1440; return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'); };
const uidP = () => 'pl'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// ---------- gradual habit formation ----------
/* Every habit is a ladder from the easiest step upwards. You start at the
   bottom, and each weekly check-in you repeat, simplify or advance one step. */
const HABITS = {
  veg:     {name:'Vegetables',     steps:[['Eat 1 portion of vegetables','You ate a portion of vegetables'],['Eat 2 portions of vegetables','You ate 2 portions of vegetables'],['Eat 3 portions of vegetables','You ate 3 vegetables'],['Eat 5 portions of vegetables and fruit','You ate 5 portions of veg and fruit']]},
  fruit:   {name:'Fruit',          steps:[['Eat 1 piece of fruit','You ate a piece of fruit'],['Eat 2 pieces of fruit','You ate 2 pieces of fruit'],['Swap a sweet snack for fruit','You swapped a sweet snack for fruit']]},
  water:   {name:'Water',          steps:[['Drink a glass of water with each meal','You drank water with every meal'],['Drink 6 glasses of water','You drank 6 glasses of water'],['Drink 8 glasses of water, no sweet drinks','You drank 8 glasses of water']]},
  cook:    {name:'Home cooking',   steps:[['Cook one meal at home','You cooked a meal at home'],['Cook lunch and dinner at home','You cooked lunch and dinner'],['Cook every main meal from the plan','You cooked every planned meal']]},
  grain:   {name:'Whole grains',   steps:[['Choose wholegrain once','You chose wholegrain once'],['Choose wholegrain twice','You chose wholegrain twice'],['Choose wholegrain at every grain meal','Wholegrain at every grain meal']]},
  sugar:   {name:'Less sugar',     steps:[['Skip one sweet drink or snack','You skipped a sweet drink or snack'],['No sweet drinks today','No sweet drinks today'],['No added-sugar snacks today','No added-sugar snacks today']]},
  together:{name:'Family meals',   steps:[['Eat one meal together','You ate a meal together'],['Eat two meals together','You ate two meals together'],['Phones away at every family meal','Phones away at family meals']]},
};
const BONUS = [['b:planned','You cooked a meal from the plan'],['b:logged','You logged every meal today'],['b:new','You tried a new recipe']];
const modeOf = () => HAB().mode==='advanced' ? 'advanced' : 'beginner';
const needDays = () => modeOf()==='advanced' ? 5 : 4;        // days a week the goal must be met to count as achieved
const maxGoals = () => modeOf()==='advanced' ? 3 : 1;
const goalText = g => HABITS[g.key].steps[Math.min(g.step, HABITS[g.key].steps.length-1)];
function goalDays(g, wk){ let n=0; for(let i=0;i<7;i++){ const k=dayKey(addDays(fromKey(wk),i)); if(ACH()[k]?.['g:'+g.key]) n++; } return n; }
function dots(g, wk){ const today=dayKey(new Date()); return `<span class="hdots">${[0,1,2,3,4,5,6].map(i=>{ const k=dayKey(addDays(fromKey(wk),i)); const on=ACH()[k]?.['g:'+g.key]; return `<i class="${on?'on':''} ${k===today?'now':''}" title="${fmtDay(fromKey(k),{weekday:'long'})}"></i>`; }).join('')}</span>`; }
function touchActive(){ HAB().lastActive=Date.now(); }

// ---------- plan helpers ----------
const dayPlan = k => (PLAN()[k]||[]).slice().sort((a,b)=>MEALS3.indexOf(a.meal)-MEALS3.indexOf(b.meal));
const slot = (k,meal) => (PLAN()[k]||[]).find(x=>x.meal===meal);
function findPlanned(id){ for(const [k,l] of Object.entries(PLAN())){ const x=l.find(y=>y.id===id); if(x) return {k,x}; } return null; }
function confirmPlanned(k,id,entryId){ const x=(PLAN()[k]||[]).find(y=>y.id===id); if(x){ x.eaten=entryId; if(!x.leftover) x.cooked=true; } }
function startTime(x){ const r=recipeById(x.rid); return fromMin(toMin(x.time)-(r?.mins||20)); }
function plannedIntake(m,key){ const t={}; NV.F.forEach(f=>t[f]=0);
  for(const x of (PLAN()[key]||[])){ const r=recipeById(x.rid); if(!r) continue; const s=sc(r), p=defaultPortion(m); NV.F.forEach(f=>t[f]+=s.totals[f]/r.servings*p); }
  return t; }
function needForDays(keys){ const need={};
  for(const k of keys) for(const x of (PLAN()[k]||[])){ if(x.leftover||x.cooked) continue; const r=recipeById(x.rid); if(!r) continue; for(const i of r.items){ if(i.id==='salt') continue; need[i.id]=(need[i.id]||0)+i.g; } }
  const miss=[]; for(const [id,g] of Object.entries(need)){ const have=(FR()[id]?.g||0)+(B().find(b=>b.id===id)?.g||0); if(have<g) miss.push({id,g:Math.round(g-have)}); }
  return miss; }
const isWhole = id => /whole|brown|oat|rye|barley|quinoa|buckwheat|spelt|ww/i.test(id+' '+ING[id].name) && ING[id].group==='grain';
function habitBoost(r){ let b=0; for(const g of HAB().goals){ const n=k=>r.items.filter(i=>ING[i.id]?.group===k).length;
  if(g.key==='veg') b+=Math.min(3,n('veg'))*.12; if(g.key==='fruit') b+=Math.min(2,n('fruit'))*.15; if(g.key==='grain') b+=r.items.some(i=>isWhole(i.id))?.3:0;
  if(g.key==='sugar') b-=sc(r).P>0?.3:0; } return b; }

// ---------- Today ----------
function greeting(){ const h=new Date().getHours(); return h<5?'Good night':h<12?'Good morning':h<18?'Good afternoon':'Good evening'; }
function checkinDue(){ const H=HAB(); return H.weekOf!==wkKey(new Date()); }
function renderToday(){
  const box=$('#today'); if(!box||!tracker) return;
  const now=new Date(), k=dayKey(now), wk=wkKey(now), H=HAB(), items=dayPlan(k), A=ACH()[k]||{};
  const nowMin=now.getHours()*60+now.getMinutes();
  // activity checklist: what still has to happen today
  const tasks=[];
  for(const x of items){ const r=recipeById(x.rid); if(!r) continue;
    if(!x.leftover) tasks.push({id:'c:'+x.id, done:!!x.cooked, txt:`Cook ${r.title} for ${x.meal.toLowerCase()}`, sub:`${esc(firstName(x.cook))} · start by ${startTime(x)} · ${r.mins} min`, pl:x.id});
    if(toMin(x.time)<=nowMin && !x.eaten) tasks.push({id:'l:'+x.id, done:false, txt:`Log what was eaten at ${x.meal.toLowerCase()}`, sub:'Say it with the microphone, or tap to pick', log:x.id}); }
  const miss=needForDays([k]); if(miss.length) tasks.unshift({id:'buy', done:false, txt:`Buy ${miss.length} missing ingredient${miss.length>1?'s':''} for today`, sub:miss.slice(0,4).map(i=>ING[i.id].name.split(',')[0]).join(', ')+(miss.length>4?'…':''), buy:true});
  // achievement checklist: today's habit goals, then small bonus wins
  const ach=[...H.goals.map(g=>({key:'g:'+g.key, txt:goalText(g)[1], goal:true})), ...BONUS.map(([key,txt])=>({key,txt}))];
  const got=ach.filter(a=>A[a.key]).length;
  const slotHTML = meal => { const x=slot(k,meal), r=x&&recipeById(x.rid);
    if(!r) return `<div class="slot none"><div><b>${meal}</b><small>Nothing planned</small></div><button class="btn o sm" data-pledit="${k}|${meal}">Add</button></div>`;
    const st = x.eaten ? '<span class="pill ok">Eaten</span>' : x.cooked ? '<span class="pill">Cooked</span>' : x.leftover ? '<span class="pill">Leftovers</span>' : '';
    return `<div class="slot" data-open="${esc(r.id)}">${plate(r)}<div><small>${meal} · ${esc(x.time)}</small><b>${esc(r.title)}</b><small>${x.leftover?'From yesterday’s dinner':'Cook: '+esc(firstName(x.cook))} · ${Math.round(sc(r).totals.kcal/r.servings)} kcal/serving</small></div>
      <div class="sacts">${st}${x.eaten?'':`<button class="btn sm" data-pleat="${esc(x.id)}">Log</button>`}</div></div>`; };
  box.innerHTML = `<div class="hello"><small>${fmtDay(now,{weekday:'long',day:'numeric',month:'long'})}</small><h1>${greeting()}</h1></div>
   ${H.dropped?`<div class="note2">Welcome back. It has been a while, so your goals start again from the easiest step.</div>`:''}
   ${checkinDue()?`<div class="cta"><div><b>${H.goals.length?'Weekly check-in':'Plan your first week'}</b><small>${H.goals.length?'See how last week went, set this week’s goal and make the meal plan.':'Check the fridge, say how busy you are, pick one easy goal and the recipes you fancy.'}</small></div><button class="btn" data-plwiz>Start</button></div>`:''}
   <div class="card2"><div class="h2row"><h2>Today’s meals</h2><a href="#plan" class="lnk">Meal plan ›</a></div>${MEALS3.map(slotHTML).join('')}</div>
   <div class="card2"><div class="h2row"><h2>To do</h2><span class="by">${tasks.filter(t=>t.done).length}/${tasks.length}</span></div>
    ${tasks.length?tasks.map(t=>`<div class="todo ${t.done?'done':''}">${t.pl?`<button class="tick ${t.done?'on':''}" data-pltask="${esc(t.pl)}" aria-label="Mark as cooked" aria-pressed="${t.done}">${ICON_CHECK}</button>`:`<span class="tick ghost"></span>`}
      <div><b>${esc(t.txt)}</b><small>${t.sub}</small></div>${t.buy?'<button class="btn o sm" id="openBasket3">Cart</button>':t.log?`<button class="btn o sm" data-pleat="${esc(t.log)}">Log</button>`:''}</div>`).join('')
     :`<p class="by">${items.length?'All done for today.':'Nothing to do yet. Plan your week and the cooking jobs appear here.'}</p>`}</div>
   <div class="card2 rew"><div class="h2row"><h2>Achievements</h2><span class="score2">${got}/${ach.length}</span></div>
    ${ach.map(a=>`<button class="ach ${A[a.key]?'on':''}" data-ach="${esc(a.key)}" aria-pressed="${!!A[a.key]}"><span class="tick">${ICON_CHECK}</span><span>${esc(a.txt)}${a.goal?'<small>This week’s goal</small>':''}</span></button>`).join('')}
    ${H.goals.length?'':'<p class="by" style="margin:8px 0 0">Your habit goal appears here once you plan the week.</p>'}</div>
   ${H.goals.length?`<div class="card2"><div class="h2row"><h2>This week’s habits</h2><span class="by">${modeOf()==='advanced'?'Advanced':'Beginner'}</span></div>${H.goals.map(g=>{ const d=goalDays(g,wk), st=HABITS[g.key].steps;
      return `<div class="hab"><div><b>${esc(goalText(g)[0])}</b><small>${esc(HABITS[g.key].name)} · step ${Math.min(g.step+1,st.length)} of ${st.length} · ${d} of ${needDays()} days</small></div>${dots(g,wk)}</div>`; }).join('')}</div>`:''}`;
}

// ---------- Meal plan calendar ----------
function renderPlan(){
  const box=$('#plan'); if(!box||!tracker) return;
  if(!ui.planDay) ui.planDay=new Date();
  const sel=ui.planDay, mo=new Date(sel.getFullYear(), sel.getMonth(), 1), first=weekStart(mo), today=dayKey(new Date()), sk=dayKey(sel);
  const cells=[]; for(let i=0;i<42;i++){ const d=addDays(first,i); if(i>=35&&d.getMonth()!==mo.getMonth()) break; cells.push(d); }
  const items=dayPlan(sk);
  const sc3=items.map(x=>recipeById(x.rid)).filter(Boolean).map(r=>sc(r).R), avg=sc3.length?sc3.reduce((a,b)=>a+b,0)/sc3.length:0;
  const wk=weekStart(sel), wkDays=[0,1,2,3,4,5,6].map(i=>dayKey(addDays(wk,i))), wkN=wkDays.reduce((a,k)=>a+(PLAN()[k]||[]).length,0);
  box.innerHTML = `<div class="hero" style="align-items:center"><div><h1>Meal plan</h1><p>Your week as a calendar. Tap a day to see or change its meals.</p></div><button class="btn" data-plwiz>${checkinDue()?'Plan this week':'Plan next week'}</button></div>
   <div class="card2 cal"><div class="calh"><button data-plmo="-1" aria-label="Previous month">‹</button><b>${mo.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</b><button data-plmo="1" aria-label="Next month">›</button></div>
    <div class="calg">${['M','T','W','T','F','S','S'].map(x=>`<span class="dow">${x}</span>`).join('')}${cells.map(d=>{ const k=dayKey(d), n=(PLAN()[k]||[]).length, e=(PLAN()[k]||[]).filter(x=>x.eaten).length;
      return `<button class="cd ${d.getMonth()!==mo.getMonth()?'out':''} ${k===today?'today':''} ${k===sk?'sel':''}" data-plday="${k}" aria-label="${fmtDay(d,{weekday:'long',day:'numeric',month:'long'})}, ${n} meals planned"><span>${d.getDate()}</span><i>${Array.from({length:n},(_,j)=>`<em class="${j<e?'ok':''}"></em>`).join('')}</i></button>`; }).join('')}</div>
    <p class="by" style="margin:8px 0 0">Dots are planned meals; filled dots were eaten and logged. ${wkN} meals planned this week.</p></div>
   <div class="card2"><div class="h2row"><h2>${sk===today?'Today':fmtDay(sel,{weekday:'long',day:'numeric',month:'short'})}</h2>${avg?`<span class="grade inl"><i style="background:${GC[grade(avg)]}">${grade(avg)}</i>${Math.round(avg)}</span>`:''}</div>
    ${MEALS3.map(meal=>{ const x=slot(sk,meal), r=x&&recipeById(x.rid);
      return r ? `<div class="slot">${plate(r)}<div data-open="${esc(r.id)}" style="cursor:pointer"><small>${meal} · ${esc(x.time)}${x.leftover?' · leftovers':''}</small><b>${esc(r.title)}</b><small>${x.leftover?'No cooking':'Cook: '+esc(firstName(x.cook))+' · start '+startTime(x)} · ${r.mins} min</small></div><div class="sacts">${x.eaten?'<span class="pill ok">Eaten</span>':''}<button class="btn o sm" data-pledit="${sk}|${meal}">Edit</button></div></div>`
               : `<div class="slot none"><div><b>${meal}</b><small>Nothing planned</small></div><button class="btn o sm" data-pledit="${sk}|${meal}">Add</button></div>`; }).join('')}
    ${(()=>{ const miss=needForDays(wkDays.filter(k=>k>=today)); return miss.length?`<button class="btn g" style="width:100%;justify-content:center;margin-top:12px" data-plbuy="${wkDays.join(',')}">${ICON_BASK}Add ${miss.length} missing ingredients for this week to the cart</button>`:''; })()}</div>`;
}
function openSlot(k,meal){
  const x=slot(k,meal)||{meal, rid:'', cook:WEEK().cook||tracker.members[0]?.id, time:MEAL_TIME[meal], leftover:false};
  const rs=[...allRecipes()].sort((a,b)=>(b.cat===meal)-(a.cat===meal)||a.title.localeCompare(b.title));
  const fit=rs.filter(r=>r.cat===meal), rest=rs.filter(r=>r.cat!==meal);
  const opt=r=>`<option value="${esc(r.id)}" ${r.id===x.rid?'selected':''}>${esc(r.title)} · ${r.mins} min</option>`;
  openModal(`<form class="form" novalidate id="slotf" data-k="${k}" data-meal="${meal}"><h2>${meal}, ${fmtDay(fromKey(k))}</h2>
   <label>Recipe<select name="rid"><option value="">Choose a recipe</option><optgroup label="${meal}">${fit.map(opt).join('')}</optgroup><optgroup label="Other recipes">${rest.map(opt).join('')}</optgroup></select></label>
   <div class="two"><label>Who cooks<select name="cook">${tracker.members.map(m=>`<option value="${m.id}" ${m.id===x.cook?'selected':''}>${esc(m.name)}</option>`).join('')}</select></label>
   <label>Meal time<input name="time" type="time" value="${esc(x.time)}"></label></div>
   <label class="chkrow"><input type="checkbox" name="leftover" ${x.leftover?'checked':''}> Leftovers, nothing to cook</label>
   <p class="by" style="margin:-6px 0 0">The cook gets a reminder when it is time to start, if reminders are on for their phone (Settings).</p>
   <div class="acts"><button class="btn" type="submit">Save</button>${x.id?'<button class="btn o" type="button" id="slotRm">Remove</button>':''}<button class="btn o" type="button" data-close>Cancel</button></div></form>`);
}

// ---------- weekly planning (4 steps) ----------
let wiz=null;
const STAPLES=['oats','rice','brownrice','pasta','wwpasta','eggs','onion','garlic','passata','lentils','chickpeas','oliveoil','milk','potato','carrot'];
const BUSY={relaxed:['Relaxed','Time to cook most days. Any recipe goes.',999,999], normal:['Normal','Weekday dinners up to 40 minutes.',40,999], busy:['Busy','Quick dinners up to 25 minutes, and dinner doubles as next day’s lunch.',25,45]};
function openWizard(step){
  if(!wiz || step===1&&!wiz.open){ const H=HAB(), cur=wkKey(new Date()); const week = H.weekOf===cur ? dayKey(addDays(fromKey(cur),7)) : cur;
    wiz={open:true, step:1, week, busy:WEEK().busy||'normal', cook:WEEK().cook||tracker.members[0]?.id||'', cookTime:WEEK().cookTime||'18:30', dec:{}, add:'', addStep:0, prefs:new Set()}; }
  if(step) wiz.step=step;
  const s=wiz.step, H=HAB(), wd=fromKey(wiz.week);
  const head=`<div class="wizh"><small>Weekly planning · week of ${fmtDay(wd,{day:'numeric',month:'long'})}</small><div class="wsteps">${[1,2,3,4].map(i=>`<i class="${i<=s?'on':''}"></i>`).join('')}</div></div>`;
  let body='', next='Next';
  if(s===1){
    const ids=Object.keys(FR()).filter(id=>ING[id]&&FR()[id].g>0).sort((a,b)=>ING[a].name.localeCompare(ING[b].name));
    body=`<h2>1. What is in the pantry and fridge?</h2><p class="by">Take a quick look and fix anything that is off. Recipes that use these come first.</p>
     <div class="wlist">${ids.length?ids.map(id=>`<div class="fr"><span><span class="dot" style="background:${ING[id].color}"></span>${esc(ING[id].name)}</span><button type="button" data-wfr="${id}" data-d="-100" aria-label="Less">−</button><span class="g">${fmtG(FR()[id].g)}</span><button type="button" data-wfr="${id}" data-d="100" aria-label="More">+</button><button type="button" data-wfx="${id}" aria-label="Used up">×</button></div>`).join(''):'<p class="by">The fridge list is empty.</p>'}</div>
     <b style="font-size:14px">Staples you have at home</b><div class="mchips" style="margin-top:6px">${STAPLES.filter(id=>ING[id]&&!FR()[id]).map(id=>`<button type="button" data-wst="${id}">+ ${esc(ING[id].name.split(',')[0])}</button>`).join('')}</div>`;
    next='Looks right';
  } else if(s===2){
    body=`<h2>2. How busy is next week?</h2><div class="opts">${Object.entries(BUSY).map(([k,[l,d]])=>`<button type="button" class="opt ${wiz.busy===k?'on':''}" data-wbusy="${k}"><b>${l}</b><small>${d}</small></button>`).join('')}</div>
     <div class="two"><label>Who cooks dinner?<select id="wcook">${tracker.members.map(m=>`<option value="${m.id}" ${m.id===wiz.cook?'selected':''}>${esc(m.name)}</option>`).join('')}</select></label>
     <label>Dinner time<input id="wtime" type="time" value="${esc(wiz.cookTime)}"></label></div><p class="by" style="margin:0">You can change the cook for any meal later in the calendar.</p>`;
  } else if(s===3){
    const prevWk=dayKey(addDays(fromKey(wiz.week),-7));
    const cards=H.goals.map(g=>{ const d=goalDays(g,prevWk), st=HABITS[g.key].steps; let rec = d>=needDays() ? 'advance' : d<Math.ceil(needDays()/2) ? 'simplify' : 'repeat'; if(rec==='simplify'&&g.step===0) rec='repeat'; if(rec==='advance'&&g.step>=st.length-1) rec='repeat'; if(!wiz.dec[g.key]) wiz.dec[g.key]=rec;
      const nm={repeat:['Repeat goal',goalText(g)[0]], simplify:['Simplify it',g.step>0?st[g.step-1][0]:'Already the easiest step'], advance:['Advance one step',g.step<st.length-1?st[g.step+1][0]:'Already the top step']};
      return `<div class="gcard"><b>${esc(goalText(g)[0])}</b><small>Last week: met on ${d} of 7 days (target ${needDays()}). ${rec==='advance'?'Well done, you are ready for the next step.':rec==='simplify'?'A smaller step might stick better.':'Another week at this step makes it automatic.'}</small>
        <div class="opts three">${Object.entries(nm).map(([k,[l,t]])=>`<button type="button" class="opt ${wiz.dec[g.key]===k?'on':''}" data-wdec="${g.key}|${k}"><b>${l}${k===rec?' · suggested':''}</b><small>${esc(t)}</small></button>`).join('')}</div></div>`; }).join('');
    const free=Object.keys(HABITS).filter(k=>!H.goals.some(g=>g.key===k)), canAdd=H.goals.length<maxGoals();
    body=`<h2>3. Pick an achievable goal</h2><p class="by">Start with the easiest target. At each weekly check-in you choose to repeat it, simplify it or go one step further.</p>
     <div class="thm" style="align-self:start"><button type="button" data-wmode="beginner" aria-pressed="${modeOf()==='beginner'}">Beginner</button><button type="button" data-wmode="advanced" aria-pressed="${modeOf()==='advanced'}">Advanced</button></div>
     <p class="by" style="margin:-6px 0 0">${modeOf()==='advanced'?'Advanced: up to 3 goals, start on any step, met on 5 of 7 days.':'Beginner: one goal at a time from the first step, met on 4 of 7 days.'}</p>
     ${cards}
     ${canAdd?`<b style="font-size:14px">${H.goals.length?'Add another goal':'Choose your goal'}</b><div class="opts">${free.map(k=>`<button type="button" class="opt ${wiz.add===k?'on':''}" data-wadd="${k}"><b>${esc(HABITS[k].name)}</b><small>${esc(HABITS[k].steps[wiz.add===k?wiz.addStep:0][0])}</small></button>`).join('')}</div>
      ${wiz.add&&modeOf()==='advanced'?`<label style="font-weight:500;font-size:14px;display:grid;gap:6px">Start at step<select id="waddstep">${HABITS[wiz.add].steps.map((x,i)=>`<option value="${i}" ${i===wiz.addStep?'selected':''}>${i+1}. ${esc(x[0])}</option>`).join('')}</select></label>`:''}`:''}`;
  } else {
    const lim=BUSY[wiz.busy]; const ranked=allRecipes().filter(r=>r.cat!=='Snack').map(r=>({r, v:sc(r).R/100+coverage(r).p*.6+habitBoost(r)-(r.mins>lim[2]&&r.cat==='Dinner'?.6:0)})).sort((a,b)=>b.v-a.v).slice(0,24);
    body=`<h2>4. What do you fancy next week?</h2><p class="by">Pick a few favourites. The plan is built around them, fills the rest with well-scored recipes and uses up the fridge first.</p>
     <div class="wpick">${ranked.map(({r})=>`<button type="button" class="wp ${wiz.prefs.has(r.id)?'on':''}" data-wpref="${esc(r.id)}">${plate(r)}<span><b>${esc(r.title)}</b><small>${esc(r.cat)} · ${r.mins} min · ${grade(sc(r).R)}</small></span></button>`).join('')}</div>`;
    next='Make my plan';
  }
  openModal(`<div class="form wiz">${head}${body}<div class="acts">${s>1?'<button type="button" class="btn o" data-wstep="-1">Back</button>':''}<button type="button" class="btn" data-wstep="1">${next}</button></div></div>`);
}
function wizCommit(){
  const H=HAB(), W=WEEK(); W.busy=wiz.busy; W.cook=wiz.cook; W.cookTime=wiz.cookTime;
  const prevWk=dayKey(addDays(fromKey(wiz.week),-7));
  H.goals.forEach(g=>{ const d=wiz.dec[g.key]||'repeat', n=HABITS[g.key].steps.length;
    H.history=[...(H.history||[]), {week:prevWk, key:g.key, step:g.step, days:goalDays(g,prevWk), choice:d}].slice(-60);
    if(d==='simplify') g.step=Math.max(0,g.step-1); if(d==='advance') g.step=Math.min(n-1,g.step+1); });
  if(wiz.add && H.goals.length<maxGoals()) H.goals.push({key:wiz.add, step:modeOf()==='advanced'?wiz.addStep:0, since:wiz.week});
  H.weekOf=wiz.week; H.dropped=false; touchActive();
  buildPlan(wiz.week);
  const days=[0,1,2,3,4,5,6].map(i=>dayKey(addDays(fromKey(wiz.week),i)));
  const miss=needForDays(days); wiz=null; saveTracker(); ui.planDay=fromKey(days[0]<dayKey(new Date())?dayKey(new Date()):days[0]);
  openModal(`<div class="form"><h2>Your week is planned</h2><p class="by" style="margin:-6px 0 0">${days.reduce((a,k)=>a+(PLAN()[k]||[]).length,0)} meals over ${days.filter(k=>k>=dayKey(new Date())).length} days. The cooks get their jobs on the Today screen.</p>
   ${H.goals.map(g=>`<div class="gcard on"><small>This week’s goal</small><b>${esc(goalText(g)[0])}</b></div>`).join('')}
   ${miss.length?`<p style="margin:0">You are missing <b>${miss.length}</b> ingredients for the week.</p>${storeBlock(miss)}<button class="btn g" style="justify-content:center" data-plbuy="${days.join(',')}">${ICON_BASK}Add them to the cart</button>`:'<p>You have everything you need.</p>'}
   <div class="acts"><a class="btn o" href="#plan" data-close>See the calendar</a></div></div>`);
  renderAll();
}
function buildPlan(wk){
  const lim=BUSY[wiz.busy]||BUSY.normal, used={}, rnd=rng(wk+wiz.busy);
  const pool=allRecipes(); const byCat=c=>pool.filter(r=>r.cat===c);
  const lunchPool=byCat('Lunch').length>=4?byCat('Lunch'):[...byCat('Lunch'),...byCat('Dinner')];
  const pick=(list, maxMin, rep)=>{ let best=null, bv=-1e9; for(const r of list){ if(r.mins>maxMin) continue; const v=sc(r).R/100+(wiz.prefs.has(r.id)?1.2:0)+coverage(r).p*.5+habitBoost(r)-(used[r.id]||0)*rep+rnd()*.25; if(v>bv){ bv=v; best=r; } }
    if(!best) best=list.slice().sort((a,b)=>a.mins-b.mins)[0]; if(best) used[best.id]=(used[best.id]||0)+1; return best; };
  let prevDinner=null;
  const today=dayKey(new Date());
  for(let i=0;i<7;i++){ const d=addDays(fromKey(wk),i), k=dayKey(d), weekend=d.getDay()===0||d.getDay()===6;
    if(k<today) continue;                                          // days already behind us stay as they were
    const keep=(PLAN()[k]||[]).filter(x=>x.eaten);                 // never throw away meals that were already eaten
    const out=[...keep]; const has=m=>out.some(x=>x.meal===m);
    const add=(meal,r,extra={})=>{ if(r&&!has(meal)) out.push({id:uidP(), meal, rid:r.id, cook:wiz.cook, time:meal==='Dinner'?wiz.cookTime:MEAL_TIME[meal], leftover:false, cooked:false, eaten:null, ...extra}); };
    add('Breakfast', pick(byCat('Breakfast'), 999, .45));
    if(wiz.busy==='busy' && prevDinner) add('Lunch', prevDinner, {leftover:true});
    else add('Lunch', pick(lunchPool, weekend?999:Math.max(30,lim[2]), .9));
    const dn=pick(byCat('Dinner'), weekend?lim[3]:lim[2], 1.1); add('Dinner', dn); prevDinner=dn;
    PLAN()[k]=out; }
}

// ---------- stores ----------
/* Demo price model: an average price per kilo for each shelf, times a store's
   price level. Good enough to compare stores, not a real price list. */
const STORES = { aldi:{name:'Aldi', idx:.86, delivery:false, url:''}, lidl:{name:'Lidl', idx:.87, delivery:false, url:''}, denner:{name:'Denner', idx:.93, delivery:false, url:''},
  migros:{name:'Migros', idx:1, delivery:true, url:'https://www.migros.ch'}, coop:{name:'Coop', idx:1.07, delivery:true, url:'https://www.coop.ch'} };
const PRICE_KG = {veg:3.5, fruit:4, legume:4, grain:3, animal:18, fish:26, dairy:7, nuts:20, fat:12, sweet:6, herb:40, condiment:4};
const cost = (list,st) => list.reduce((a,i)=>a+(i.g/1000)*(PRICE_KG[ING[i.id]?.group]||5),0)*STORES[st].idx;
function bestStore(list){ const S=SHOP(); const ok=Object.keys(STORES).filter(k=>S.mode!=='delivery'||STORES[k].delivery); return ok.sort((a,b)=>cost(list,a)-cost(list,b))[0]; }
function storeBlock(list){
  const S=SHOP(); if(!list.length) return '';
  const best=bestStore(list), st=S.store!=='auto'&&STORES[S.store]&&(S.mode!=='delivery'||STORES[S.store].delivery)?S.store:best;
  return `<div class="store"><div class="thm"><button type="button" data-shopmode="store" aria-pressed="${S.mode!=='delivery'}">In store</button><button type="button" data-shopmode="delivery" aria-pressed="${S.mode==='delivery'}">Online delivery</button></div>
   <label>Store<select data-shopstore><option value="auto" ${S.store==='auto'?'selected':''}>Cheapest for this list (${STORES[best].name})</option>${Object.entries(STORES).map(([k,v])=>`<option value="${k}" ${S.store===k?'selected':''} ${S.mode==='delivery'&&!v.delivery?'disabled':''}>${v.name}${v.delivery?'':' · in store only'}</option>`).join('')}</select></label>
   <div class="srow2"><span>${STORES[st].name}${st===best?' <span class="pill ok">Lowest cost</span>':''}</span><b>about CHF ${cost(list,st).toFixed(2)}</b></div>
   ${st!==best?`<small class="by">${STORES[best].name} would be about CHF ${cost(list,best).toFixed(2)}.</small>`:''}
   ${S.mode==='delivery'&&STORES[st].url?`<a class="btn o sm" href="${STORES[st].url}" target="_blank" rel="noopener">Open ${STORES[st].name} online</a>`:`<button type="button" class="btn o sm" data-copylist>Copy shopping list</button>`}
   <small class="by">Prices are rough demo estimates per shelf.</small></div>`;
}

// ---------- voice logging ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec=null;
function openVoice(){
  openModal(`<div class="form voice"><h2>What did you eat?</h2><p class="by" style="margin:-6px 0 0">For example: “Ana and Lina had the lentil bolognese for dinner”, or “we all ate the planned lunch”.</p>
   ${SR?`<button type="button" class="mic" id="micGo" aria-label="Start listening"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/></svg></button><p class="by" id="micSt" style="text-align:center;margin:0">Tap and speak</p>`:'<p class="by">Voice input is not available in this browser, so type it instead.</p>'}
   <label>What was said<textarea id="vtext" rows="2" placeholder="We had porridge for breakfast"></textarea></label>
   <div class="acts"><button type="button" class="btn" id="vgo">Continue</button><button type="button" class="btn o" data-close>Cancel</button></div></div>`);
  if(SR) startListening();
}
function startListening(){
  try{ rec?.abort(); }catch(e){}
  rec=new SR(); rec.lang=navigator.language||'en-GB'; rec.interimResults=true; rec.maxAlternatives=1;
  const st=$('#micSt'), mic=$('#micGo'); mic?.classList.add('on'); if(st) st.textContent='Listening…';
  rec.onresult=e=>{ const t=[...e.results].map(r=>r[0].transcript).join(' '); const ta=$('#vtext'); if(ta) ta.value=t; if(e.results[e.results.length-1].isFinal) setTimeout(()=>voiceParse(t),300); };
  rec.onerror=e=>{ if(st) st.textContent = e.error==='not-allowed'?'Microphone blocked. Type it instead.':'Could not hear that. Tap to try again.'; mic?.classList.remove('on'); };
  rec.onend=()=>{ mic?.classList.remove('on'); if(st&&st.textContent==='Listening…') st.textContent='Tap and speak'; };
  try{ rec.start(); }catch(e){}
}
const MEAL_WORDS = [[/breakfast|zajtrk|frühstück|petit[- ]d[ée]j/i,'Breakfast'],[/lunch|kosil|mittag|d[ée]jeuner/i,'Lunch'],[/dinner|supper|ve[čc]erj|abend|d[îi]ner/i,'Dinner'],[/snack|malic|goûter/i,'Snack']];
function voiceParse(text){
  text=String(text||'').trim(); if(!text){ toast('Say or type what you ate.'); return; }
  const t=text.toLowerCase(), now=new Date(), k=dayKey(now), h=now.getHours();
  const meal=(MEAL_WORDS.find(([re])=>re.test(t))||[])[1] || (h<11?'Breakfast':h<15?'Lunch':h<18?'Snack':'Dinner');
  let named=tracker.members.filter(m=>m.name&&new RegExp('\\b'+m.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(t));
  const all=/\b(we|everyone|everybody|all|family|vsi|wir|nous)\b/.test(t)||!named.length; if(all) named=tracker.members;
  const half=/\bhalf|pol\b/.test(t);
  const words=t.replace(/[^\p{L}\p{N} ]/gu,' ').split(/\s+/).filter(w=>w.length>2);
  let best=null, bv=0; for(const r of allRecipes()){ const tw=r.title.toLowerCase().replace(/[^\p{L}\p{N} ]/gu,' ').split(/\s+/).filter(w=>w.length>2); if(!tw.length) continue;
    const hit=tw.filter(w=>words.some(x=>x.startsWith(w.slice(0,5))||w.startsWith(x.slice(0,5)))).length/tw.length; if(hit>bv){ bv=hit; best=r; } }
  const planned=slot(k,meal);
  let rid = bv>=.5 ? best.id : planned?.rid || (best&&bv>0?best.id:'');
  const plan = planned && planned.rid===rid && !planned.eaten ? planned.id : '';
  const eaters={}; named.forEach(m=>eaters[m.id]=defaultPortion(m)*(half?.5:1));
  openLog(rid, {meal, day:k, plan, eaters, heard:text});
}

// ---------- cook reminders ----------
function checkReminders(){
  if(!tracker) return; const N=NOTI(); const now=new Date(), k=dayKey(now), m=now.getHours()*60+now.getMinutes(); let changed=false;
  for(const x of (PLAN()[k]||[])){ if(x.leftover||x.cooked||x.notified===k) continue; if(N.me&&N.me!=='all'&&x.cook!==N.me) continue; const r=recipeById(x.rid); if(!r) continue;
    const start=toMin(x.time)-(r.mins||20); if(m>=start-5 && m<=toMin(x.time)){ x.notified=k; changed=true; const msg=`${firstName(x.cook)}, time to start ${r.title} for ${x.meal.toLowerCase()} (${r.mins} min).`;
      if(N.on && 'Notification' in window && Notification.permission==='granted'){ try{ navigator.serviceWorker?.ready.then(reg=>reg.showNotification('Nouravie: time to cook',{body:msg,icon:'assets/icon-192.png',tag:x.id})).catch(()=>new Notification('Nouravie: time to cook',{body:msg})); }catch(e){ try{ new Notification('Nouravie: time to cook',{body:msg}); }catch(err){} } }
      toast(msg); } }
  if(changed){ saveTracker(); renderToday(); }
}
async function enableNotifications(on){ const N=NOTI(); N.on=on; if(on && 'Notification' in window && Notification.permission!=='granted'){ const p=await Notification.requestPermission(); if(p!=='granted'){ N.on=false; toast('Notifications were not allowed. Reminders show inside the app instead.'); } } saveTracker(); }

// ---------- settings rows (used by openSettings) ----------
function planSettingsHTML(){
  const N=NOTI(), S=SHOP();
  return `<div class="sgrp"><div class="srow"><span>Habit level<small>${modeOf()==='advanced'?'Up to 3 goals, any starting step':'One goal, from the easiest step'}</small></span><div class="thm"><button data-wmode="beginner" aria-pressed="${modeOf()==='beginner'}">Beginner</button><button data-wmode="advanced" aria-pressed="${modeOf()==='advanced'}">Advanced</button></div></div>
    <div class="srow"><span>Cook reminders<small>Notify this phone when it is time to start cooking</small></span><input type="checkbox" class="sw" id="notifOn" ${N.on?'checked':''}></div>
    <div class="srow"><span>This phone belongs to<small>Only their cooking jobs send a reminder</small></span><select id="notifMe"><option value="all" ${!N.me||N.me==='all'?'selected':''}>Everyone</option>${tracker.members.map(m=>`<option value="${m.id}" ${N.me===m.id?'selected':''}>${esc(m.name)}</option>`).join('')}</select></div></div>
   <div class="sgrp"><div class="srow"><span>Shopping<small>${S.mode==='delivery'?'Online delivery':'In store'}</small></span><div class="thm"><button data-shopmode="store" aria-pressed="${S.mode!=='delivery'}">In store</button><button data-shopmode="delivery" aria-pressed="${S.mode==='delivery'}">Delivery</button></div></div>
    <div class="srow"><span>Preferred store</span><select data-shopstore><option value="auto" ${S.store==='auto'?'selected':''}>Cheapest (recommended)</option>${Object.entries(STORES).map(([k,v])=>`<option value="${k}" ${S.store===k?'selected':''}>${v.name}</option>`).join('')}</select></div></div>`;
}

// ---------- events ----------
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-plwiz],[data-wstep],[data-wfr],[data-wfx],[data-wst],[data-wbusy],[data-wdec],[data-wadd],[data-wmode],[data-wpref],[data-pledit],[data-pleat],[data-pltask],[data-ach],[data-plday],[data-plmo],[data-plbuy],[data-shopmode],[data-copylist],#slotRm,#voiceBtn,[data-voice],#micGo,#vgo,#openBasket3'); if(!t) return;
  if('plwiz' in t.dataset){ wiz=null; openWizard(1); return; }
  if(t.dataset.wstep){ const d=+t.dataset.wstep; if(wiz.step===2){ wiz.cook=$('#wcook')?.value||wiz.cook; wiz.cookTime=$('#wtime')?.value||wiz.cookTime; }
    if(wiz.step===3 && d>0 && !HAB().goals.length && !wiz.add){ toast('Pick one goal to start with.'); return; }
    if(wiz.step===4 && d>0){ wizCommit(); return; } openWizard(wiz.step+d); return; }
  if(t.dataset.wfr){ const f=FR()[t.dataset.wfr]; if(f){ f.g=Math.max(0,f.g+ +t.dataset.d); if(!f.g) delete FR()[t.dataset.wfr]; } saveTracker(); renderFridge(); openWizard(1); return; }
  if(t.dataset.wfx){ delete FR()[t.dataset.wfx]; saveTracker(); renderFridge(); openWizard(1); return; }
  if(t.dataset.wst){ FR()[t.dataset.wst]={g:500, added:Date.now()}; saveTracker(); renderFridge(); openWizard(1); return; }
  if(t.dataset.wbusy){ wiz.busy=t.dataset.wbusy; wiz.cook=$('#wcook')?.value||wiz.cook; wiz.cookTime=$('#wtime')?.value||wiz.cookTime; openWizard(2); return; }
  if(t.dataset.wdec){ const [k,v]=t.dataset.wdec.split('|'); wiz.dec[k]=v; openWizard(3); return; }
  if(t.dataset.wadd){ wiz.add = wiz.add===t.dataset.wadd ? '' : t.dataset.wadd; wiz.addStep=0; openWizard(3); return; }
  if(t.dataset.wmode){ const H=HAB(); H.mode=t.dataset.wmode; if(H.mode==='beginner' && H.goals.length>1) H.goals=H.goals.slice(0,1); saveTracker(); renderToday(); if(wiz&&$('.wiz')) openWizard(3); else if($('#notifOn')) openSettings(); return; }
  if(t.dataset.wpref){ const id=t.dataset.wpref; wiz.prefs.has(id)?wiz.prefs.delete(id):wiz.prefs.add(id); t.classList.toggle('on'); return; }
  if(t.dataset.pledit){ e.stopPropagation(); const [k,m]=t.dataset.pledit.split('|'); openSlot(k,m); return; }
  if(t.dataset.pleat){ e.stopPropagation(); const f=findPlanned(t.dataset.pleat); if(!f) return; const eaters={}; tracker.members.forEach(m=>eaters[m.id]=defaultPortion(m)); openLog(f.x.rid,{meal:f.x.meal, day:f.k, plan:f.x.id, eaters}); return; }
  if(t.dataset.pltask){ const f=findPlanned(t.dataset.pltask); if(!f) return; f.x.cooked=!f.x.cooked; if(f.x.cooked){ ACH()[f.k]={...(ACH()[f.k]||{}), 'b:planned':true}; toast('Cooked. Nice work!'); } touchActive(); saveTracker(); renderToday(); renderPlan(); return; }
  if(t.dataset.ach){ const k=dayKey(new Date()), a=ACH()[k]=ACH()[k]||{}, key=t.dataset.ach; a[key]=!a[key]; if(!a[key]) delete a[key]; touchActive(); saveTracker(); renderToday();
    if(a[key]){ const el=document.querySelector(`[data-ach="${CSS.escape(key)}"]`); el?.classList.add('pop'); toast(key.startsWith('g:')?'Goal met for today. Keep it going!':'Achievement unlocked!'); } return; }
  if(t.dataset.plday){ ui.planDay=fromKey(t.dataset.plday); renderPlan(); return; }
  if(t.dataset.plmo){ const d=ui.planDay||new Date(); ui.planDay=new Date(d.getFullYear(), d.getMonth()+ +t.dataset.plmo, 1, 12); renderPlan(); return; }
  if(t.dataset.plbuy){ const miss=needForDays(t.dataset.plbuy.split(',').filter(k=>k>=dayKey(new Date()))); const n=addToBasket(miss); closeModal(); renderPlan(); renderToday(); toast(n?`${n} ingredients added to the cart.`:'Nothing missing.'); return; }
  if(t.dataset.shopmode){ SHOP().mode=t.dataset.shopmode; saveTracker(); if($('#notifOn')) openSettings(); else if($('#bList')) openBasket(); else { const blk=t.closest('.store'); if(blk) blk.outerHTML=storeBlock(needForDays(Object.keys(PLAN()).filter(k=>k>=dayKey(new Date())))); } return; }
  if('copylist' in t.dataset){ const list=B().length?B():needForDays(Object.keys(PLAN()).filter(k=>k>=dayKey(new Date()))); const txt=list.map(i=>`${ING[i.id].name} – ${fmtG(i.g)}`).join('\n'); try{ navigator.clipboard.writeText(txt).then(()=>toast('Shopping list copied.')); }catch(err){ toast('Could not copy.'); } return; }
  if(t.id==='slotRm'){ const f=$('#slotf'); PLAN()[f.dataset.k]=(PLAN()[f.dataset.k]||[]).filter(x=>x.meal!==f.dataset.meal); saveTracker(); closeModal(); renderPlan(); renderToday(); return; }
  if(t.id==='voiceBtn'||'voice' in t.dataset){ openVoice(); return; }
  if(t.id==='micGo'){ startListening(); return; }
  if(t.id==='vgo'){ try{ rec?.abort(); }catch(err){} voiceParse($('#vtext').value); return; }
  if(t.id==='openBasket3'){ openBasket(); return; }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='waddstep'){ wiz.addStep=+t.value; openWizard(3); return; }
  if(t.id==='notifOn'){ enableNotifications(t.checked).then(()=>{ if($('#notifOn')) $('#notifOn').checked=NOTI().on; }); return; }
  if(t.id==='notifMe'){ NOTI().me=t.value; saveTracker(); return; }
  if(t.matches('[data-shopstore]')){ SHOP().store=t.value; saveTracker(); if($('#bList')) openBasket(); else { const blk=t.closest('.store'); if(blk) blk.outerHTML=storeBlock(needForDays(Object.keys(PLAN()).filter(k=>k>=dayKey(new Date())))); } return; }
});
document.addEventListener('submit',e=>{
  const f=e.target; if(f.id!=='slotf') return; e.preventDefault();
  const fd=new FormData(f), k=f.dataset.k, meal=f.dataset.meal; if(!fd.get('rid')){ toast('Choose a recipe.'); return; }
  const l=PLAN()[k]=PLAN()[k]||[]; const old=l.find(x=>x.meal===meal);
  const x={id:old?.id||uidP(), meal, rid:fd.get('rid'), cook:fd.get('cook'), time:fd.get('time')||MEAL_TIME[meal], leftover:!!fd.get('leftover'), cooked:old?.rid===fd.get('rid')?!!old?.cooked:false, eaten:old?.rid===fd.get('rid')?old?.eaten||null:null};
  PLAN()[k]=[...l.filter(y=>y.meal!==meal), x]; saveTracker(); closeModal(); renderPlan(); renderToday(); toast('Meal plan updated.');
});

// ---------- start ----------
function initPlan(){
  const H=HAB();
  // Habits fade if you stop: after two weeks away, every goal drops back to the easiest step.
  if(H.goals.length && Date.now()-(H.lastActive||0) > 14*864e5){ H.goals.forEach(g=>g.step=0); H.dropped=true; }
  touchActive(); saveTracker();
  setInterval(checkReminders, 30000); setTimeout(checkReminders, 1500);
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ renderToday(); checkReminders(); } });
}
