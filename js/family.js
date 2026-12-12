// ---------- family tracker ----------
const dayKey = d => d.toLocaleDateString('sv-SE');
function defaultTracker(){
  const t={members:[{id:'m1',name:'Ana',age:35,sex:'f',gen:'parent',type:'adult',kcal:2000},{id:'m2',name:'Marko',age:37,sex:'m',gen:'parent',type:'adult',kcal:2500},{id:'m3',name:'Lina',age:8,sex:'f',gen:'child',type:'child',kcal:1650},{id:'m4',name:'Tim',age:3,sex:'m',gen:'child',type:'toddler',kcal:1000}],log:{}};
  const r=starters.find(x=>x.id==='s1'); t.log[dayKey(new Date())]=[logEntry(r,{m1:.5,m2:.5,m3:.5,m4:.3},'Breakfast')];
  return t;
}
function logEntry(r, eaters, meal){ const s=sc(r), per={}; NV.F.forEach(f=>per[f]=+(s.totals[f]/r.servings).toFixed(3)); return {id:'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,5), rid:r.id, title:r.title, meal, eaters, per}; }
let saveT=null, saving=false, again=false;
function saveTracker(){
  local.tracker=tracker; saveLocal(); if(!(db&&uid)) return;
  clearTimeout(saveT); saveT=setTimeout(async function go(){ if(saving){ again=true; return; } saving=true;
    const keep={}; const cut=Date.now()-120*864e5; for(const [k,v] of Object.entries(tracker.log)) if(new Date(k).getTime()>=cut && v.length) keep[k]=v; tracker.log=keep;
    try{ await db.doc('data/users/'+uid+'/tracker').set(tracker); }catch(e){} saving=false; if(again){ again=false; go(); } },700);
}
function intake(m, key){ const t={}; NV.F.forEach(f=>t[f]=0); for(const e of (tracker.log[key]||[])){ const p=+(e.eaters[m.id]||0); if(p) NV.F.forEach(f=>t[f]+= (e.per[f]||0)*p); } return t; }
const shortLow = l => l.replace(/^Vitamin/,'vitamin').replace(/^[A-Z][a-z]/,x=>x.toLowerCase());
function tipsFor(m,i,T,n){ if(i.kcal<m.kcal/3) return ''; const low=MICROS.filter(([k])=>i[k]/T[k]<.35).slice(0,n); return low.length?`<div class="tips">${low.map(([k,l])=>{ const b=bestFor(k); return `<div class="tip">Low on ${shortLow(l)} so far${b?`: try <a data-r="${esc(b.id)}">${esc(b.title)}</a>`:''}.</div>`; }).join('')}</div>`:''; }
function macroRows(m,i,T,full){ const cT=m.kcal*.5/4, fT=m.kcal*.3/9; const r=(l,v,t,c)=>`<div class="row"><span>${l}</span><span class="track"><span style="width:${Math.min(100,100*v/t)}%;${c?'background:'+c:''}"></span></span><span class="n">${Math.round(v)}${full?' / '+Math.round(t):''} g</span></div>`;
  return r('Protein',i.prot,T.prot,'var(--terra)')+r('Carbs',i.carb,cT)+r('Fat',i.fat,fT,'#e3b54a'); }
function series(m){
  const P=ui.period, end=new Date(ui.day), bars=[]; let sum=0, n=0;
  const dayVal=d=>intake(m,dayKey(d)).kcal;
  if(P==='week'||P==='month'){ const N=P==='week'?7:30;
    for(let k=N-1;k>=0;k--){ const d=new Date(end.getTime()-k*864e5), v=dayVal(d); if(v>0){ sum+=v; n++; }
      bars.push({kcal:v, cur:k===0, label: P==='week'? d.toLocaleDateString('en-GB',{weekday:'narrow'}) : (k%5===0? String(d.getDate()):'')}); }
    return {bars, avg:n?sum/n:0, note: n? `${n} logged day${n>1?'s':''}.` : 'No meals logged in this period.'};
  }
  const keys=Object.keys(tracker.log).filter(k=>(tracker.log[k]||[]).some(e=>+e.eaters[m.id]>0)).sort();
  const monthAvg=(y,mo)=>{ let s=0,c=0; for(const k of keys){ const [Y,M]=k.split('-').map(Number); if(Y===y&&M===mo+1){ const v=intake(m,k).kcal; s+=v; c++; } } return {s,c}; };
  let start = P==='year' ? new Date(end.getFullYear(), end.getMonth()-11, 1) : (keys.length? new Date(keys[0]+'T00:00') : new Date(end.getFullYear(), end.getMonth(), 1));
  start=new Date(start.getFullYear(), start.getMonth(), 1);
  const months=(end.getFullYear()-start.getFullYear())*12+end.getMonth()-start.getMonth()+1;
  if(P==='all' && months>24){
    for(let y=start.getFullYear(); y<=end.getFullYear(); y++){ let s=0,c=0; for(let mo=0;mo<12;mo++){ const a=monthAvg(y,mo); s+=a.s; c+=a.c; } sum+=s; n+=c; bars.push({kcal:c?s/c:0, cur:y===end.getFullYear(), label:String(y).slice(2)}); }
  } else {
    for(let k=0;k<months;k++){ const d=new Date(start.getFullYear(), start.getMonth()+k, 1), a=monthAvg(d.getFullYear(), d.getMonth()); sum+=a.s; n+=a.c;
      bars.push({kcal:a.c?a.s/a.c:0, cur:k===months-1, label: months<=12? d.toLocaleDateString('en-GB',{month:'narrow'}) : (d.getMonth()===0? String(d.getFullYear()).slice(2) : '')}); }
  }
  return {bars, avg:n?sum/n:0, note: n? `Average per logged day, by ${P==='all'&&months>24?'year':'month'} · ${n} logged day${n>1?'s':''}.` : 'No meals logged in this period.'};
}
function renderFamily(){
  if(!tracker) return; const key=dayKey(ui.day); const today=dayKey(new Date());
  const isToday=key===today;
  $('#dLabel').textContent = isToday?'Today': ui.day.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
  $('#dToday').hidden = isToday; $('#dNext').disabled = isToday;
  if(!['all','family'].includes(ui.mem) && !tracker.members.some(m=>m.id===ui.mem)) ui.mem='family';
  $('#memChips').innerHTML = `<button class="chip" aria-pressed="${ui.mem==='all'||ui.mem==='family'}" data-mem="family">Whole family</button>`+tracker.members.map(m=>`<button class="chip mchip" aria-pressed="${ui.mem===m.id}" data-mem="${m.id}"><span class="av">${esc((m.name||'?')[0].toUpperCase())}</span>${esc(m.name)}</button>`).join('');
  const solo = tracker.members.find(m=>m.id===ui.mem);
  let entries=tracker.log[key]||[]; if(solo) entries=entries.filter(e=>+e.eaters[solo.id]>0);
  const mem=Object.fromEntries(tracker.members.map(m=>[m.id,m]));
  $('#meals').innerHTML = entries.length ? entries.map(e=>{ const sub = solo ? `${esc(e.meal)} · ${(+e.eaters[solo.id]).toFixed(2).replace(/\.?0+$/,'')} serving · ${Math.round(e.per.kcal*e.eaters[solo.id])} kcal`
      : `${esc(e.meal)} · ${Object.entries(e.eaters).filter(([,p])=>p>0).map(([id,p])=>esc((mem[id]?.name||'Removed'))+' ×'+(+p).toFixed(2).replace(/\.?0+$/,'')).join(', ')}`;
    return `<div class="meal"><div><b>${esc(e.title)}</b><br><small>${sub}</small></div><button data-rme="${e.id}" aria-label="Remove meal">×</button></div>`; }).join('')
    : `<p class="by">Nothing confirmed${solo?' for '+esc(solo.name):''} on this day. Use “Log a meal”, the microphone, or the Log button on a planned meal.</p>`;
  const fam=$('#fam'), box=$('#mealsBox');
  if(solo){
    box.parentNode.insertBefore(fam, box); fam.style.gridTemplateColumns='minmax(0,1fr)'; fam.style.marginBottom='14px';
    const m=solo, T=TYPES[m.type]||TYPES.adult, i=intake(m,key), p=Math.round(100*i.kcal/m.kcal);
    const ser=series(m), days=ser.bars;
    const maxK=Math.max(m.kcal*1.2,...days.map(d=>d.kcal)); const avg=ser.avg; const PL={week:'7-day',month:'30-day',year:'12-month',all:'all-time'}[ui.period];
    const prot=i.kcal?Math.round(100*i.prot*4/i.kcal):0;
    fam.innerHTML = `<button class="back" data-mem="all">‹ All members</button><div class="mem solo"><div class="mhead"><div><h2>${esc(m.name)}</h2><small>${esc(memLabel(m))} · ${m.kcal} kcal goal</small><button class="edit" data-em="${m.id}" style="margin-top:8px">Edit</button></div>
      <div class="ring" style="--p:${Math.min(100,p)}"><div><span><b>${Math.round(i.kcal)}</b>kcal · ${p}%</span></div></div></div>
      <div class="stat3"><div><b>${Math.max(0,Math.round(m.kcal-i.kcal))}</b>kcal left</div><div><b>${Math.round(avg)}</b>${PL} avg kcal/day</div><div><b>${prot}%</b>kcal from protein</div></div>
      <h4>Macronutrients · confirmed meals</h4>${macroRows(m,i,T,true)}
      ${plannedRows(m,i,key)}
      <h4>Micronutrients · % of daily need</h4>${nutrientRows(i,T,MICROS)}
      <h4>Calories per day</h4><div class="per">${[['week','Last 7 days'],['month','Last month'],['year','Last year'],['all','All time']].map(([k,l])=>`<button class="chip" data-per="${k}" aria-pressed="${ui.period===k}">${l}</button>`).join('')}</div>
      <div class="week" style="grid-template-columns:repeat(${days.length},minmax(0,1fr));gap:${days.length>12?2:6}px">${days.map(d=>`<div class="${d.cur?'cur':''}"><span>${days.length<=12&&d.kcal?Math.round(d.kcal):''}</span><span class="b" style="height:${Math.round(100*d.kcal/maxK)}%"></span>${esc(d.label)}</div>`).join('')}</div>
      <p class="by" style="margin:4px 0 0">${ser.note} Goal: ${m.kcal} kcal/day.</p>
      ${tipsFor(m,i,T,2)}</div>`;
  } else if(ui.mem==='family'){
    box.parentNode.insertBefore(fam, box); fam.style.gridTemplateColumns='minmax(0,1fr)'; fam.style.marginBottom='14px';
    const ms=tracker.members, I=ms.map(m=>({m,T:TYPES[m.type]||TYPES.adult,i:intake(m,key)}));
    const tk=I.reduce((a,x)=>a+x.i.kcal,0), tg=ms.reduce((a,m)=>a+m.kcal,0), p=tg?Math.round(100*tk/tg):0;
    const sum=f=>I.reduce((a,x)=>a+x.i[f],0), tgt=f=>I.reduce((a,x)=>a+x.T[f],0);
    const onT=I.filter(x=>x.i.kcal>=.8*x.m.kcal&&x.i.kcal<=1.15*x.m.kcal).length;
    const dayE=tracker.log[key]||[]; const scs=dayE.map(e=>{ const r=recipeById(e.rid); return r?sc(r).R:null; }).filter(x=>x!=null); const avgS=scs.length?Math.round(scs.reduce((a,b)=>a+b,0)/scs.length):0;
    const cov=MICROS.map(([k,l])=>[k,l,I.length?I.reduce((a,x)=>a+Math.min(1.5,x.i[k]/x.T[k]),0)/I.length:0]);
    fam.innerHTML = `<div class="fsum" data-mem="all"><div class="mhead"><div><h2>The family</h2><small>${ms.length} members · ${tg} kcal goal together</small></div>
      <div class="ring" style="--p:${Math.min(100,p)}"><div><span><b>${Math.round(tk)}</b>kcal · ${p}%</span></div></div></div>
      ${treeHTML(ms,{key})}<p class="by" style="text-align:center;margin:0 0 4px">Tap a family member to see their day. The ring shows calories from confirmed meals.</p>
      <div class="stat3"><div><b>${dayE.length}</b>meals logged</div><div><b>${onT}/${ms.length}</b>on target</div><div><b>${avgS?grade(avgS):'–'}</b>meal grade</div></div>
      <h4>Family macronutrients</h4>
      ${[['Protein','prot',tgt('prot')],['Carbs','carb',ms.reduce((a,m)=>a+m.kcal*.5/4,0)],['Fat','fat',ms.reduce((a,m)=>a+m.kcal*.3/9,0)]].map(([l,f,t])=>`<div class="row"><span>${l}</span><span class="track"><span style="width:${Math.min(100,100*sum(f)/t)}%"></span></span><span class="n">${Math.round(sum(f))} g</span></div>`).join('')}
      <h4>Micronutrients · family average</h4>
      ${cov.map(([k,l,c])=>`<div class="row"><span>${l}</span><span class="track"><span style="width:${Math.min(100,c*100)}%"></span></span><span class="n">${Math.round(c*100)}%</span></div>`).join('')}
      
      ${habitProgressHTML()}
      <div class="seeall"><span>See all members</span><span>›</span></div></div>`;
  } else {
    box.parentNode.insertBefore(fam, box); fam.style.gridTemplateColumns=''; fam.style.marginBottom='14px';
    fam.innerHTML = `<button class="back" data-mem="family" style="grid-column:1/-1">‹ Family overview</button>`+tracker.members.map(m=>{ const T=TYPES[m.type]||TYPES.adult, i=intake(m,key), p=Math.round(100*i.kcal/m.kcal);
      return `<div class="mem" data-mem="${m.id}" style="cursor:pointer"><div class="mhead"><div><h3>${esc(m.name)}</h3><small>${esc(memLabel(m))} · ${m.kcal} kcal goal</small><span class="by" style="display:block;margin-top:8px;color:var(--hi);font-weight:600">See details ›</span></div>
       <div class="ring" style="--p:${Math.min(100,p)}"><div><span><b>${Math.round(i.kcal)}</b>kcal · ${p}%</span></div></div></div>${macroRows(m,i,T,false)}${tipsFor(m,i,T,1)}</div>`; }).join('');
  }
  $('#famNote').textContent = (db&&uid ? 'Your family tracker is private to you and saved to your account.' : 'The tracker is saved in this browser.') + ' Targets are general reference values, not medical advice.';
}
function openLog(rid, o={}){
  const rs=[...allRecipes()].sort((a,b)=>a.title.localeCompare(b.title)); const liked=rs.filter(r=>myLikes().includes(r.id));
  if(!rs.length){ toast('No recipes to log yet.'); return; }
  const day=o.day||dayKey(ui.day), isToday=day===dayKey(new Date());
  const planned=(tracker.plan?.[day]||[]).filter(x=>!x.eaten&&recipeById(x.rid));
  const sel=rid||(liked[0]||rs[0]).id; const solo=!o.eaters&&tracker.members.find(m=>m.id===ui.mem);
  const opt=r=>`<option value="${esc(r.id)}" ${r.id===sel?'selected':''}>${esc(r.title)}</option>`;
  openModal(`<form class="form" novalidate id="lf" data-day="${day}" data-plan="${esc(o.plan||'')}"><h2>Log a meal${solo?' for '+esc(solo.name):''}</h2><p class="by" style="margin:-8px 0 0">For ${isToday?'today':esc(fmtDay(fromKey(day)))}. Portions are servings of the recipe.</p>
   ${o.heard?`<p class="heard">“${esc(o.heard)}”<small>Check what was understood and fix anything that is off.</small></p>`:''}
   ${planned.length&&!o.plan?`<div><b style="font-size:14px">Planned today</b><div class="picks" style="margin-top:6px">${planned.map(x=>`<button type="button" class="pick" data-pick="${esc(x.rid)}" data-pickplan="${esc(x.id)}" data-pickmeal="${x.meal}" aria-pressed="${x.rid===sel}"><span class="av" style="background:var(--mid)">${x.meal[0]}</span><b>${esc(recipeById(x.rid).title)}</b></button>`).join('')}</div></div>`:''}
   ${liked.length&&!o.plan?`<div><b style="font-size:14px">Your liked recipes</b><div class="picks" style="margin-top:6px">${liked.map(r=>`<button type="button" class="pick" data-pick="${esc(r.id)}" aria-pressed="${r.id===sel}"><span class="av">${ICON_HEART}</span><b>${esc(r.title)}</b></button>`).join('')}</div></div>`:''}
   <div class="two"><label>Recipe<select name="rid">${liked.length?`<optgroup label="Liked">${liked.map(opt).join('')}</optgroup><optgroup label="All recipes">${rs.filter(r=>!liked.includes(r)).map(opt).join('')}</optgroup>`:rs.map(opt).join('')}</select></label>
   <label>Meal<select name="meal"><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snack</option></select></label></div>
   <div><b style="font-size:14px">Who ate how much</b>${tracker.members.map(m=>{ let d = o.eaters ? (o.eaters[m.id]||0) : defaultPortion(m); if(solo&&m.id!==solo.id) d=0; return `<div class="eat"><span><b>${esc(m.name)}</b> <span class="by">${esc(memLabel(m))}</span></span><div class="step"><button type="button" data-p="${m.id}" data-d="-.25" aria-label="Less">−</button><span id="p-${m.id}">${+d.toFixed(2)}</span><button type="button" data-p="${m.id}" data-d=".25" aria-label="More">+</button></div></div>`; }).join('')}</div>
   ${Object.keys(FR()).length?`<label class="chkrow"><input type="checkbox" name="usefr" ${SET().autoFridge?'checked':''}> Take this recipe’s ingredients out of the fridge</label>`:''}
   <label class="chkrow"><input type="checkbox" name="share"> Also share it on your profile</label>
   <div class="acts"><button class="btn" type="submit">Confirm meal</button><button class="btn o" type="button" data-close>Cancel</button></div></form>`);
  const h=new Date().getHours(); $('#lf [name=meal]').value = o.meal || (h<11?'Breakfast':h<15?'Lunch':h<18?'Snack':'Dinner');
  $('#lf [name=rid]').onchange=e=>{ document.querySelectorAll('.pick').forEach(x=>x.setAttribute('aria-pressed',x.dataset.pick===e.target.value)); const pl=planned.find(x=>x.rid===e.target.value); $('#lf').dataset.plan = o.plan && e.target.value===rid ? o.plan : pl?pl.id:''; };
}
const ACT={sedentary:['Sedentary (desk, little exercise)',1.4],light:['Lightly active',1.55],moderate:['Moderately active',1.7],active:['Very active',1.85],athlete:['Athlete / heavy work',2.05]};
function stageOf(age,preg){ return age<4?'toddler':age<11?'child':age<18?'teen':preg?'pregnancy':'adult'; }
function memLabel(m){ const T=TYPES[m.type]||TYPES.adult; return (typeof genLabel==='function'?genLabel(m)+' · ':'')+(m.age!=null&&m.age!=='' ? `${m.sex==='m'?'Male':'Female'}, ${m.age} y${m.type==='pregnancy'?' · pregnant':''}` : T.label); }
function estKcal(v){
  const a=Math.max(1,+v.age||0), f=v.sex!=='m', pal=ACT[v.activity]?.[1]||1.55;
  if(v.age===''||v.age==null||!v.sex) return null; let k;
  if(a>=18 && +v.height>0 && +v.weight>0) k=(10*v.weight+6.25*v.height-5*a+(f?-161:5))*pal;
  else { const T=[[4,1000,950],[7,1400,1300],[11,1800,1650],[15,2300,2050],[18,2800,2200],[51,2500,2000],[71,2300,1850],[200,2100,1750]].find(r=>a<r[0]); k=(f?T[2]:T[1])*pal/1.55; }
  if(v.pregnant && f && a>=15) k+=300;
  return Math.round(k/10)*10;
}
function openMember(id){
  const m=tracker.members.find(x=>x.id===id)||{id:'',name:'',age:'',sex:'',kcal:''};
  const v=x=>x==null?'':esc(x);
  openModal(`<form class="form" novalidate id="mf" data-id="${esc(m.id)}"><h2>${m.id?'Edit':'Add'} family member</h2>
   <label>Name<input name="name" required maxlength="30" value="${v(m.name)}"></label>
   <div class="two"><label>Age<input name="age" type="number" min="0" max="120" required value="${v(m.age)}" inputmode="numeric"></label>
   <label>Sex<select name="sex" required><option value="" ${!m.sex?'selected':''} disabled>Choose</option><option value="f" ${m.sex==='f'?'selected':''}>Female</option><option value="m" ${m.sex==='m'?'selected':''}>Male</option></select></label></div>
   <label>Place in the family tree<select name="gen">${GENS.map(([k,l])=>`<option value="${k}" ${m.id&&genOf(m)===k?'selected':''}>${l}</option>`).join('')}</select></label>
   <details class="opt" ${m.height||m.weight||m.activity?'open':''}><summary>Optional: height, weight, activity</summary>
    <div class="two"><label>Height (cm)<input name="height" type="number" min="50" max="230" value="${v(m.height)}" inputmode="numeric"></label>
    <label>Weight (kg)<input name="weight" type="number" min="5" max="250" step="0.1" value="${v(m.weight)}" inputmode="decimal"></label></div>
    <label style="margin-top:12px">Activity<select name="activity"><option value="">Not set (average)</option>${Object.entries(ACT).map(([k,[l]])=>`<option value="${k}" ${m.activity===k?'selected':''}>${l}</option>`).join('')}</select></label>
    <label class="chkrow" id="pregRow" style="margin-top:12px"><input type="checkbox" name="pregnant" ${m.pregnant?'checked':''}> Pregnant</label>
    <label style="margin-top:12px">Daily kcal goal<input name="kcal" type="number" min="600" max="5000" value="${v(m.kcal)}"></label>
    <p class="by" id="kcalHint" style="margin:6px 0 0"></p></details>
   <div class="acts"><button class="btn" type="submit">Save</button>${m.id?'<button class="btn o" type="button" id="rmMem">Remove member</button>':''}<button class="btn o" type="button" data-close>Cancel</button></div></form>`);
  const f=$('#mf'), kc=f.elements.kcal; let manual=!!m.manual; let genSet=!!m.id;
  f.elements.gen.oninput=f.elements.gen.onchange=()=>{ genSet=true; }; if(!m.id) f.elements.gen.value='parent';
  const upd=()=>{ const val=Object.fromEntries(new FormData(f)); if(!genSet && +val.age>0) f.elements.gen.value = +val.age>=65?'gp':+val.age>=18?'parent':'child'; $('#pregRow').style.display = val.sex==='f'&&+val.age>=15 ? '' : 'none';
    const e=estKcal({...val, pregnant:f.elements.pregnant.checked}); $('#kcalHint').textContent = e ? (manual?`Estimated need: ${e} kcal. You set your own goal.`:`Estimated from age, sex${val.height&&val.weight&&+val.age>=18?', height, weight':''}${val.activity?' and activity':''}.`) : 'Enter age and sex for an estimate.';
    if(!manual && e) kc.value=e; };
  kc.oninput=()=>{ manual=true; upd(); }; f.oninput=e=>{ if(e.target!==kc) upd(); }; f.onchange=upd; upd();
  f.dataset.manual='';
  kc.addEventListener('input',()=>f.dataset.manual='1');
}

// planned (from the meal plan) next to confirmed (logged) nutrition for one person
function plannedRows(m,i,key){
  if(typeof plannedIntake!=='function') return ''; const P=plannedIntake(m,key); if(!P.kcal) return `<p class="by" style="margin:8px 0 0">Nothing planned for this day.</p>`;
  const r=(l,f,u)=>{ const p=P[f], c=i[f]; return `<div class="row pvc"><span>${l}</span><span class="track two"><span class="pl" style="width:${Math.min(100,100*p/Math.max(p,c,1))}%"></span><span style="width:${Math.min(100,100*c/Math.max(p,c,1))}%"></span></span><span class="n">${Math.round(c)} / ${Math.round(p)}${u}</span></div>`; };
  return `<h4>Confirmed vs planned</h4>${r('Energy','kcal',' kcal')}${r('Protein','prot',' g')}${r('Carbs','carb',' g')}${r('Fat','fat',' g')}${r('Fibre','fib',' g')}
   <p class="by" style="margin:4px 0 0"><span class="lg pl"></span>planned <span class="lg"></span>confirmed so far</p>`;
}
function habitProgressHTML(){
  if(typeof HAB!=='function') return ''; const H=HAB(); if(!H.goals.length) return `<h4>Habits</h4><p class="by" style="margin:0">No habit goal yet. Start one in the weekly planning on the Today screen.</p>`;
  const wk=wkKey(ui.day);
  return `<h4>Habit progress · this week</h4>${H.goals.map(g=>{ const d=goalDays(g,wk), st=HABITS[g.key].steps; return `<div class="hab"><div><b>${esc(goalText(g)[0])}</b><small>${esc(HABITS[g.key].name)} · step ${Math.min(g.step+1,st.length)} of ${st.length} · ${d}/${needDays()} days</small></div>${dots(g,wk)}</div>`; }).join('')}`;
}
