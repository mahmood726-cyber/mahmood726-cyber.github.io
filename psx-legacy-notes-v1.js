(()=>{'use strict';
// Additive companion for old pages that retain their original answer forms and exports.
// Notes-only records are deliberately exported separately, never counted as confirmations.
const route=location.pathname,root=document.querySelector('main')||document.body,storage='psx-notes-sidecar-v1:'+route;
const choices=[],seen=new Set();
function add(el,key,label,anchor=el){
 if(!key||seen.has(key)||el.closest('[data-psx-packet-v2],[data-proof-id],[data-psx-rating]'))return;
 seen.add(key);choices.push({el,key,label,anchor});
}
function labelFor(el){
 if(el.id){const x=[...document.querySelectorAll('label[for]')].find(l=>l.htmlFor===el.id);if(x)return x.textContent.trim();}
 return el.closest('fieldset')?.querySelector('legend')?.textContent.trim()||el.getAttribute('aria-label')||el.id||el.name||'Question';
}
const path=route.split('/').pop()||'index.html';
if(route.includes('/hf14-iv-iron-review/')&&path==='screening.html'){
 for(const el of document.querySelectorAll('article[id] section.tiles')){
  const a=el.closest('article[id]'),badge=el.querySelector('.pill')?.textContent.trim();
  if(badge)add(el,a.id+':'+badge,el.querySelector('.question')?.textContent.trim()||badge,el);
 }
}else if(route.includes('/hf14-iv-iron-review/')&&path==='fulltext-screening.html'){
 for(const el of document.querySelectorAll('article[id]'))add(el,el.id,el.querySelector('h3')?.textContent.trim()||el.id,el);
}else if(route.includes('/hf14-iv-iron-review/')&&path==='harms-evidence.html'){
 for(const el of document.querySelectorAll('section .block')){
  const k=el.querySelector('.result span')?.textContent.trim();if(k)add(el,k,el.querySelector('.result strong')?.textContent.trim()||k,el);
 }
}else if(route.includes('/hf14-iv-iron-review/')&&path==='confirm-hf-evidence.html'){
 for(const el of document.querySelectorAll('section[id] figure')){
  const caption=el.querySelector('figcaption')?.textContent.trim();
  if(caption)add(el,el.closest('section[id]').id+':'+caption,caption,el);
 }
}else if(route.includes('/hf14-iv-iron-review/')&&path==='evidence.html'){
 for(const el of document.querySelectorAll('.evidence[id] .trace')){
  const k=el.querySelector('.badge')?.textContent.trim(),id=el.closest('.evidence[id]').id;
  if(k)add(el,id+':'+k,el.querySelector('.proposal strong')?.textContent.trim()||k,el);
 }
}else if(path==='screening.html'||path==='focused-screening-queue.html'){
 for(const el of document.querySelectorAll('select[id][data-field]'))add(el,el.id,labelFor(el));
}else if(path==='extraction.html'){
 for(const f of document.querySelectorAll('fieldset.hfh-field,form.hfh-field')){
  const attr=[...f.attributes].find(a=>/^data-(?:.+-id|aki-arm)$/.test(a.name));
  const el=f.querySelector('select.hfh-choice,select');
  if(attr&&el)add(el,attr.name+':'+attr.value,labelFor(el),f);
 }
 for(const el of document.querySelectorAll('select[id][data-note],select[id$="-decision"],fieldset.beat-check select[name],form[id] select[name]')){
  if(el.closest('[data-psx-rating],fieldset.hfh-field,form.hfh-field'))continue;
  const f=el.closest('form[id]'), last=el.closest('fieldset')?.lastElementChild;
  add(el,el.id||(f?f.id+':'+el.name:el.name),labelFor(el),f||last||el);
 }
}else if(path==='risk-of-bias.html'){
 for(const el of document.querySelectorAll('select[id]:not([data-psx-field])')){
  const card=el.closest('.card');
  const oldText=card&&[...card.querySelectorAll('textarea')].find(t=>!t.closest('[data-psx-rating]'));
  add(el,el.id,labelFor(el),oldText||el);
 }
}else if(path==='visual-source-review.html'){
 for(const f of document.querySelectorAll('fieldset.review-options[aria-labelledby]')){
  const id=f.getAttribute('aria-labelledby'),label=document.getElementById(id)?.textContent.trim()||id;
  add(f,id,label,f.lastElementChild||f);
 }
}else if(path==='quick-source-check.html'){
 // Existing data-note control has its own export; add separate notes only for those without an existing note.
 for(const el of document.querySelectorAll('select[data-k]')){
  const k=el.dataset.k;if(![...document.querySelectorAll('[data-note]')].some(n=>n.dataset.note===k))add(el,k,labelFor(el));
 }
}
if(!choices.length)return;
function read(){try{const x=JSON.parse(sessionStorage.getItem(storage)||'{}');return x&&typeof x==='object'?x:{}}catch{return {}}}
const prev=read();const notes=new Map();
const box=document.createElement('section');box.style.cssText='margin:1rem 0;padding:.75rem;border:1px solid #9ab4a9;border-radius:.5rem;background:#f3f7f3';
const h=document.createElement('h2');h.textContent='Optional notes for this existing reviewer page';
const p=document.createElement('p');p.textContent='Original answer controls and saved responses are unchanged. Use the separate notes box under each question to record source discrepancies, even if confirming. Download these notes and attach the notes JSON separately with your original answers, or paste the exported notes. Saving or forwarding this HTML does not send the notes or answers. Notes alone are not confirmation. Do not enter names or patient data.';
const btn=document.createElement('button');btn.type='button';btn.textContent='Download discrepancy notes / show copy fallback';btn.style.minHeight='44px';
const status=document.createElement('p');status.setAttribute('role','status');
const copy=document.createElement('textarea');copy.readOnly=true;copy.rows=7;copy.hidden=true;copy.setAttribute('aria-label','Copyable discrepancy notes JSON');copy.style.width='100%';
box.append(h,p,btn,status,copy);root.prepend(box);
function save(){
 const data=Object.fromEntries([...notes].map(([k,entry])=>[k,entry.input.value]));
 try{sessionStorage.setItem(storage,JSON.stringify(data));status.textContent='Notes saved in this browser tab only. Download then attach or paste before closing.'}
 catch{status.textContent='Notes stored on this open page only. Download before closing.'}
}
for(const {el,key,label,anchor} of choices){
 const node=document.createElement('div');node.style.cssText='margin:.4rem 0;display:block';
 const lab=document.createElement('label');lab.textContent='Discrepancy or notes (optional, even if confirming)';
 const input=document.createElement('textarea');input.rows=2;input.maxLength=3000;input.style.cssText='display:block;width:100%;box-sizing:border-box';input.setAttribute('aria-label','Discrepancy notes for '+key);input.value=typeof prev[key]==='string'?prev[key]:'';
 lab.append(input);const clear=document.createElement('button');clear.type='button';clear.textContent='Clear note only';clear.style.minHeight='44px';node.append(lab,clear);
 const insideLabel=anchor.closest('label');(insideLabel||anchor).after(node);
 notes.set(key,{input,label});input.addEventListener('input',save);clear.addEventListener('click',()=>{input.value='';save();input.focus()});
}
btn.addEventListener('click',()=>{
 const entries=[...notes].filter(([k,x])=>x.input.value.trim()).map(([field_id,x])=>({field_id,label:x.label,note:x.input.value.trim()}));
 if(!entries.length){status.textContent='Enter at least one discrepancy note.';return}
 const payload={schema:'psx-discrepancy-notes-v1',review_route:route,exported_utc:new Date().toISOString(),status:'notes only; original answers and verification decisions are separate and unchanged',notes:entries};
 const json=JSON.stringify(payload,null,2);copy.value=json;copy.hidden=false;
 try{const u=URL.createObjectURL(new Blob([json],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='psx-discrepancy-notes.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);status.textContent='Notes export generated locally. Attach the JSON or paste the fallback below. Nothing has been sent or received.'}
 catch{status.textContent='Download failed; select and paste the export below into your reply.'}
});
})();