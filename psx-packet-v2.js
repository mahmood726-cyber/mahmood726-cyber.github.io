(()=>{'use strict';
const form=document.querySelector('[data-psx-packet-v2]');
if(!form)return;
const pack=form.dataset.pack,version=form.dataset.version,source=form.dataset.source;
const namespace='psx-review-draft-v2:'+pack+':'+version+':'+source;
const fields=[...form.querySelectorAll('[data-field-id]')];
const status=document.getElementById('review-status'),copy=document.getElementById('review-json');
const answerOf=f=>f.querySelector('[data-answer]'),noteOf=f=>f.querySelector('[data-note]');
const str=v=>typeof v==='string'?v:'';
function snapshot(){
 const answers={},discrepancy_notes={};
 for(const field of fields){
  const id=field.dataset.fieldId,a=answerOf(field).value.trim(),n=noteOf(field).value.trim();
  if(a)answers[id]=a;if(n)discrepancy_notes[id]=n;
 }
 return {answers,discrepancy_notes};
}
function storeDraft(){
 const data=snapshot();
 try{sessionStorage.setItem(namespace,JSON.stringify(data));status.textContent='Draft saved in this tab. Export your work before closing.';}
 catch{status.textContent='Draft remains on this open page. Export before closing.';}
}
function restore(){
 try{
 const prev=JSON.parse(sessionStorage.getItem(namespace)||'null');
 if(!prev)return;
 for(const f of fields){const id=f.dataset.fieldId;answerOf(f).value=str(prev.answers?.[id]);noteOf(f).value=str(prev.discrepancy_notes?.[id]);}
 status.textContent='Your local draft has been restored. It is not a submitted review.';
 }catch{}
}
restore();
form.addEventListener('input',storeDraft);
form.addEventListener('change',storeDraft);
for(const field of fields){
 const button=field.querySelector('[data-clear-question]');
 button.addEventListener('click',()=>{answerOf(field).value='';noteOf(field).value='';storeDraft();answerOf(field).focus()});
}
for(const b of document.querySelectorAll('[data-copy-source]')){
 b.addEventListener('click',async()=>{
 const el=document.getElementById(b.dataset.copySource);
 if(!el)return;
 const t=el.value;
 let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{}
 if(!ok){el.focus();el.select();try{ok=document.execCommand('copy')}catch{}}
 const out=b.parentElement.querySelector('[role=status]');
 out.textContent=ok?'Copied.':'Text selected. Use your device’s Copy option.';
 });
}
for(const b of document.querySelectorAll('[data-zoom-source]')){
 b.addEventListener('click',()=>{
 const fig=b.closest('figure');const open=fig.classList.toggle('zoomed');b.setAttribute('aria-expanded',String(open));b.textContent=open?'Fit original to screen':'Enlarge original';
 });
}
function exportData(){
 const snap=snapshot(),sources={};
 for(const f of fields){const id=f.dataset.fieldId;if(id in snap.answers||id in snap.discrepancy_notes)sources[id]=f.dataset.locator;}
 return {schema:'psx-source-check-v2',pack,pack_version:version,source_sha256:source,exported_at:new Date().toISOString(),status:'local self-entered answers; not uploaded, authenticated, or adjudicated',answers:snap.answers,discrepancy_notes:snap.discrepancy_notes,source_locations:sources};
}
form.addEventListener('submit',e=>{
 e.preventDefault();
 const x=exportData();
 if(!Object.keys(x.answers).length&&!Object.keys(x.discrepancy_notes).length){status.textContent='Enter at least one answer or note first.';return;}
 const json=JSON.stringify(x,null,2);copy.value=json;copy.hidden=false;
 try{const url=URL.createObjectURL(new Blob([json],{type:'application/json;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=pack+'-answers.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);status.textContent='Download requested. The same export can be copied below. Nothing has been sent.';}
 catch{status.textContent='Could not download. Select and copy the export below.';}
});
})();