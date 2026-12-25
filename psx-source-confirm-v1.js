(()=>{'use strict';
const key='psx-source-confirm-v1:'+location.pathname, saved=new Map(), exposed=new Set();
function read(key){try{return JSON.parse(sessionStorage.getItem(key)||'null')}catch{return null}}
const prev=read(key);if(Array.isArray(prev))for(const r of prev)if(r&&typeof r.id==='string')saved.set(r.id,r);
const notesKey=key+':discrepancies', notesSaved=read(notesKey), notes=new Map();
if(notesSaved&&typeof notesSaved==='object')for(const [id,n] of Object.entries(notesSaved))if(typeof n==='string')notes.set(id,n);
const priorExposure=read(key+':exposure');if(Array.isArray(priorExposure))for(const s of priorExposure)exposed.add(s);
function write(k,v){try{sessionStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const panel=el=>el?.closest?.('[data-psx-rating]');
const field=(p,n)=>p.querySelector('[data-psx-field="'+n+'"]');
const status=(p,s)=>{field(p,'status').textContent=s};
function refresh(p){
 const r=saved.get(p.dataset.psxRating), d=field(p,'download');d.disabled=!r&&!notes.get(p.dataset.psxRating)?.trim();field(p,'clear').disabled=!r&&!notes.get(p.dataset.psxRating)?.trim();
}
function view(p){
 exposed.add(p.dataset.psxRating);
 write(key+':exposure',[...exposed]);
}
for(const p of document.querySelectorAll('[data-psx-rating]')){
 const label=document.createElement('label'), note=document.createElement('textarea');
 label.textContent='Discrepancy or notes (optional, even on a confirmed rating)';
 note.rows=2;note.style.width='100%';note.maxLength=3000;note.value=notes.get(p.dataset.psxRating)||'';
 note.setAttribute('aria-label','Discrepancy or notes for '+p.dataset.psxRating);
 note.setAttribute('data-psx-discrepancy','');label.append(note);
 const why=field(p,'why');const whyContainer=why.closest('label')||why;
 whyContainer.after(label);
 note.addEventListener('input',()=>{const id=p.dataset.psxRating;if(note.value)notes.set(id,note.value);else notes.delete(id);const ok=write(notesKey,Object.fromEntries(notes));status(p,ok?'Note saved in this tab; download to keep a copy.':'Note stored on this open page only. Download before leaving.');refresh(p)});
 const r=saved.get(p.dataset.psxRating);if(r){
  const sel=field(p,'pick');if([...sel.options].some(o=>o.value===r.decision)){sel.value=r.decision;field(p,'why').value=r.reason||'';status(p,'Previous local draft restored. Recheck the source before changing it.');}
 }
 refresh(p);
}
document.addEventListener('toggle',e=>{const p=panel(e.target);if(p&&e.target.matches('details[data-psx-suggestion]')&&e.target.open)view(p)},true);
document.addEventListener('click',e=>{
 const t=e.target.closest?.('button[data-psx-field]'),p=panel(t);if(!p)return;
 const action=t.dataset.psxField,id=p.dataset.psxRating,sel=field(p,'pick'),box=field(p,'seen'),why=field(p,'why'),hint=field(p,'hint').textContent.trim();
 if(action==='use'){
  if(!p.querySelector('details[data-psx-suggestion]').open)return;
  view(p);sel.value=hint;status(p,'Draft loaded, not saved. Check the visible source and record your reason.');sel.focus();return;
 }
 if(action==='confirm'){
  if(!sel.value){status(p,'Choose your own answer first.');sel.focus();return;}
  if(!box.checked){status(p,'Confirm that you inspected the marked source.');box.focus();return;}
  if(!why.value.trim()){status(p,'Add your own reason before confirming.');why.focus();return;}
  saved.set(id,{id,question:field(p,'name').textContent,decision:sel.value,reason:why.value.trim(),source:field(p,'source').textContent,sourceInspected:true,suggestionSeen:exposed.has(id),confirmedAt:new Date().toISOString(),status:'local reviewer confirmation only; not adjudicated'});
  const ok=write(key,[...saved.values()]);
  status(p,ok?'Confirmed in this tab only. Download to keep a copy.':'Confirmed in memory only. Download before leaving.');refresh(p);return;
 }
 if(action==='clear'){
  saved.delete(id);write(key,[...saved.values()]);notes.delete(id);write(notesKey,Object.fromEntries(notes));p.querySelector('[data-psx-discrepancy]').value='';sel.value='';box.checked=false;why.value='';status(p,'Local confirmation cleared. Prior suggestion exposure is retained.');refresh(p);return;
 }
 if(action==='download'&&(saved.has(id)||notes.get(id)?.trim())){
  const review=saved.get(id)||null;
  const r=URL.createObjectURL(new Blob([JSON.stringify({version:1,page:location.pathname,question_id:id,review,discrepancy_note:notes.get(id)?.trim()||null,notes_only:review===null},null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=r;a.download=id+'-source-check.json';a.click();setTimeout(()=>URL.revokeObjectURL(r),1500);status(p,'Download requested. Nothing was submitted.');
 }
});
})();