// ---------- recipes view ----------
function renderCats(){ const h=$('#recH'); if(h) h.textContent = ui.cat==='Liked'?'Your liked recipes':'Family recipe box'; const lb=$('#likedBtn'); if(lb){ lb.setAttribute('aria-pressed',ui.cat==='Liked'); $('#likedN').textContent=myLikes().length; } $('#cats').innerHTML = CATS.filter(c=>c!=='Liked').map(c=>`<button class="chip" aria-pressed="${ui.cat===c}" data-c="${c}">${c}</button>`).join(''); }
function filtered(){
  const q=ui.q.trim().toLowerCase(), mine=myLikes();
  let l = allRecipes().filter(r => ui.cat==='All' || (ui.cat==='Community'? r.author!=='nouravie' : ui.cat==='Liked'? mine.includes(r.id) : r.cat===ui.cat));
  if(q) l = l.filter(r => (r.title+' '+r.desc+' '+r.items.map(i=>ING[i.id].name).join(' ')).toLowerCase().includes(q));
  const f = {score:(a,b)=>sc(b).R-sc(a).R, likes:(a,b)=>likeCount(b.id)-likeCount(a.id)||sc(b).R-sc(a).R, new:(a,b)=>b.created-a.created, time:(a,b)=>a.mins-b.mins};
  return l.sort(f[ui.sort]);
}
function thumb(r){ const v=mediaUrl(r.video), im=mediaUrl(r.image);
  return `<div class="thumb">${v?`<video src="${v}" muted playsinline preload="metadata"></video>`: im?`<img src="${im}" alt="">`: plate(r)}${badge(r)}${v?'<span class="vid">Video</span>':''}</div>`; }
function renderGrid(){
  const l=filtered(), mine=myLikes();
  $('#grid').innerHTML = l.length ? l.map(r=>{ const s=sc(r);
    return `<article class="card" data-r="${esc(r.id)}" tabindex="0">${thumb(r)}<div class="cbody"><h3>${esc(r.title)}</h3>
    <div class="meta"><span>${r.mins} min</span><span>${Math.round(s.totals.kcal/r.servings)} kcal / serving</span><span>${esc(r.cat)}</span></div>
    <div class="ingp">${r.items.filter(i=>i.id!=='salt').map(i=>esc(ING[i.id].name.split(',')[0])).join(' · ')}</div>
    <div class="foot"><span class="by">${authorChip(r)}</span><span style="display:flex;gap:4px"><button class="bk" data-addall="${esc(r.id)}" aria-label="Add ingredients to basket">${ICON_BASK}</button><button class="like ${mine.includes(r.id)?'on':''}" data-like="${esc(r.id)}" aria-label="Like">${ICON_HEART}${likeCount(r.id)}</button></span></div></div></article>`; }).join('')
    : `<div class="empty">${ui.cat==='Liked'?'No liked recipes yet. Tap the heart on any recipe.':'No recipes match. Try another search, or post your own.'}</div>`;
  resolveNames();
}
async function resolveNames(){
  if(!users) return; const ids=[...new Set([...document.querySelectorAll('[data-uid]')].map(e=>e.dataset.uid))].filter(i=>i!==uid&&i!=='me');
  if(!ids.length) return; const ps=await users.profiles(ids);
  document.querySelectorAll('[data-uid]').forEach(e=>{ const p=ps[e.dataset.uid]; if(p&&p.name) e.textContent=p.name; });
}

// ---------- likes ----------
async function toggleLike(id){
  const mine=[...myLikes()]; const i=mine.indexOf(id); i>=0?mine.splice(i,1):mine.push(id);
  if(db && uid && canWrite!==false){
    const prev=likesByUser[uid]; likesByUser[uid]=mine; renderAll();
    try { await db.doc('likes/'+uid).set({ids:mine}); } catch(e){ likesByUser[uid]=prev; canWrite=false; toast('You can view this page but not like recipes. Ask the owner for Contributor access.'); renderAll(); }
  } else { local.likes=mine; saveLocal(); renderAll(); }
}

// ---------- detail ----------
function openModal(html){ const ov=$('#ov'); if(!ov.classList.contains('on')){ ui.lockY=window.scrollY; Object.assign(document.body.style,{position:'fixed',top:-ui.lockY+'px',left:'0',right:'0'}); } $('#sheet').innerHTML='<button class="x" data-close aria-label="Close">×</button>'+html; $('#sheet').style.transform=''; $('#sheet').scrollTop=0; ov.scrollTop=0; ov.classList.add('on'); $('#sheet .x').focus({preventScroll:true}); }
function closeModal(){ const ov=$('#ov'); if(!ov.classList.contains('on')) return; ov.classList.remove('on'); Object.assign(document.body.style,{position:'',top:'',left:'',right:''}); window.scrollTo(0,ui.lockY||0); $('#sheet').innerHTML=''; }
function nutrientRows(n, ref, keys){ return keys.map(([k,l,u])=>{ const p=Math.round(100*(n[k]||0)/ref[k]); return `<div class="row"><span>${l}</span><span class="track"><span style="width:${Math.min(100,p)}%"></span></span><span class="n">${p}%</span></div>`; }).join(''); }
function openRecipe(id, mult){
  const r=allRecipes().find(x=>x.id===id); if(!r) return; const s=sc(r), g=grade(s.R); const per=1/r.servings, srv=mult||r.servings, f=srv/r.servings;
  const t=s.totals, kc=t.kcal*per; const v=mediaUrl(r.video), im=mediaUrl(r.image); const mine=myLikes();
  const sp=s.split;
  openModal(`<div class="dhead"><div class="pl">${v?`<video src="${v}" controls playsinline autoplay muted loop></video>`: im?`<img src="${im}" alt="">`: plate(r)}</div>
   <div><h2>${esc(r.title)}</h2><p>${esc(r.desc)}</p><div class="meta" style="color:inherit;opacity:.85;margin-top:10px"><span>${r.mins} min</span><span>${esc(r.cat)}</span></div>
   ${(()=>{ const k=akey(r.author), p=person(k); return `<button class="aurow" data-prof="${esc(k)}">${avatar(p)}<span><b>${esc(k==='me'?'You':p.name)}</b><small>View profile ›</small></span></button>`; })()}
   <div class="acts"><button class="btn" data-log="${esc(r.id)}">Log this meal</button><button class="like ${mine.includes(r.id)?'on':''}" data-like="${esc(r.id)}" style="color:var(--cream)">${ICON_HEART}${likeCount(r.id)}</button>
   ${(r.author===uid||r.author==='me'||r.localOnly)&&r.author!=='nouravie'?`<button class="btn o" style="color:var(--cream)" data-del="${esc(r.id)}">Delete</button>`:''}</div></div></div>
   <div class="dbody"><div class="sec"><h3>Ingredients</h3><div class="srv">Servings <button data-srv="${esc(r.id)}" data-n="${Math.max(1,srv-1)}" aria-label="Fewer">−</button><b>${srv}</b><button data-srv="${esc(r.id)}" data-n="${srv+1}" aria-label="More">+</button></div>
    <ul class="ings">${r.items.map(i=>{ const n=ING[i.id], gg=grade(n.score); return `<li><span><span class="dot" style="background:${n.color}"></span>${esc(n.name)}<span class="mini" style="background:${GC[gg]}">${Math.round(n.score)}</span></span><span class="gb"><span class="g">${Math.round(i.g*f)} g</span><button class="bk ${inBasket(i.id)?'in':''}" data-addi="${i.id}" data-g="${Math.round(i.g*f)}" aria-label="Add ${esc(n.name)} to basket">${ICON_BASK}</button></span></li>`; }).join('')}</ul>
    <button class="btn g" style="margin-top:12px;width:100%;justify-content:center" data-addall="${esc(r.id)}" data-f="${f}">${ICON_BASK}Add all to basket</button>
    <h3 style="margin-top:22px">Steps</h3><ol class="steps">${r.steps.map(x=>`<li>${esc(x)}</li>`).join('')||'<li>No steps added.</li>'}</ol></div>
   <div class="sec"><div class="score"><div class="sbig"><i style="background:${GC[g]}">${g}</i><div><b>${Math.round(s.R)}</b> / 100<div class="by">Recipe nutrition score</div></div></div>
    <div class="row"><span>Ingredients Q</span><span class="track"><span style="width:${s.Q}%"></span></span><span class="n">${Math.round(s.Q)}</span></div>
    <div class="row"><span>Balance B</span><span class="track"><span style="width:${s.B}%"></span></span><span class="n">${Math.round(s.B)}</span></div>
    <div class="row"><span>Variety V</span><span class="track"><span style="width:${s.V/12*100}%"></span></span><span class="n">+${s.V}</span></div>
    ${s.P>0?`<div class="row"><span>Sugar P</span><span class="track"><span style="width:${Math.min(100,s.P*4)}%;background:#c4483a"></span></span><span class="n">−${Math.round(s.P)}</span></div>`:''}
    <p class="by" style="margin:8px 0 0">Based on the ingredients' nutrient density, macro balance, variety and added sugar.</p></div>
    <h3 style="margin:22px 0 6px">Per serving</h3><div class="kcal">${Math.round(kc)} kcal</div>
    <div class="split"><span style="width:${sp.prot}%;background:var(--terra)"></span><span style="width:${sp.carb}%;background:var(--mid)"></span><span style="width:${sp.fat}%;background:#e3b54a"></span></div>
    <div class="legend"><span>Protein ${(t.prot*per).toFixed(0)} g (${Math.round(sp.prot)}%)</span><span>Carbs ${(t.carb*per).toFixed(0)} g (${Math.round(sp.carb)}%)</span><span>Fat ${(t.fat*per).toFixed(0)} g (${Math.round(sp.fat)}%)</span></div>
    <h3 style="margin:20px 0 6px">Micronutrients</h3><p class="by" style="margin:0 0 6px">% of an adult's daily need, per serving</p>
    ${nutrientRows(Object.fromEntries(Object.entries(t).map(([k,x])=>[k,x*per])), TYPES.adult, MICROS)}</div></div>`);
  resolveNames();
}

// ---------- post recipe ----------
const ingOpts = Object.values(ING).sort((a,b)=>a.name.localeCompare(b.name)).map(i=>`<option value="${i.id}">${esc(i.name)}</option>`).join('');
let draft=null;
function openPost(){
  draft={items:[{id:'',g:''}], file:null};
  openModal(`<form class="form" novalidate id="pf"><h2>Post a recipe</h2>
   <label>Title<input name="title" required maxlength="80" placeholder="Grandma's barley stew"></label>
   <label>Short description<textarea name="desc" rows="2" maxlength="300" placeholder="What makes it a family favourite?"></textarea></label>
   <div class="two"><label>Category<select name="cat"><option>Breakfast</option><option>Lunch</option><option selected>Dinner</option><option>Snack</option></select></label>
   <label>Minutes<input name="mins" type="number" min="1" max="600" value="30"></label><label>Servings<input name="servings" type="number" min="1" max="30" value="4"></label></div>
   <div><b>Ingredients (grams for the whole recipe)</b><div id="irows" style="margin-top:8px"></div><button type="button" class="btn o" id="addI">Add ingredient</button></div>
   <div class="live" id="live"></div>
   <label>Steps, one per line<textarea name="steps" rows="4" placeholder="Chop the vegetables.&#10;Simmer for 20 minutes."></textarea></label>
   <label>Video or photo (optional)<input name="media" type="file" accept="video/*,image/*"></label>
   <p class="by" id="mediaNote" style="margin:-8px 0 0"></p>
   <div class="acts"><button class="btn" type="submit">Publish recipe</button><button class="btn o" type="button" data-close>Cancel</button></div></form>`);
  $('#mediaNote').textContent = assets ? 'Videos up to 20 MB appear in the Reels tab.' : 'Uploads are kept on this device only for this visit.';
  drawRows();
}
function drawRows(){
  $('#irows').innerHTML = draft.items.map((it,i)=>`<div class="irow"><select data-ii="${i}" aria-label="Ingredient"><option value="">Choose ingredient</option>${ingOpts.replace(`value="${it.id}"`,`value="${it.id}" selected`)}</select>
   <input data-ig="${i}" type="number" min="1" max="5000" placeholder="g" value="${esc(it.g)}" aria-label="Grams"><button type="button" data-rm="${i}" aria-label="Remove">×</button></div>`).join('');
  drawLive();
}
function drawLive(){
  const s=recipeScore(draft.items.filter(i=>i.id&&+i.g>0).map(i=>({id:i.id,g:+i.g}))); const sv=+(document.querySelector('#pf [name=servings]')?.value)||1;
  $('#live').innerHTML = s ? `<i style="background:${GC[grade(s.R)]}">${grade(s.R)}</i><div><b>Score ${Math.round(s.R)}</b><div class="by">${Math.round(s.totals.kcal/sv)} kcal per serving · Q ${Math.round(s.Q)} · B ${Math.round(s.B)} · V +${s.V}${s.P?` · P −${Math.round(s.P)}`:''}</div></div>` : '<div class="by">Add ingredients to see the live nutrition score.</div>';
}
async function submitPost(form){
  if(!form.elements.title.value.trim()){ toast('Give your recipe a title.'); form.elements.title.focus(); return; }
  const fd=new FormData(form); const items=draft.items.filter(i=>i.id&&+i.g>0).map(i=>({id:i.id,g:Math.round(+i.g)}));
  if(!items.length){ toast('Add at least one ingredient with grams.'); return; }
  const r={ id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6), title:fd.get('title').trim(), desc:fd.get('desc').trim(), cat:fd.get('cat'),
    mins:+fd.get('mins')||0, servings:+fd.get('servings')||1, items, steps:String(fd.get('steps')).split('\n').map(x=>x.trim()).filter(Boolean), created:Date.now(), video:null, image:null };
  const file=fd.get('media'); const btn=form.querySelector('[type=submit]'); btn.disabled=true; btn.textContent='Publishing…';
  if(file && file.size){
    const kind=file.type.startsWith('video')?'video':'image';
    if(assets){ try { const a=await assets.upload(file); r[kind]={id:a.id}; } catch(e){ toast('Upload failed; publishing without media.'); } }
    else r[kind]=URL.createObjectURL(file);
  }
  let shared=false;
  if(db && uid && canWrite!==false && !(typeof r.video==='string'||typeof r.image==='string')){
    const mine=[...(community[uid]||[]), r];
    try { await db.doc('recipes/'+uid).set({list:mine}); community[uid]=mine; shared=true; } catch(e){ canWrite=false; }
  }
  if(!shared){ r.localOnly=true; local.recipes=[...(local.recipes||[]), r]; if(typeof r.video!=='string'&&typeof r.image!=='string') saveLocal(); }
  closeModal(); ui.cat='All'; ui.sort='new'; $('#sort').value='new'; renderAll();
  toast(shared?'Recipe published for everyone.':'Saved on this device. Sign in with Contributor access to share it.');
}
async function deleteRecipe(id){
  if(db && uid && (community[uid]||[]).some(r=>r.id===id)){ const mine=community[uid].filter(r=>r.id!==id); try{ await db.doc('recipes/'+uid).set({list:mine}); community[uid]=mine; }catch(e){ toast('Could not delete.'); return; } }
  local.recipes=(local.recipes||[]).filter(r=>r.id!==id); saveLocal(); closeModal(); renderAll(); toast('Recipe deleted.');
}
