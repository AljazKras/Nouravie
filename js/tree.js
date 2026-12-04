// ---------- people, avatars and the family tree ----------
const SET = () => tracker.settings || (tracker.settings={theme:'auto',demo:true,autoFridge:true,labels:true});
const FOL = () => tracker.following || (tracker.following=[]);
const LOGO = () => document.querySelector('.brand img')?.src || '';
const akey = a => (a===uid||a==='me') ? 'me' : a;
const clamp = (v,lo,hi) => Math.max(lo, Math.min(hi, v));

function person(pid){
  if(pid==='me'){ const P=PR(); return {id:'me',name:P.name||'You',bio:P.bio||'',color:'#d4824f',photo:typeof P.photo==='string'&&P.photo.startsWith('data:image/')?P.photo:'',members:tracker.members,followers:0,following:FOL().length}; }
  if(pid==='nouravie') return {id:pid,name:'Nouravie kitchen',bio:'Balanced family recipes from the Nouravie team.',color:'#004a2c',photo:LOGO(),members:[],followers:1240,following:6,official:true};
  const d=DEMO[pid]; if(d) return {id:pid,...d,members:d.members.map(([name,type,gen,age],i)=>({id:pid+i,name,type,gen,age})),followers:d.followers+(FOL().includes(pid)?1:0)};
  return {id:pid,name:'Community cook',bio:'',color:'#2a8a62',photo:'',members:[],followers:0,following:0};
}
function avatar(p){ return `<span class="av" style="background:${p.photo&&p.id==='nouravie'?'#004a2c':p.color}">${p.photo?`<img src="${p.photo}" alt="">`:esc((p.name||'?')[0].toUpperCase())}</span>`; }
function authorChip(r){ const k=akey(r.author), p=person(k); return `<button class="au" data-prof="${esc(k)}">${avatar(p)}<span${k==='me'||DEMO[k]||k==='nouravie'?'':` data-uid="${esc(r.author)}"`}>${esc(k==='me'?'You':p.name)}</span></button>`; }

const GENS=[['ggp','Great-grandparent'],['gp','Grandparent'],['parent','Parent'],['child','Child'],['gc','Grandchild'],['ggc','Great-grandchild']];
const GI=Object.fromEntries(GENS.map(([k],i)=>[k,i]));
const genOf = m => m.gen&&GI[m.gen]!=null ? m.gen : ((m.type==='adult'||m.type==='pregnancy') ? (+m.age>=65?'gp':'parent') : 'child');
const genLabel = m => GENS[GI[genOf(m)]][1];
// plural label for a tier of the tree ("Parent" -> "Parents", "Grandchild" -> "Grandchildren")
const genTier = (g,n) => n<2 ? GENS[g][1] : GENS[g][1].replace(/(child|parent)$/i, s => s + (/child$/i.test(s) ? 'ren' : 's'));

/* Rows, oldest generation first. A generation wider than five is split across
   neighbouring rows so nobody is squeezed off the sides. */
function treeRows(members){
  const all=members.map((m,i)=>({m,i,g:GI[genOf(m)]}));
  const gens=[...new Set(all.map(x=>x.g))].sort((a,b)=>a-b);
  const rows=[];
  for(const g of gens){
    const r=all.filter(x=>x.g===g).sort((a,b)=>(+b.m.age||0)-(+a.m.age||0)||String(a.m.name).localeCompare(String(b.m.name)));
    const chunks=Math.ceil(r.length/5), per=Math.ceil(r.length/chunks);
    for(let j=0;j<r.length;j+=per) rows.push({g, items:r.slice(j,j+per), first:j===0, of:r.length});
  }
  return rows;
}

// one ellipse as a path subpath; several of them in a single path union cleanly
const ellPath = (cx,cy,rx,ry) => `M${(cx-rx).toFixed(1)} ${cy.toFixed(1)}a${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(2*rx).toFixed(1)} 0a${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(-2*rx).toFixed(1)} 0Z`;

let treeSeq=0;
/* members: [{id,name,age,type,gen,kcal}]
   key:  a day key — draws each person's calorie ring and makes avatars tappable
   mini: dots instead of avatars, for the community bubbles */
function treeHTML(members,{key,mini}={}){
  const list=Array.isArray(members)?members.filter(Boolean):[];
  if(!list.length) return `<div class="tree bare"><p class="by">No family members yet.</p></div>`;

  const rows=treeRows(list), R=rows.length;
  const widest=Math.max(...rows.map(r=>r.items.length));
  // avatar diameter, in viewBox units = % of the tree's width
  const S = mini ? clamp(70/Math.max(2,widest),7,16) : clamp(76/Math.max(2,widest),10,17);
  const TIER = S*(mini?1.22:1.58);
  const base = S*(mini?0.85:1.18);         // ground to the lowest row, leaves room for its name chip
  const head = S*(mini?0.62:0.95);         // headroom above the top row
  const H = Math.round(base+TIER*(R-1)+head+(mini?3:6));
  const ground = H-(mini?2:4);
  const yOf = k => ground-base-k*TIER;
  const topY = yOf(R-1)-S*0.08;
  const rand = rng(list.map(m=>m.name).join('|')+'·'+R);
  const id = 'nvt'+(++treeSeq);

  // spread: higher rows reach a little wider, like a real crown
  const xsFor=(n,k)=>{ if(n===1) return [50]; const w=Math.min(mini?74:80, (mini?20:22)*n+k*2.2); return Array.from({length:n},(_,j)=>50-w/2+w*j/(n-1)); };

  const w0=clamp(2+R*0.72, 2.6, 6.4), w1=clamp(w0*0.36, 0.9, 2.1);
  const run=ground-topY;
  let boughs='', leaves='', canopy='', av='', labels='';

  rows.forEach((row,k)=>{
    const y=yOf(k), n=row.items.length, xs=xsFor(n,k);
    const span=n===1?0:xs[n-1]-xs[0];
    // branches fork out of the trunk a little below their row
    const forkY=y+TIER*0.42, tw=(0.9+(R-k)*0.34).toFixed(2);
    row.items.forEach((x,j)=>{
      const px=xs[j], side=px<50?-1:1, dx=Math.abs(px-50);
      const cx1=50+side*Math.max(1,dx*0.18), cy1=forkY-(forkY-y)*0.1;
      const cx2=px-side*dx*0.3, cy2=y+(forkY-y)*0.18;
      if(dx>0.5) boughs+=`<path d="M${(50+side*w1*0.7).toFixed(1)} ${forkY.toFixed(1)}C${cx1.toFixed(1)} ${cy1.toFixed(1)} ${cx2.toFixed(1)} ${cy2.toFixed(1)} ${px.toFixed(1)} ${(y+S*0.08).toFixed(1)}" stroke="#a87a4e" stroke-width="${tw}" fill="none" stroke-linecap="round"/>`;
      // a few leaves along each bough
      const nl=mini?2:3;
      for(let q=0;q<nl;q++){ const t=0.35+rand()*0.5;
        const lx=50+(px-50)*t+(rand()-0.5)*S*0.3, ly=forkY+(y-forkY)*t+(rand()-0.5)*S*0.22;
        leaves+=`<path d="M0 0c3-3 8-3 10 0-2 3-7 3-10 0z" transform="translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(${(rand()*360)|0}) scale(${(S/48).toFixed(3)})" fill="${q%3===2?'#d4824f':'#8fcfa8'}"/>`; }
      const c=PAL[x.i%PAL.length], top=(y/H*100).toFixed(2), m=x.m;
      if(mini){ av+=`<span class="tdot" style="left:${px.toFixed(2)}%;top:${top}%;--c:${c};width:${(S*0.86).toFixed(1)}%"></span>`; }
      else {
        const pct=key? clamp(Math.round(100*intake(m,key).kcal/(m.kcal||2000)),0,100) : null;
        const lab=`${m.name}, ${genLabel(m).toLowerCase()}${pct!=null?`, ${pct}% of the day's calories`:''}`;
        av+=`<button class="tav${pct!=null?' goal':''}" ${m.id&&key?`data-mem="${esc(m.id)}"`:'disabled'} style="left:${px.toFixed(2)}%;top:${top}%;--c:${c};--p:${pct??0}" aria-label="${esc(lab)}" title="${esc(lab)}"><span>${esc((m.name||'?')[0].toUpperCase())}</span><em>${esc(m.name)}</em></button>`;
      }
    });
    canopy+=ellPath(50, y-S*0.1, Math.max(S*1.62, span/2+S*1.05), TIER*0.78);
    if(!mini && row.first && rows.length>1){
      const txt=genTier(row.g,row.of), fs=S*0.185, room=TIER*0.88;
      // squeeze a long label rather than let it run into its neighbour
      const fit=txt.length*fs*0.54>room ? ` textLength="${room.toFixed(1)}" lengthAdjust="spacingAndGlyphs"` : '';
      labels+=`<text transform="translate(${(S*0.19).toFixed(2)} ${y.toFixed(1)}) rotate(-90)" text-anchor="middle" font-size="${fs.toFixed(2)}"${fit} letter-spacing=".15" fill="currentColor" opacity=".5" font-family="Poppins,system-ui,sans-serif">${esc(txt)}</text>`;
    }
  });
  canopy+=ellPath(50, yOf(R-1)-TIER*0.46, Math.max(S*1.3, 16), TIER*0.5);   // crown

  const trunk=`<path d="M${(50-w0).toFixed(2)} ${ground} C${(50-w0*0.74).toFixed(2)} ${(ground-run*0.4).toFixed(2)} ${(50-w1*1.45).toFixed(2)} ${(topY+run*0.32).toFixed(2)} ${(50-w1).toFixed(2)} ${topY.toFixed(2)} L${(50+w1).toFixed(2)} ${topY.toFixed(2)} C${(50+w1*1.45).toFixed(2)} ${(topY+run*0.32).toFixed(2)} ${(50+w0*0.74).toFixed(2)} ${(ground-run*0.4).toFixed(2)} ${(50+w0).toFixed(2)} ${ground} Z" fill="url(#${id}b)"/>`;
  const roots=R>1?`<path d="M${(50-w0*0.9).toFixed(1)} ${(ground-0.6).toFixed(1)}q-${(w0*1.6).toFixed(1)} 1.6 -${(w0*2.6).toFixed(1)} 1.1M${(50+w0*0.9).toFixed(1)} ${(ground-0.6).toFixed(1)}q${(w0*1.6).toFixed(1)} 1.6 ${(w0*2.6).toFixed(1)} 1.1" stroke="#a87a4e" stroke-width="${(w0*0.3).toFixed(2)}" fill="none" stroke-linecap="round"/>`:'';

  const svg=`<svg viewBox="0 0 100 ${H}" preserveAspectRatio="${mini?'none':'xMidYMax meet'}" aria-hidden="true" focusable="false">
   <defs><linearGradient id="${id}b" x1="0" x2="1"><stop offset="0" stop-color="#8a6240"/><stop offset=".45" stop-color="#b98a5c"/><stop offset="1" stop-color="#8a6240"/></linearGradient></defs>
   <ellipse cx="50" cy="${ground}" rx="${(22+R*3.5).toFixed(1)}" ry="${(1.4+R*0.35).toFixed(1)}" fill="rgba(0,0,0,.16)"/>
   <path d="${canopy}" fill="#3aa877" opacity=".26"/>${roots}${trunk}${boughs}${leaves}${labels}</svg>`;
  return `<div class="tree${mini?' mini':''}" style="--s:${S.toFixed(2)}${mini?'':`;aspect-ratio:100/${H}`}">${svg}${av}</div>`;
}

const ago = t => { const m=Math.round((Date.now()-t)/6e4); return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':m<10080?Math.round(m/1440)+' d ago':Math.round(m/10080)+' w ago'; };
