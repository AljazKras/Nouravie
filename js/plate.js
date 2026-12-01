// ---------- plate picture ----------
function rng(seed){ let h=2166136261; for(const c of seed) h=Math.imul(h^c.charCodeAt(0),16777619); return ()=>((h=Math.imul(h^(h>>>15),2246822507)^Math.imul(h^(h>>>13),3266489909))>>>0)/4294967296; }
function plate(r){
  const items = r.items.filter(i=>i.id!=='salt'); const tot = items.reduce((a,i)=>a+i.g,0)||1; const N=70, rand=rng(r.id+r.title);
  let pool=[]; items.forEach(i=>{ const k=Math.max(2,Math.round(N*i.g/tot)); for(let j=0;j<k;j++) pool.push(ING[i.id].color); });
  for(let i=pool.length-1;i>0;i--){ const j=Math.floor(rand()*(i+1)); [pool[i],pool[j]]=[pool[j],pool[i]]; }
  const M=pool.length; let dots='';
  pool.forEach((c,i)=>{ const rr=34*Math.sqrt((i+.5)/M), a=i*2.39996+rand()*.3; const x=50+rr*Math.cos(a), y=50+rr*Math.sin(a), s=3.2+rand()*2.6;
    dots+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(1)}" fill="${c}" stroke="rgba(0,0,0,.12)" stroke-width=".4"/>`; });
  return `<svg class="pl" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="52" cy="54" rx="47" ry="47" fill="rgba(0,0,0,.22)"/><circle cx="50" cy="50" r="47" fill="#faf1e4"/><circle cx="50" cy="50" r="40" fill="#f1e5d1"/><circle cx="50" cy="50" r="47" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>${dots}<path d="M71 18c6-1 11 3 11 3s-4 5-10 4c-3 0-5-3-1-7z" fill="#d4824f"/></svg>`;
}
const badge = r => { const s=sc(r), g=grade(s.R); return `<span class="grade"><i style="background:${GC[g]}">${g}</i>${Math.round(s.R)}</span>`; };
const byline = r => r.author==='nouravie' ? 'Nouravie kitchen' : `<span data-uid="${esc(r.author)}">${r.author===uid||r.author==='me'?'You':'Community cook'}</span>`;
