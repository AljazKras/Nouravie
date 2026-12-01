// ---------- profile ----------
const PR = () => tracker.profile || (tracker.profile={name:'',bio:'',photo:''});
function myRecipes(){ return allRecipes().filter(r=>r.author!=='nouravie' && (r.author===uid||r.author==='me'||r.localOnly)); }
function cookedCounts(){ const c={}; for(const v of Object.values(tracker.log)) for(const e of v) c[e.rid]=(c[e.rid]||0)+1; return c; }
function postsOf(pid){ return allPosts().filter(x=>x.by===pid); }
function renderProfile(){
  const pid=ui.pid||'me', me=pid==='me', P=person(pid), cc=cookedCounts();
  const recs=allRecipes().filter(r=>akey(r.author)===pid), liked=allRecipes().filter(r=>myLikes().includes(r.id));
  const cooked=allRecipes().filter(r=>cc[r.id]).sort((a,b)=>cc[b.id]-cc[a.id]), posts=postsOf(pid);
  const recv=recs.reduce((a,r)=>a+likeCount(r.id),0)+posts.reduce((a,x)=>a+postLikes(x),0);
  const tabs = me ? [['posts','Recipes'],['meals','Meals'],['liked','Liked'],['cooked','Cooked']] : [['posts','Recipes'],['meals','Meals'],...(P.members.length?[['family','Family']]:[])];
  if(!tabs.some(t=>t[0]===ui.ptab)) ui.ptab='posts';
  const tile = r => { const v=mediaUrl(r.video), im=mediaUrl(r.image); return `<div data-open="${esc(r.id)}">${v?`<video src="${v}" muted playsinline preload="metadata"></video>`:im?`<img src="${im}" alt="">`:plate(r)}<i>${ui.ptab==='cooked'?'×'+cc[r.id]:ICON_HEART+likeCount(r.id)}</i></div>`; };
  const mtile = x => { const r=x.rid&&allRecipes().find(y=>y.id===x.rid); const ph=typeof x.photo==='string'&&x.photo.startsWith('data:image/')?x.photo:''; return `<div data-mpost="${esc(x.id)}">${ph?`<img src="${ph}" alt="">`:r?plate(r):`<span style="color:#faf1e4;font-size:12px;padding:10px;text-align:center">${esc(x.text.slice(0,60))}</span>`}<i>${ICON_HEART}${postLikes(x)}</i></div>`; };
  let body;
  if(ui.ptab==='family') body=`<div class="meals" style="margin:14px 0">${treeHTML(P.members,{})}<p class="by" style="text-align:center;margin:0">${P.members.map(m=>esc(m.name)).join(' · ')}</p></div>`;
  else { const list = ui.ptab==='posts'?recs.map(tile) : ui.ptab==='meals'?posts.map(mtile) : ui.ptab==='liked'?liked.map(tile) : cooked.map(tile);
    const empty={posts:me?'Recipes you post show up here.':'No recipes yet.',meals:me?'Meals you share show up here.':'No meals shared yet.',liked:'Recipes you like show up here.',cooked:'Recipes you log in Family show up here.'}[ui.ptab];
    body=`<div class="pgrid">${list.length?list.join(''):`<div class="pempty">${empty}</div>`}</div>`; }
  const fol=FOL().includes(pid);
  $('#prof').innerHTML = `${me?'':`<button class="back" data-back>‹ Back</button>`}
   <div class="ph"><div class="pav" style="background:${P.color}">${P.photo?`<img src="${P.photo}" alt="">`:esc((P.name||'?')[0].toUpperCase())}</div>
    <div class="pst"><div><b>${recs.length+posts.length}</b><span>Posts</span></div><div><b>${recv}</b><span>Likes</span></div><div><b>${P.followers}</b><span>Followers</span></div><div><b>${P.following}</b><span>Following</span></div></div></div>
   <div class="pbio"><b>${esc(P.name)}</b>${P.official?' <span class="mini" style="background:#1f7a56">Official</span>':''}<br>${P.bio?esc(P.bio)+'<br>':''}<span class="by">${P.members.length?'Family of '+P.members.length:'Recipe team'}${me?(n=>` · ${n} meal${n===1?'':'s'} logged`)(Object.values(tracker.log).reduce((a,v)=>a+v.length,0)):''}</span></div>
   <div class="pbtns">${me?`<button class="btn o" id="editProf">Edit profile</button><button class="btn o" id="shareProf">Share profile</button>`
     :`<button class="btn followb ${fol?'on':''}" data-follow="${esc(pid)}">${fol?'Following':'Follow'}</button><button class="btn o" data-seecomm>Community</button>`}</div>
   <div class="ptabs" style="grid-template-columns:repeat(${tabs.length},1fr)">${tabs.map(([k,l])=>`<button data-ptab="${k}" aria-pressed="${ui.ptab===k}">${l}</button>`).join('')}</div>
   ${body}
   ${me?'<p class="note">Followers need a shared account server; in this version other families are a demo community.</p>':DEMO[pid]?'<p class="note">Demo family for showing how the community works.</p>':''}`;
}
function openProfile(pid){ ui.pid=pid; ui.ptab='posts'; closeModal(); if(location.hash!=='#profile'){ ui.back=location.hash.slice(1)||'family'; location.hash='profile'; } else { renderProfile(); } window.scrollTo(0,0); }
function openProfileEdit(){
  const P=PR();
  openModal(`<form class="form" novalidate id="prf"><h2>Edit profile</h2>
   <label>Name<input name="name" maxlength="40" value="${esc(P.name)}" placeholder="Your name"></label>
   <label>Bio<textarea name="bio" rows="3" maxlength="150" placeholder="Cooking for a family of four in Ljubljana">${esc(P.bio)}</textarea></label>
   <label>Profile photo<input name="photo" type="file" accept="image/*"></label>
   ${P.photo?'<label class="chkrow"><input type="checkbox" name="rmphoto"> Remove current photo</label>':''}
   <div class="acts"><button class="btn" type="submit">Save</button><button class="btn o" type="button" data-close>Cancel</button></div></form>`);
}
function shrinkTo(file,W){ return new Promise((res,rej)=>{ const img=new Image(); img.onload=()=>{ const k=Math.min(1,W/img.width), c=document.createElement('canvas'); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k); c.getContext('2d').drawImage(img,0,0,c.width,c.height); res(c.toDataURL('image/jpeg',.78)); URL.revokeObjectURL(img.src); }; img.onerror=rej; img.src=URL.createObjectURL(file); }); }
function shrink(file){ return new Promise((res,rej)=>{ const img=new Image(); img.onload=()=>{ const S=200, c=document.createElement('canvas'); c.width=c.height=S; const k=Math.max(S/img.width,S/img.height), w=img.width*k, h=img.height*k; c.getContext('2d').drawImage(img,(S-w)/2,(S-h)/2,w,h); res(c.toDataURL('image/jpeg',.82)); URL.revokeObjectURL(img.src); }; img.onerror=rej; img.src=URL.createObjectURL(file); }); }
