// ---------- routing & events ----------
function show(v){
  if(!['recipes','family','fridge','reels','profile'].includes(v)) v='family';
  if(ui.view && ui.view!==v) ui.sc[ui.view]=window.scrollY;
  const prevV=ui.view; ui.view=v;
  if(v==='profile') renderProfile();
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));
  document.querySelectorAll('.tab').forEach(t=>t.setAttribute('aria-selected',t.dataset.v===v));
  if(v!=='reels'){ clearInterval(reelTimer); document.querySelectorAll('.reel video').forEach(x=>x.pause()); }
  if(v==='reels') setSeg(ui.fseg||'reels');
  $('.top').classList.remove('hide');
  if(prevV!==v) requestAnimationFrame(()=>window.scrollTo(0, v==='profile'?0:(ui.sc[v]||0)));
}
function renderAll(){ renderCats(); renderGrid(); renderFamily(); renderFridge(); if($('#v-profile').classList.contains('on')) renderProfile(); if($('#v-reels').classList.contains('on')) setSeg(ui.fseg||'reels'); }
const route=()=>show(location.hash.slice(1));
window.addEventListener('hashchange',route);
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{ if(t.dataset.v==='profile'){ ui.pid='me'; if(location.hash==='#profile'){ ui.ptab='posts'; renderProfile(); window.scrollTo({top:0,behavior:'smooth'}); return; } } if(location.hash==='#'+t.dataset.v){ window.scrollTo({top:0,behavior:'smooth'}); return; } location.hash=t.dataset.v; });
let qTimer=null;
$('#q').oninput=e=>{ ui.q=e.target.value; clearTimeout(qTimer); qTimer=setTimeout(renderGrid,120); };
$('#q').onsearch=()=>{ clearTimeout(qTimer); renderGrid(); };
$('#sort').onchange=e=>{ ui.sort=e.target.value; renderGrid(); };
$('#postBtn').onclick=openCreate;
$('#setBtn').onclick=()=>openSettings();
$('#shareMeal').onclick=()=>openShare();
$('#likedBtn').onclick=()=>{ ui.cat = ui.cat==='Liked'?'All':'Liked'; renderCats(); renderGrid(); window.scrollTo({top:0,behavior:'smooth'}); };
$('#logBtn').onclick=()=>openLog();
$('#addMem').onclick=()=>openMember('');
$('#dPrev').onclick=()=>{ ui.day=new Date(ui.day.getTime()-864e5); renderFamily(); };
$('#dNext').onclick=()=>{ const n=new Date(ui.day.getTime()+864e5); if(dayKey(n)>dayKey(new Date())){ toast('That day has not happened yet.'); return; } ui.day=n; renderFamily(); };
$('#dToday').onclick=()=>{ ui.day=new Date(); renderFamily(); };
$('#rPrev').onclick=()=>reelStep(-1); $('#rNext').onclick=()=>reelStep(1);
$('#reels').addEventListener('keydown',e=>{ if(e.key==='ArrowDown'||e.key==='ArrowRight'){ e.preventDefault(); reelStep(1); } if(e.key==='ArrowUp'||e.key==='ArrowLeft'){ e.preventDefault(); reelStep(-1); } });
$('#ov').addEventListener('click',e=>{ if(e.target.id==='ov') closeModal(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&$('#ov').classList.contains('on')) closeModal(); if(e.key==='Enter'&&e.target.classList?.contains('card')) openRecipe(e.target.dataset.r); });
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-prof],[data-back],[data-seecomm],[data-follow],[data-seg],[data-plike],[data-delpost],[data-mpost],[data-ate],#cMeal,#cRecipe,[data-thm],#setProf,#setFam,#expData,#resetAll,[data-ptab],#editProf,#shareProf,[data-per],[data-pick],[data-addall],[data-addi],[data-addmiss],[data-unb],[data-fr],[data-frx],#buyAll,#clearB,#basketBtn,#openBasket2,.cookr,[data-mem]:not(.mem *),[data-like],[data-open],[data-close],[data-c],[data-log],[data-srv],[data-del],[data-rm],[data-p],[data-rme],[data-em],#addI,#rmMem,a[data-r],.card,.reel'); if(!t) return;
  if(t.dataset.like){ e.stopPropagation(); toggleLike(t.dataset.like); const open=$('#sheet .dhead'); if(open){ setTimeout(()=>{ const b=document.querySelector('#sheet [data-like]'); if(b){ b.classList.toggle('on',myLikes().includes(t.dataset.like)); b.innerHTML=ICON_HEART+likeCount(t.dataset.like); } },0); } return; }
  if(t.dataset.addall){ e.stopPropagation(); const r=recipeById(t.dataset.addall); if(!r) return; const f=+t.dataset.f||1; const n=addToBasket(r.items.map(i=>({id:i.id,g:Math.round(i.g*f)}))); toast(n+' ingredients added to your basket.'); if(t.closest('#sheet')) openRecipe(r.id, Math.round(r.servings*f)); return; }
  if(t.dataset.addi){ const id=t.dataset.addi; if(inBasket(id)){ tracker.basket=B().filter(b=>b.id!==id); t.classList.remove('in'); saveTracker(); renderBasketCount(); } else { addToBasket([{id,g:+t.dataset.g}]); t.classList.add('in'); } return; }
  if(t.dataset.addmiss){ e.stopPropagation(); const r=recipeById(t.dataset.addmiss); if(!r) return; addToBasket(coverage(r).miss); toast('Missing ingredients added to your basket.'); return; }
  if(t.dataset.unb){ e.preventDefault(); tracker.basket=B().filter(b=>b.id!==t.dataset.unb); saveTracker(); renderBasketCount(); openBasket(); return; }
  if(t.id==='buyAll'){ [...B()].forEach(b=>buy(b.id)); saveTracker(); renderBasketCount(); renderFridge(); closeModal(); toast('Everything moved to your fridge.'); return; }
  if(t.id==='clearB'){ tracker.basket=[]; saveTracker(); renderBasketCount(); openBasket(); return; }
  if(t.id==='basketBtn'||t.id==='openBasket2'){ openBasket(); return; }
  if(t.dataset.fr){ const f=FR()[t.dataset.fr]; f.g=Math.max(0,f.g+ +t.dataset.d); if(!f.g) delete FR()[t.dataset.fr]; saveTracker(); renderFridge(); return; }
  if(t.dataset.frx){ delete FR()[t.dataset.frx]; saveTracker(); renderFridge(); return; }
  if(t.classList.contains('cookr')){ openRecipe(t.dataset.r); return; }
  if(t.dataset.prof){ e.stopPropagation(); openProfile(t.dataset.prof); return; }
  if('back' in t.dataset){ location.hash=ui.back&&ui.back!=='profile'?ui.back:'reels'; return; }
  if('seecomm' in t.dataset){ ui.fseg='community'; location.hash='reels'; return; }
  if(t.dataset.follow){ const id=t.dataset.follow, f=FOL(); const i=f.indexOf(id); i>=0?f.splice(i,1):f.push(id); saveTracker(); renderProfile(); return; }
  if(t.dataset.seg){ setSeg(t.dataset.seg); return; }
  if(t.dataset.plike){ const l=PL_(), i=l.indexOf(t.dataset.plike); i>=0?l.splice(i,1):l.push(t.dataset.plike); saveTracker(); const x=allPosts().find(y=>y.id===t.dataset.plike); t.classList.toggle('on',i<0); t.innerHTML=ICON_HEART+postLikes(x); return; }
  if(t.dataset.delpost){ tracker.posts=(tracker.posts||[]).filter(x=>x.id!==t.dataset.delpost); saveTracker(); renderFeed(); toast('Post deleted.'); return; }
  if(t.dataset.mpost){ const x=allPosts().find(y=>y.id===t.dataset.mpost); if(x) openModal(`<div style="padding:44px 0 0">${postCard(x)}</div>`); return; }
  if(t.dataset.ate){ t.setAttribute('aria-pressed', t.getAttribute('aria-pressed')!=='true'); return; }
  if(t.id==='cMeal'){ openShare(); return; }
  if(t.id==='cRecipe'){ openPost(); return; }
  if(t.dataset.thm){ SET().theme=t.dataset.thm; applyTheme(); saveTracker(); document.querySelectorAll('[data-thm]').forEach(b=>b.setAttribute('aria-pressed',b===t)); return; }
  if(t.id==='setProf'){ openProfileEdit(); return; }
  if(t.id==='setFam'){ closeModal(); ui.mem='all'; location.hash='family'; renderFamily(); return; }
  if(t.id==='expData'){ const blob=new Blob([JSON.stringify(tracker)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='nouravie-backup-'+dayKey(new Date())+'.json'; document.body.appendChild(a); a.click(); a.remove(); return; }
  if(t.id==='resetAll'){ if(t.textContent==='Confirm'){ try{ localStorage.removeItem('nv-local'); }catch(err){} local={}; invalidate(); tracker=defaultTracker(); tracker.basket=[]; tracker.fridge={}; applyTheme(); saveTracker(); closeModal(); renderAll(); renderBasketCount(); toast('Everything was reset.'); } else openSettings(true); return; }
  if(t.dataset.ptab){ ui.ptab=t.dataset.ptab; renderProfile(); return; }
  if(t.id==='editProf'){ openProfileEdit(); return; }
  if(t.id==='shareProf'){ const url=location.href.split('#')[0]; const P=PR(); try{ (navigator.share? navigator.share({title:(P.name||'My')+' on Nouravie',url}) : navigator.clipboard.writeText(url).then(()=>toast('Link copied.'))).catch(()=>{}); }catch(e){} return; }
  if(t.dataset.per){ ui.period=t.dataset.per; renderFamily(); return; }
  if(t.dataset.pick){ const sel=$('#lf [name=rid]'); sel.value=t.dataset.pick; document.querySelectorAll('.pick').forEach(x=>x.setAttribute('aria-pressed',x===t)); return; }
  if(t.dataset.mem){ ui.mem=t.dataset.mem; renderFamily(); window.scrollTo({top:0,behavior:'smooth'}); return; }
  if(t.dataset.open){ openRecipe(t.dataset.open); return; }
  if('close' in t.dataset){ closeModal(); return; }
  if(t.dataset.c){ ui.cat=t.dataset.c; renderCats(); renderGrid(); return; }
  if(t.dataset.log){ openLog(t.dataset.log); return; }
  if(t.dataset.srv){ openRecipe(t.dataset.srv,+t.dataset.n); return; }
  if(t.dataset.del){ if(t.dataset.armed){ deleteRecipe(t.dataset.del); } else { t.dataset.armed='1'; const was=t.textContent; t.textContent='Tap again to delete'; t.classList.add('arm');
      setTimeout(()=>{ if(t.isConnected&&t.dataset.armed){ delete t.dataset.armed; t.textContent=was; t.classList.remove('arm'); } },4000); } return; }
  if(t.dataset.rm){ draft.items.splice(+t.dataset.rm,1); if(!draft.items.length) draft.items.push({id:'',g:''}); drawRows(); return; }
  if(t.id==='addI'){ draft.items.push({id:'',g:''}); drawRows(); return; }
  if(t.dataset.p){ const s=$('#p-'+t.dataset.p); s.textContent=Math.max(0,Math.min(4,+s.textContent+ +t.dataset.d)); return; }
  if(t.dataset.rme){ const k=dayKey(ui.day); tracker.log[k]=(tracker.log[k]||[]).filter(x=>x.id!==t.dataset.rme); saveTracker(); renderFamily(); return; }
  if(t.dataset.em){ openMember(t.dataset.em); return; }
  if(t.id==='rmMem'){ const id=$('#mf').dataset.id; tracker.members=tracker.members.filter(m=>m.id!==id); saveTracker(); closeModal(); renderFamily(); return; }
  if(t.matches('a[data-r]')){ openRecipe(t.dataset.r); return; }
  if(t.classList.contains('card')||t.classList.contains('reel')) openRecipe(t.dataset.r);
});
document.addEventListener('change',e=>{ if(e.target.dataset.set){ SET()[e.target.dataset.set]=e.target.checked; saveTracker(); renderAll(); return; } if(e.target.dataset.buy){ const row=e.target.closest('.chk'); const n=ING[e.target.dataset.buy].name; buy(e.target.dataset.buy); saveTracker(); renderBasketCount(); renderFridge(); row.style.opacity=.35; setTimeout(()=>{ row.remove(); if(!B().length) openBasket(); },350); toast(n+' moved to your fridge.'); } });
document.addEventListener('input',e=>{
  if(e.target.dataset.ii!==undefined){ draft.items[+e.target.dataset.ii].id=e.target.value; drawLive(); }
  if(e.target.dataset.ig!==undefined){ draft.items[+e.target.dataset.ig].g=e.target.value; drawLive(); }
  if(e.target.name==='servings'&&draft) drawLive();
});
document.addEventListener('submit',e=>{
  e.preventDefault(); const f=e.target;
  if(f.id==='pf') submitPost(f);
  if(f.id==='sf'){ if(!f.elements.text.value.trim()&&!(f.elements.photo.files||[]).length){ toast('Add a caption or a photo.'); return; } (async()=>{ const fd=new FormData(f); const post={id:'p'+Date.now().toString(36), rid:fd.get('rid')||null, text:fd.get('text').trim(), photo:'', ate:[...f.querySelectorAll('[data-ate][aria-pressed=true]')].map(b=>b.dataset.ate), t:Date.now()};
    const ph=fd.get('photo'); if(ph&&ph.size){ try{ post.photo=await shrinkTo(ph,720); }catch(err){} }
    tracker.posts=[post,...(tracker.posts||[])].slice(0,60); saveTracker(); closeModal(); ui.fseg='meals'; if(location.hash!=='#reels') location.hash='reels'; else setSeg('meals'); window.scrollTo(0,0); toast('Shared with your community.'); })(); }
  if(f.id==='prf'){ (async()=>{ const fd=new FormData(f), P=PR(); P.name=fd.get('name').trim(); P.bio=fd.get('bio').trim(); if(fd.get('rmphoto')) P.photo='';
    const ph=fd.get('photo'); if(ph&&ph.size){ try{ P.photo=await shrink(ph); }catch(e){ toast('Could not read that photo.'); } }
    saveTracker(); closeModal(); renderProfile(); })(); }
  if(f.id==='lf'){ const fd=new FormData(f); const r=recipeById(fd.get('rid')); if(!r){ toast('Pick a recipe first.'); return; } const eaters={};
    tracker.members.forEach(m=>{ const p=+$('#p-'+m.id).textContent; if(p>0) eaters[m.id]=p; });
    if(!Object.keys(eaters).length){ toast('Give at least one person a portion.'); return; }
    if(fd.get('usefr')) for(const i of r.items){ const f=FR()[i.id]; if(f){ f.g=Math.max(0,f.g-i.g); if(!f.g) delete FR()[i.id]; } }
    const k=dayKey(ui.day); tracker.log[k]=[...(tracker.log[k]||[]), logEntry(r,eaters,fd.get('meal'))]; renderFridge(); saveTracker(); closeModal(); if(fd.get('share')){ openShare({rid:r.id, ate:Object.keys(eaters)}); } else { location.hash='family'; renderFamily(); toast('Meal logged.'); } }
  if(f.id==='mf'){ { const fe=f.elements, bad=[]; if(!fe.name.value.trim()) bad.push('a name'); const ag=+fe.age.value; if(!(ag>=0&&ag<=120)||fe.age.value==='') bad.push('an age'); if(!fe.sex.value) bad.push('sex');
      if(bad.length){ toast('Please add '+bad.join(', ')+'.'); (fe.name.value.trim()?(fe.age.value===''?fe.age:fe.sex):fe.name).focus(); return; }
      ['height','weight','kcal'].forEach(k=>{ const el=fe[k]; if(el.value!==''&&!(+el.value>0)) el.value=''; }); }
    const fd=new FormData(f); const id=f.dataset.id; const age=+fd.get('age'), sex=fd.get('sex'), preg=!!fd.get('pregnant')&&sex==='f'&&age>=15;
    const opt={height:+fd.get('height')||null, weight:+fd.get('weight')||null, activity:fd.get('activity')||null};
    const est=estKcal({age,sex,...opt,pregnant:preg}); const prev=tracker.members.find(x=>x.id===id);
    const manual=f.dataset.manual==='1'||(prev?.manual&&+fd.get('kcal')===prev.kcal);
    const m={id:id||'m'+Date.now().toString(36), name:fd.get('name').trim()||'Member', age, sex, gen:fd.get('gen')||'parent', ...opt, pregnant:preg, manual, type:stageOf(age,preg), kcal:Math.max(600,Math.min(5000,(manual?+fd.get('kcal'):est)||+fd.get('kcal')||2000))};
    tracker.members = id ? tracker.members.map(x=>x.id===id?m:x) : [...tracker.members, m]; saveTracker(); closeModal(); renderFamily(); }
});

// ---------- start ----------
if(!tracker) tracker=defaultTracker();
if(!tracker.basket) tracker.basket=[]; if(!tracker.fridge) tracker.fridge={};
applyTheme(); renderAll(); renderBasketCount(); route();
{ let lastY=window.scrollY, tick=false; window.addEventListener('scroll',()=>{ if(tick) return; tick=true; requestAnimationFrame(()=>{ const y=window.scrollY, top=$('.top'); if(!$('#ov').classList.contains('on')){ if(y>lastY+6&&y>90) top.classList.add('hide'); else if(y<lastY-6||y<60) top.classList.remove('hide'); } lastY=y; tick=false; }); },{passive:true}); }
{ const sh=$('#sheet'); let y0=null, dy=0;
  sh.addEventListener('touchstart',e=>{ y0 = (sh.scrollTop<=0 && $('#ov').scrollTop<=0) ? e.touches[0].clientY : null; dy=0; },{passive:true});
  sh.addEventListener('touchmove',e=>{ if(y0==null) return; dy=e.touches[0].clientY-y0; if(dy>0){ sh.classList.add('drag'); sh.style.transform=`translateY(${dy}px)`; } },{passive:true});
  sh.addEventListener('touchend',()=>{ sh.classList.remove('drag'); if(y0!=null&&dy>110) closeModal(); else sh.style.transform=''; y0=null; },{passive:true}); }

(async()=>{
  if(!window.claude?.use) return;
  [db, users, assets] = await Promise.all([claude.use('db'), claude.use('user'), claude.use('assets')]);
  if(users){ uid = await users.id(); const c = await users.can('data.write'); canWrite = c===null ? null : c; }
  if(!db) return;
  const timer=setTimeout(()=>toast('Shared recipes can’t be reached yet.'),10000);
  db.collection('recipes').onSnapshot(s=>{ clearTimeout(timer); community={}; s.docs.forEach(d=>{ const v=d.data(); if(Array.isArray(v?.list)) community[d.id]=v.list.slice(0,200); }); invalidate('recipes'); renderAll(); }, ()=>clearTimeout(timer));
  db.collection('likes').onSnapshot(s=>{ likesByUser={}; s.docs.forEach(d=>{ const v=d.data(); if(Array.isArray(v?.ids)) likesByUser[d.id]=v.ids.map(String); }); invalidate('likes'); renderAll(); }, ()=>{});
  if(uid){ try{ const d=await db.doc('data/users/'+uid+'/tracker').get(); if(d.exists){ const v=d.data(); if(Array.isArray(v.members)) { tracker={members:v.members, log:v.log||{}, basket:v.basket||[], fridge:v.fridge||{}, profile:v.profile||{}, posts:v.posts||[], postLikes:v.postLikes||[], following:v.following||[], settings:v.settings||undefined}; renderBasketCount(); renderFridge(); renderFamily(); } } else saveTracker(); }catch(e){} }
})();
