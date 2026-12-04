// ---------- create menu & settings ----------
function openCreate(){
  openModal(`<div class="form"><h2>Create</h2>
   <button class="btn" style="justify-content:center;min-height:56px" id="cMeal">Share what you ate</button>
   <button class="btn g" style="justify-content:center;min-height:56px" id="cRecipe">Post a recipe</button>
   <button class="btn o" style="justify-content:center" type="button" data-close>Cancel</button></div>`);
}
function applyTheme(){ const t=SET().theme; if(t==='light'||t==='dark') document.documentElement.dataset.theme=t; else delete document.documentElement.dataset.theme; }
function openSettings(confirmReset){
  const S=SET();
  openModal(`<div class="form"><h2>Settings</h2>
   <div class="sgrp"><div class="srow"><span>Appearance</span><div class="thm">${[['auto','Auto'],['light','Light'],['dark','Dark']].map(([k,l])=>`<button data-thm="${k}" aria-pressed="${S.theme===k}">${l}</button>`).join('')}</div></div>
    <div class="srow"><span>Demo community<small>Show example families, their meals and bubbles</small></span><input type="checkbox" class="sw" data-set="demo" ${S.demo?'checked':''}></div>
    <div class="srow"><span>Use fridge when logging<small>Take a recipe's ingredients out of the fridge</small></span><input type="checkbox" class="sw" data-set="autoFridge" ${S.autoFridge?'checked':''}></div></div>
   <div class="sgrp"><div class="srow"><span>Profile</span><button class="btn o" id="setProf" style="min-height:38px;padding:6px 14px">Edit</button></div>
    <div class="srow"><span>Family members<small>${tracker.members.length} members</small></span><button class="btn o" id="setFam" style="min-height:38px;padding:6px 14px">Manage</button></div></div>
   <div class="sgrp"><div class="srow"><span>Export data<small>Download a backup file</small></span><button class="btn o" id="expData" style="min-height:38px;padding:6px 14px">Export</button></div>
    <div class="srow"><span>Import data<small>Restore from a backup file</small></span><label class="btn o" style="min-height:38px;padding:6px 14px;display:inline-flex">Import<input type="file" id="impData" accept="application/json,.json" hidden></label></div>
    <div class="srow"><span>Reset everything<small>${confirmReset?'This deletes all data in this browser. Tap again to confirm.':'Family, meals, fridge, posts and profile'}</small></span><button class="btn ${confirmReset?'':'o'}" id="resetAll" style="min-height:38px;padding:6px 14px;${confirmReset?'background:#c4483a':''}">${confirmReset?'Confirm':'Reset'}</button></div></div>
   <p class="by" style="margin:0">Nouravie demo · Nutrient values are approximate and not medical advice.</p></div>`);
  const imp=$('#impData'); if(imp) imp.onchange=async e=>{ const f=e.target.files[0]; if(!f) return; try{ const v=JSON.parse(await f.text()); if(!Array.isArray(v.members)) throw 0; tracker=v; invalidate(); saveTracker(); applyTheme(); closeModal(); renderAll(); renderBasketCount(); toast('Data imported.'); }catch(err){ toast('That file is not a Nouravie backup.'); } };
}
