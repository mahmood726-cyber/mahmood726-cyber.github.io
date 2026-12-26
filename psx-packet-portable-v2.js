(()=>{'use strict';
const form=document.querySelector('[data-psx-packet-v2]');
if(!form)return;
const pack=form.dataset.pack,version=form.dataset.version,source=form.dataset.source;
const namespace='psx-review-draft-v2:'+pack+':'+version+':'+source;
const fields=[...form.querySelectorAll('[data-field-id]')];
const status=document.getElementById('review-status'),copy=document.getElementById('review-json');
const handoff=document.createElement('p');handoff.textContent="This HTML is the worksheet. To return your decisions, click Download answers JSON, then attach the resulting JSON or paste the exported answers. Saving or forwarding this HTML does not send your answers.";handoff.style.cssText='padding:.6rem;border-left:4px solid #17695b;background:#f2f7f4';const guide=document.createElement('a');guide.href='/psx-review-playbook/reviewer-start.html';guide.textContent='Start guide (no coding required)';const start=document.createElement('p');start.append('No programming is required for a source check: ',guide);form.prepend(handoff);form.prepend(start);
const safe=s=>s.replace(/[^A-Za-z0-9_.-]/g,'-'), stem=safe(pack).endsWith('-v'+safe(version))?safe(pack):safe(pack)+'-v'+safe(version);
const notesBtn=document.createElement('button');notesBtn.type='button';notesBtn.dataset.exportNotesOnly='';notesBtn.textContent='Download notes only (not decisions)';
const submit=form.querySelector('button[type=submit]');submit.after(notesBtn);
const answerOf=f=>f.querySelector('[data-answer]'),noteOf=f=>f.querySelector('[data-note]');
const str=v=>typeof v==='string'?v:'';
function snapshot(){
 const answers=Object.create(null),discrepancy_notes=Object.create(null);
 for(const field of fields){
  const id=field.dataset.fieldId,a=answerOf(field).value.trim(),n=noteOf(field).value.trim();
  if(a)answers[id]=a;if(n)discrepancy_notes[id]=n;
 }
 return {answers,discrepancy_notes};
}
function storeDraft(){
 const data=snapshot();
 try{sessionStorage.setItem(namespace,JSON.stringify(data));status.textContent='Draft saved in this browser tab/profile only. Download answers and attach or paste before closing.';}
 catch{status.textContent='Browser storage unavailable. Draft remains on this open page only; download and attach/paste before closing.';}
}
function restore(){
 try{
 const prev=JSON.parse(sessionStorage.getItem(namespace)||'null');
 if(!prev)return;
 for(const f of fields){const id=f.dataset.fieldId;answerOf(f).value=str(prev.answers?.[id]);noteOf(f).value=str(prev.discrepancy_notes?.[id]);}
 status.textContent='Your local draft has been restored in this browser tab. It is not a submitted review.';
 }catch{}
}
restore();
form.addEventListener('input',storeDraft);
form.addEventListener('change',storeDraft);
for(const field of fields){
 const access=document.createElement('small');access.style.display='block';access.textContent='Use the note to record the source-access route if relevant: original report/registry reopened; supplied original crop only; displayed registry/other text; or inaccessible/insufficient. Do not infer original retrieval from a crop-only check.';noteOf(field).after(access);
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
function exportData(notesOnly=false){
 const snap=snapshot(),sources=Object.create(null);if(notesOnly)snap.answers=Object.create(null);
 for(const f of fields){const id=f.dataset.fieldId;if(id in snap.answers||id in snap.discrepancy_notes)sources[id]=f.dataset.locator;}
 return {schema:'psx-source-check-v2',pack,pack_version:version,source_sha256:source,exported_at:new Date().toISOString(),status:notesOnly?'local discrepancy notes only; not decisions or received': 'local self-entered answers; not uploaded, authenticated, or adjudicated',answers:snap.answers,discrepancy_notes:snap.discrepancy_notes,source_locations:sources};
}
function generate(notesOnly){
 const x=exportData(notesOnly);
 if(notesOnly&&!Object.keys(x.discrepancy_notes).length){status.textContent='Enter a discrepancy note first.';return;}
 if(!notesOnly&&!Object.keys(x.answers).length){status.textContent=Object.keys(x.discrepancy_notes).length?'Only notes entered. Use Download notes only; these are not decisions.':'Enter at least one answer first.';return;}
 const json=JSON.stringify(x,null,2);copy.value=json;copy.hidden=false;
 try{const url=URL.createObjectURL(new Blob([json],{type:'application/json;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=stem+(notesOnly?'-notes-only.json':'-answers.json');a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);status.textContent=(notesOnly?'Notes-only':'Answer')+' export generated locally. Attach the downloaded JSON or paste the fallback below. Nothing has been sent or received.';}
 catch{status.textContent='Download unavailable. Select and paste the export below into your reply. Nothing has been sent or received.';}
}
form.addEventListener('submit',e=>{e.preventDefault();generate(false)});
notesBtn.addEventListener('click',()=>generate(true));
})();