// ---------- basket & fridge ----------
const B = () => tracker.basket || (tracker.basket=[]);
const FR = () => tracker.fridge || (tracker.fridge={});
const inBasket = id => B().some(b=>b.id===id);
function addToBasket(list){ let n=0; for(const {id,g} of list){ if(!ING[id]||id==='salt'||!(g>0)) continue; const e=B().find(b=>b.id===id); e? e.g+=g : B().push({id,g}); n++; } saveTracker(); renderBasketCount(); return n; }
function renderBasketCount(){ const c=$('#bCount'); if(c){ c.textContent=B().length; c.dataset.n=B().length; } }
const fmtG = g => g>=1000 ? (g/1000).toFixed(g>=10000?0:1).replace('.0','')+' kg' : Math.round(g)+' g';
function openBasket(){
  const items=[...B()].sort((a,b)=>ING[a.id].group.localeCompare(ING[b.id].group)||ING[a.id].name.localeCompare(ING[b.id].name));
  openModal(`<div class="form"><h2>Shopping cart</h2><p class="by" style="margin:-8px 0 0">Tick what you bought; it moves to your fridge.</p>
   <div id="bList">${items.length? items.map(b=>{ const n=ING[b.id]; return `<label class="chk"><input type="checkbox" data-buy="${b.id}"><span><span class="dot" style="background:${n.color}"></span>${esc(n.name)}</span><span class="g">${fmtG(b.g)}</span><button type="button" data-unb="${b.id}" aria-label="Remove">×</button></label>`; }).join('')
     : '<p class="by">Your cart is empty. Add ingredients from a recipe, or the missing ones from your meal plan.</p>'}</div>
   ${typeof storeBlock==='function'?storeBlock(items):''}
   <div class="acts">${items.length?'<button class="btn g" type="button" id="buyAll">Bought everything</button><button class="btn o" type="button" id="clearB">Clear cart</button>':''}<button class="btn o" type="button" data-close>Close</button></div></div>`);
}
function buy(id){ const i=B().findIndex(b=>b.id===id); if(i<0) return; const it=B()[i]; B().splice(i,1); const f=FR()[id]||{g:0,added:Date.now()}; f.g+=it.g; f.added=Date.now(); FR()[id]=f; }
function coverage(r){ let need=0, have=0, miss=[]; for(const i of r.items){ if(i.id==='salt') continue; need+=i.g; const h=Math.min(i.g, FR()[i.id]?.g||0); have+=h; if(h<i.g) miss.push({id:i.id,g:i.g-h}); } return {p:need?have/need:0, miss}; }
function renderFridge(){
  const ids=Object.keys(FR()).filter(id=>ING[id]&&FR()[id].g>0); const groups={};
  ids.forEach(id=>(groups[ING[id].group]=groups[ING[id].group]||[]).push(id));
  const order=Object.keys(GROUPS);
  $('#fridgeList').innerHTML = ids.length ? Object.entries(groups).sort((x,y)=>order.indexOf(x[0])-order.indexOf(y[0])).map(([g,l])=>`<div class="grp">${esc(GROUPS[g]||g)}</div>`+l.sort((a,b)=>ING[a].name.localeCompare(ING[b].name)).map(id=>{ const n=ING[id], f=FR()[id]; const days=Math.floor((Date.now()-f.added)/864e5);
      const age=days>=8?' old':days>=4?' ageing':'';
      return `<div class="fr${age}"><span><span class="dot" style="background:${n.color}"></span>${esc(n.name)}<small>${days<1?'Added today':days===1?'Added yesterday':'Added '+days+' days ago'}${days>=8?' · use it up':''}</small></span><button data-fr="${id}" data-d="-50" aria-label="Less">−</button><span class="g">${fmtG(f.g)}</span><button data-fr="${id}" data-d="50" aria-label="More">+</button><button data-frx="${id}" aria-label="Remove">×</button></div>`; }).join('')).join('')
    : '<p class="by">Your fridge is empty. Add ingredients to the cart from a recipe or the meal plan, then tick them off when you buy them.</p>';
  // nudge whatever has been sitting longest to the front of the list
  const stale=ids.filter(id=>Date.now()-FR()[id].added>=7*864e5);
  const st=$('#fridgeNote');
  if(st) st.textContent = stale.length ? `Use up first: ${stale.slice(0,4).map(id=>ING[id].name.split(',')[0]).join(', ')}${stale.length>4?` and ${stale.length-4} more`:''}.` : '';
  const bonus=r=>r.items.some(i=>stale.includes(i.id))?0.08:0;
  const rs=allRecipes().map(r=>({r,c:coverage(r)})).filter(x=>x.c.p>0)
    .sort((a,b)=>(b.c.p+bonus(b.r))-(a.c.p+bonus(a.r))||sc(b.r).R-sc(a.r).R).slice(0,8);
  $('#cookBox').style.display = ids.length?'':'none';
  $('#cook').innerHTML = rs.length ? rs.map(({r,c})=>{ const tot=r.items.filter(i=>i.id!=='salt').length, ok=tot-c.miss.length;
     return `<div class="cookr" data-r="${esc(r.id)}">${plate(r)}<div><b>${esc(r.title)}</b><div class="cov"><span style="width:${Math.round(c.p*100)}%"></span></div><small class="by">You have ${ok} of ${tot} ingredients${c.miss.length?` · <a data-addmiss="${esc(r.id)}" style="color:var(--hi);font-weight:600;text-decoration:underline">add ${c.miss.length} missing to cart</a>`:' · ready to cook'}</small></div></div>`; }).join('')
    : '<p class="by">None of the recipes use what is in your fridge yet.</p>';
}
