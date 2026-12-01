// Shared helpers, app state and storage

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const {ING, TYPES, MICROS, STARTERS, totals, recipeScore, grade} = NV;
const GC = {A:'#1f7a56',B:'#5e9e45',C:'#c99a22',D:'#d9772f',E:'#c4483a'};
const CATS = ['All','Breakfast','Lunch','Dinner','Snack','Community','Liked'];
const ICON_BASK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 9h18l-2 11H5zM8 9l4-6 4 6"/></svg>';
const ICON_HEART = '<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.3-9.4C1.5 8.3 3.6 5 7 5c2 0 3.3 1 5 3 1.7-2 3-3 5-3 3.4 0 5.5 3.3 4.3 6.6C19.5 16.4 12 21 12 21z"/></svg>';

// ---------- state ----------
let db = null, users = null, assets = null, uid = null, canWrite = false;
let community = {};        // author uid -> [recipe]
let likesByUser = {};      // uid -> [recipe ids]
let local = load();        // device fallback
let tracker = local.tracker || null;
const ui = {cat:'All', q:'', sort:'score', day:new Date(), mem:'family', period:'week', ptab:'posts', pid:'me', fseg:'reels', sc:{}, view:null};
const names = {};

function load(){ try { return JSON.parse(localStorage.getItem('nv-local')) || {}; } catch(e){ return {}; } }
function saveLocal(){ try { localStorage.setItem('nv-local', JSON.stringify(local)); } catch(e){} }
function toast(m){ const t=$('#toast'); t.textContent=m; t.classList.add('on'); clearTimeout(toast.h); toast.h=setTimeout(()=>t.classList.remove('on'),3200); }

function norm(r, author){
  return { id:String(r.id), title:String(r.title||'Untitled').slice(0,80), cat:CATS.includes(r.cat)?r.cat:'Dinner', mins:+r.mins||0,
    servings:Math.max(1,+r.servings||1), desc:String(r.desc||'').slice(0,300),
    items:(r.items||[]).map(x=>Array.isArray(x)?{id:x[0],g:+x[1]}:{id:String(x.id),g:+x.g}).filter(x=>ING[x.id]&&x.g>0),
    steps:(r.steps||[]).map(String).slice(0,20), author, video:r.video||null, image:r.image||null, created:+r.created||0, localOnly:!!r.localOnly };
}
const starters = STARTERS.map(s => norm(s, STARTER_BY[s.id]||'nouravie'));
function allRecipes(){
  const list = [...starters];
  for (const [a, rs] of Object.entries(community)) for (const r of rs) list.push(norm(r, a));
  for (const r of (local.recipes||[])) if (!list.some(x=>x.id===r.id)) list.push(norm(r, uid||'me'));
  return list;
}
const scoreCache = new Map();
function sc(r){ const k=r.id+JSON.stringify(r.items); if(!scoreCache.has(k)) scoreCache.set(k, recipeScore(r.items)||{R:0,Q:0,B:0,V:0,P:0,split:{prot:0,carb:0,fat:0},totals:totals([])}); return scoreCache.get(k); }
function likeCount(id){ let n=BASE_LIKES[id]||0; for (const ids of Object.values(likesByUser)) if (ids.includes(id)) n++; if(!db && (local.likes||[]).includes(id)) n++; return n; }
function myLikes(){ return db && uid ? (likesByUser[uid]||[]) : (local.likes||[]); }
function mediaUrl(m){ if(!m) return null; if(typeof m==='object' && m.id) return '/_blob/'+encodeURIComponent(m.id); if(typeof m==='string' && (m.startsWith('blob:')||m.startsWith('data:image/'))) return m; return null; }
