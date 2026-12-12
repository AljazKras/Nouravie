// Shared helpers, app state and storage

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {ING, TYPES, MICROS, STARTERS, GROUPS, totals, recipeScore, grade} = NV;
const GC = {A:'#1f7a56',B:'#5e9e45',C:'#c99a22',D:'#d9772f',E:'#c4483a'};
const MEAL_CATS = ['Breakfast','Lunch','Dinner','Snack'];                 // what a recipe can be
const CATS = ['All',...MEAL_CATS,'Veggie','Quick','Community','Liked'];   // what you can filter by
const ICON_BASK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 9h18l-2 11H5zM8 9l4-6 4 6"/></svg>';
const ICON_HEART = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.3-9.4C1.5 8.3 3.6 5 7 5c2 0 3.3 1 5 3 1.7-2 3-3 5-3 3.4 0 5.5 3.3 4.3 6.6C19.5 16.4 12 21 12 21z"/></svg>';

// ---------- state ----------
let db = null, users = null, assets = null, uid = null, canWrite = false;
let community = {};        // author uid -> [recipe]
let likesByUser = {};      // uid -> [recipe ids]
let local = load();        // device fallback
let tracker = local.tracker || null;
const ui = {cat:'All', q:'', sort:'score', day:new Date(), mem:'family', period:'week', ptab:'posts', pid:'me', fseg:'reels', sc:{}, view:null};

function load(){ try { return JSON.parse(localStorage.getItem('nv-local')) || {}; } catch(e){ return {}; } }
function saveLocal(){ try { localStorage.setItem('nv-local', JSON.stringify(local)); } catch(e){} }
function toast(m){ const t=$('#toast'); t.textContent=m; t.classList.add('on'); clearTimeout(toast.h); toast.h=setTimeout(()=>t.classList.remove('on'),3200); }

function norm(r, author){
  return { id:String(r.id), title:String(r.title||'Untitled').slice(0,80), cat:MEAL_CATS.includes(r.cat)?r.cat:'Dinner', mins:+r.mins||0,
    servings:Math.max(1,+r.servings||1), desc:String(r.desc||'').slice(0,300),
    items:(r.items||[]).map(x=>Array.isArray(x)?{id:x[0],g:+x[1]}:{id:String(x.id),g:+x.g}).filter(x=>ING[x.id]&&x.g>0),
    steps:(r.steps||[]).map(String).slice(0,20), author, video:r.video||null, image:r.image||null, created:+r.created||0, localOnly:!!r.localOnly };
}
const starters = STARTERS.map(s => norm(s, STARTER_BY[s.id]||'nouravie'));

/* The recipe list, the id index, the like tally and the "best source of X"
   lookups are all rebuilt from scratch, so they are memoised together and
   thrown away whenever recipes or likes change. */
let _recipes=null, _byId=null, _likes=null, _best=null;
function invalidate(what){
  if(what!=='likes'){ _recipes=null; _byId=null; _best=null; scoreCache=new WeakMap(); }
  if(what!=='recipes'){ _likes=null; _best=null; }
}
function allRecipes(){
  if(_recipes) return _recipes;
  const list=[...starters], seen=new Set(list.map(r=>r.id));
  for (const [a, rs] of Object.entries(community)) for (const r of rs){ const id=String(r.id); if(seen.has(id)) continue; seen.add(id); list.push(norm(r,a)); }
  for (const r of (local.recipes||[])){ const id=String(r.id); if(seen.has(id)) continue; seen.add(id); list.push(norm(r, uid||'me')); }
  _recipes=list; _byId=new Map(list.map(r=>[r.id,r]));
  return list;
}
function recipeById(id){ allRecipes(); return _byId.get(String(id))||null; }

let scoreCache = new WeakMap();
const EMPTY_SCORE = {R:0,Q:0,B:0,V:0,P:0,sugPct:0,split:{prot:0,carb:0,fat:0},groups:[],totals:totals([])};
function sc(r){ let v=scoreCache.get(r); if(!v){ v=recipeScore(r.items)||EMPTY_SCORE; scoreCache.set(r,v); } return v; }

function likeTally(){
  if(_likes) return _likes;
  const m=new Map();
  for (const ids of Object.values(likesByUser)) for (const id of ids) m.set(id,(m.get(id)||0)+1);
  if(!db) for (const id of (local.likes||[])) m.set(id,(m.get(id)||0)+1);
  _likes=m; return m;
}
function likeCount(id){ return (BASE_LIKES[id]||0)+(likeTally().get(id)||0); }
function myLikes(){ return db && uid ? (likesByUser[uid]||[]) : (local.likes||[]); }

// the recipe that carries the most of nutrient k per calorie, weighted by its score
function bestFor(k){
  if(!_best) _best=new Map();
  if(_best.has(k)) return _best.get(k);
  let best=null, bv=0;
  for (const r of allRecipes()){ const s=sc(r); const v=s.totals[k]/Math.max(1,s.totals.kcal)*(s.R/100); if(v>bv){ bv=v; best=r; } }
  _best.set(k,best); return best;
}

function mediaUrl(m){ if(!m) return null; if(typeof m==='object' && m.id) return '/_blob/'+encodeURIComponent(m.id); if(typeof m==='string' && (m.startsWith('blob:')||m.startsWith('data:image/'))) return m; return null; }
