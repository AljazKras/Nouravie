// ---------- people, avatars, tree ----------
const SET = () => tracker.settings || (tracker.settings={theme:'auto',demo:true,autoFridge:true});
const FOL = () => tracker.following || (tracker.following=[]);
const LOGO = () => document.querySelector('.brand img')?.src || '';
const akey = a => (a===uid||a==='me') ? 'me' : a;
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
const genOf=m=> m.gen&&GI[m.gen]!=null ? m.gen : ((m.type==='adult'||m.type==='pregnancy') ? (+m.age>=65?'gp':'parent') : 'child');
const genLabel=m=>GENS[GI[genOf(m)]][1];
const LAYOUT={1:[[50,30]],2:[[33,30],[67,30]],3:[[32,26],[68,26],[50,54]],4:[[32,24],[68,24],[27,56],[73,56]],5:[[32,22],[68,22],[20,52],[50,58],[80,52]],6:[[32,20],[68,20],[17,46],[83,46],[36,63],[64,63]]};
const BIG=[[33,17],[67,17],[15,40],[85,40],[50,38],[27,62],[73,62],[50,68],[10,66],[90,66]];
const ORDER={adult:0,pregnancy:0,teen:1,child:2,toddler:3};
function treeHTML(members,{key,mini}={}){
  const all=members.map((m,i)=>({m,i,g:GI[genOf(m)]}));
  const gens=[...new Set(all.map(x=>x.g))].sort((a,b)=>a-b);            // oldest generation first = lowest on the tree
  const rows=[]; gens.forEach(g=>{ const r=all.filter(x=>x.g===g).sort((a,b)=>(+b.m.age||0)-(+a.m.age||0)); for(let j=0;j<r.length;j+=5) rows.push(r.slice(j,j+5)); });
  const R=Math.max(1,rows.length), STEP=mini?20:25, H=24+STEP*R, ground=H-5, rand=rng(members.map(m=>m.name).join('')+'tree');
  const topY=ground-16-(R-1)*STEP; const w0=3.2+R*1.1;
  let canopy='', br='', leaves='', av='';
  rows.forEach((row,k)=>{
    const y=ground-16-k*STEP, n=row.length, span=Math.min(80,n===1?0:20*n);
    const xs = n===1 ? [k===R-1?50:(k%2?70:30)] : row.map((_,j)=>50-span/2+span*j/(n-1));
    canopy+=`<ellipse cx="50" cy="${y-2}" rx="${Math.max(24,span/2+14)}" ry="${STEP*.62}" />`;
    row.forEach((x,j)=>{ const px=xs[j], ty=y+9;
      br+=`<path d="M50 ${ty} Q ${(50+px)/2} ${ty+1} ${px} ${y}" stroke="#a87a4e" stroke-width="${(1.2+ (R-k)*.35).toFixed(2)}" fill="none" stroke-linecap="round"/>`;
      for(let q=0;q<3;q++){ const t=.3+rand()*.55, lx=50+(px-50)*t+(rand()-.5)*5, ly=ty+(y-ty)*t+(rand()-.5)*5;
        leaves+=`<path d="M0 0c3-3 8-3 10 0-2 3-7 3-10 0z" transform="translate(${lx.toFixed(1)} ${ly.toFixed(1)}) rotate(${(rand()*360).toFixed(0)}) scale(${mini?.5:.4})" fill="${q===2?'#d4824f':'#9fd8b5'}"/>`; }
      const c=PAL[x.i%PAL.length], top=(y/H*100).toFixed(2);
      if(mini) av+=`<span class="tdot" style="left:${px}%;top:${top}%;--c:${c};width:${Math.max(9,15-R)}%"></span>`;
      else { const pct=key? Math.min(100,Math.round(100*intake(x.m,key).kcal/(x.m.kcal||2000))) : 0;
        av+=`<button class="tav${n>=5?' sm':''}" ${x.m.id&&key?`data-mem="${x.m.id}"`:''} style="left:${px}%;top:${top}%;--c:${c};--p:${pct}" title="${esc(genLabel(x.m))}"><span>${esc((x.m.name||'?')[0].toUpperCase())}</span><em>${esc(x.m.name)}</em></button>`; }
    });
  });
  const trunk=`<path d="M${50-w0} ${ground} C ${50-w0*.6} ${ground-8} ${50-1.4} ${topY+14} 48.8 ${topY+6} L 51.2 ${topY+6} C ${50+1.4} ${topY+14} ${50+w0*.6} ${ground-8} ${50+w0} ${ground} Z" fill="#a87a4e"/>`;
  const roots=R>2?`<path d="M${50-w0} ${ground} q -6 2 -10 1 M${50+w0} ${ground} q 6 2 10 1" stroke="#a87a4e" stroke-width="1.4" fill="none" stroke-linecap="round"/>`:'';
  const labels = mini ? '' : rows.map((row,k)=>{ const g=GENS[row[0].g][1]; const first=rows.findIndex(r=>r[0].g===row[0].g)===k; return first&&gens.length>1?`<text x="2" y="${(ground-16-k*STEP+1.5).toFixed(1)}" font-size="3.2" fill="currentColor" opacity=".55" font-family="Poppins,sans-serif">${esc(g)}</text>`:''; }).join('');
  const svg=`<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="50" cy="${ground}" rx="${26+R*3}" ry="2.6" fill="rgba(0,0,0,.18)"/>
    <g fill="#3aa877" opacity=".28">${canopy}</g>${roots}${trunk}${br}${leaves}</svg>`;
  return `<div class="tree${mini?' mini':''}" style="${mini?'':`aspect-ratio:100/${H}`}">${svg}${av}</div>`;
}
const ago = t => { const m=Math.round((Date.now()-t)/6e4); return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago'; };
