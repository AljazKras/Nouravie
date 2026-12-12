// ---------- shared meals (shown on profiles) ----------
const PL_ = () => tracker.postLikes || (tracker.postLikes=[]);
function allPosts(){ const mine=(tracker.posts||[]).map(x=>({...x,by:'me'})); return [...(SET().demo?DEMO_POSTS:[]),...mine].sort((a,b)=>b.t-a.t); }
const postLikes = x => (x.base||0)+(PL_().includes(x.id)?1:0);
function postCard(x){
  const P=person(x.by), r=x.rid&&recipeById(x.rid), ph=typeof x.photo==='string'&&x.photo.startsWith('data:image/')?x.photo:'';
  const g=r?grade(sc(r).R):''; const mem=Object.fromEntries(tracker.members.map(m=>[m.id,m.name]));
  return `<article class="post"><header><button class="au" data-prof="${esc(x.by)}">${avatar(P)}<b>${esc(x.by==='me'?'You':P.name)}</b></button><small>${ago(x.t)}</small></header>
   ${ph?`<div class="pimg" ${r?`data-open="${esc(r.id)}"`:''}><img src="${ph}" alt=""></div>`: r?`<div class="pimg" data-open="${esc(r.id)}">${plate(r)}</div>`:`<div class="pimg txt" style="background:${P.color}">${esc(x.text)}</div>`}
   <div class="pbody"><div class="acts2"><button class="like ${PL_().includes(x.id)?'on':''}" data-plike="${esc(x.id)}" aria-label="Like">${ICON_HEART}${postLikes(x)}</button>
    ${r?`<button class="rchip" data-open="${esc(r.id)}"><i style="background:${GC[g]}">${g}</i>${esc(r.title)}</button>`:''}${x.by==='me'?`<button class="like" data-delpost="${esc(x.id)}" aria-label="Delete post" style="margin-left:auto;color:var(--mute)">Delete</button>`:''}</div>
    ${ph||r?`<div><b>${esc(x.by==='me'?'You':P.name)}</b> ${esc(x.text)}</div>`:''}
    ${x.ate&&x.ate.length?`<div class="ate">Eaten by ${x.ate.map(id=>esc(mem[id]||'')).filter(Boolean).join(', ')}</div>`:''}</div></article>`;
}
function openShare(pre={}){
  const rs=[...allRecipes()].sort((a,b)=>a.title.localeCompare(b.title)), liked=rs.filter(r=>myLikes().includes(r.id));
  const opt=r=>`<option value="${esc(r.id)}" ${r.id===pre.rid?'selected':''}>${esc(r.title)}</option>`; const ate=pre.ate||[];
  openModal(`<form class="form" novalidate id="sf"><h2>Share what you ate</h2>
   <label>Photo (optional)<input name="photo" type="file" accept="image/*"></label>
   <label>Caption<textarea name="text" rows="3" maxlength="300" placeholder="Lentil bolognese night, everyone had seconds" required></textarea></label>
   <label>Recipe (optional)<select name="rid"><option value="">No recipe</option>${liked.length?`<optgroup label="Liked">${liked.map(opt).join('')}</optgroup><optgroup label="All recipes">${rs.filter(r=>!liked.includes(r)).map(opt).join('')}</optgroup>`:rs.map(opt).join('')}</select></label>
   <div><b style="font-size:14px">Who ate it</b><div class="mchips" style="margin-top:6px">${tracker.members.map(m=>`<button type="button" data-ate="${m.id}" aria-pressed="${ate.includes(m.id)}">${esc(m.name)}</button>`).join('')}</div></div>
   <div class="acts"><button class="btn" type="submit">Share</button><button class="btn o" type="button" data-close>Cancel</button></div></form>`);
}
