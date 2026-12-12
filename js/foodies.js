// ---------- reels ----------
let reelTimer=null;
function renderReels(){
  const l=[...allRecipes()].sort((a,b)=>(!!mediaUrl(b.video))-(!!mediaUrl(a.video)) || likeCount(b.id)-likeCount(a.id) || sc(b).R-sc(a).R), mine=myLikes();
  $('#reels').innerHTML = l.map(r=>{ const v=mediaUrl(r.video); return `<div class="reel" data-r="${esc(r.id)}" style="background:${v?'#000':'radial-gradient(circle at 50% 38%,#2a8a62,#004a2c 70%)'}">
   ${v?`<video src="${v}" muted loop playsinline preload="metadata"></video>`:plate(r).replace('class="pl"','class="pl plate"')}<div class="shade"></div>${badge(r)}
   <div class="cap"><h3>${esc(r.title)}</h3><div class="by" style="color:#e8efe9">${byline(r)} · ${r.mins} min · ${Math.round(sc(r).totals.kcal/r.servings)} kcal</div><div class="step" data-steps="${esc(JSON.stringify(r.steps))}">${esc(r.steps[0]?'1. '+r.steps[0]:r.desc)}</div></div>
   <div class="side"><button class="like ${mine.includes(r.id)?'on':''}" data-like="${esc(r.id)}" aria-label="Like">${ICON_HEART}<span>${likeCount(r.id)}</span></button>
   <button class="open" data-open="${esc(r.id)}" aria-label="Open recipe"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13"/></svg></button></div></div>`; }).join('');
  watchReels(); resolveNames();
}
let reelObs=null;
function watchReels(){
  reelObs?.disconnect();
  reelObs=new IntersectionObserver(es=>es.forEach(e=>{ const vid=e.target.querySelector('video'); if(vid){ e.isIntersecting? vid.play().catch(()=>{}) : vid.pause(); } if(e.isIntersecting) cycleSteps(e.target); }),{root:$('#reels'),threshold:.6});
  document.querySelectorAll('.reel').forEach(x=>reelObs.observe(x));
}
function cycleSteps(reel){
  clearInterval(reelTimer); const el=reel.querySelector('.step'); let steps=[]; try{ steps=JSON.parse(el.dataset.steps); }catch(e){}
  if(steps.length<2) return; let i=0;
  reelTimer=setInterval(()=>{ i=(i+1)%steps.length; el.style.opacity=0; setTimeout(()=>{ el.textContent=(i+1)+'. '+steps[i]; el.style.opacity=1; },350); },3200);
}
function reelStep(d){ const box=$('#reels'); box.scrollBy({top:d*box.clientHeight,behavior:'smooth'}); }
