(()=>{'use strict';
const root=document.getElementById('certainty');if(!root)return;
const el=id=>document.getElementById(id), outcome=el('certOutcome'), trial=el('certTrial'), mask=el('certMask'), status=el('certStatus');
const doi={COAPT:'https://doi.org/10.1056/NEJMoa1806640','MITRA-FR':'https://academic.oup.com/eurjhf/article/21/12/1619/8210726','RESHAPE-HF2':'https://doi.org/10.1056/NEJMoa2314328'};
const reg={COAPT:'NCT01626079','MITRA-FR':'NCT01920698','RESHAPE-HF2':'NCT02444338'};
const FDA='https://www.accessdata.fda.gov/cdrh_docs/pdf10/P100009S028B.pdf', JACC='https://ddd.uab.cat/pub/artpub/2024/309360/309360.pdf#page=7';
const outs={
death:{label:'All-cause death · 24 months',ids:['MTE-004','MTE-005','MTE-034'],summary:'Three trial families. Random-effects HR 0.75 (95% CI 0.40–1.43). The interval spans important benefit and harm.',plot:'analysis.html#plot0'},
first:{label:'First HF admission · 24 months',ids:['MTE-006','MTE-011','MTE-014'],summary:'Three trial families. Trial-level effects are retained because admission and censoring rules differ.',plot:'analysis.html#plot2'},
composite:{label:'Death or first HF admission · 24 months',ids:['MTE-193','MTE-012','MTE-018'],summary:'Three trial families. Exploratory HR 0.72 (95% CI 0.34–1.50). Pooling is conditional on comparable estimands.',plot:'analysis.html#plot1'},
recurrent:{label:'Recurrent HF admissions · 24 months',ids:['MTE-007','MTE-013','MTE-022'],summary:'Repeat events and patients admitted are different. Rate models and handling of death need comparison before pooling.',plot:'paper-studio.html#results'},
kccq:{label:'KCCQ overall score · 12 months',ids:[null,null,'MTE-115'],summary:'Compare outcome definitions, available data, handling of death, and missingness rather than pooling available contrasts indiscriminately.',plot:'paper-studio.html#results'},
stroke:{label:'Stroke · through 24 months',ids:['MTE-008','MTE-055','MTE-042'],summary:'Few events and differing ascertainment. Describe study-level counts; no claim of safety equivalence.',plot:'paper-studio.html#results'},
bleed:{label:'Major bleeding · reported windows',ids:['MTE-179',null,'MTE-001'],summary:'Definitions and windows differ; missing comparable arms prevent a pooled estimate.',plot:'paper-studio.html#results'},
renal:{label:'Renal replacement therapy · reported windows',ids:['MTE-188','MTE-061','MTE-002'],summary:'Do not combine crude counts, censoring-adjusted risks or missing outcome data.',plot:'paper-studio.html#results'}
};
const rn=['Randomization','Deviations from assigned treatment','Missing outcome data','Outcome measurement','Selection of the reported result','Overall RoB 2 for this result'];
const gn=['Risk of bias','Inconsistency','Indirectness','Imprecision','Publication bias','Overall certainty'];
const rob=['Low risk','Some concerns','High risk','Insufficient information','Not assessed']; const grade=['No downgrade','Serious','Very serious','Suspected; needs review','Not rated']; const overall=['High','Moderate','Low','Very low','Not rateable yet'];
const tr=Object.keys(doi);
const source=(t,o,i)=>{
 let u=doi[t],lab='Original trial report · Methods and Results';
 if(i===0){u='https://clinicaltrials.gov/study/'+reg[t];lab='ClinicalTrials.gov · design and registered outcomes'}
 if(t==='COAPT'&&i>0){u=FDA+(o==='bleed'?'#page=29':o==='kccq'?'#page=20':o==='stroke'?'#page=28':'#page=21');lab='FDA summary · '+(o==='bleed'?'Table 8, 30-day bleeding':o==='kccq'?'Table 7, KCCQ':o==='stroke'?'Table 8, 24-month stroke':'Table 7, effectiveness results')}
 if(t==='MITRA-FR'&&i>0)lab='Iung two-year report · Methods, Results and Table 1';
 if(t==='RESHAPE-HF2'&&o==='kccq'&&i===3){u='https://academic.oup.com/eurheartj/article/47/19/2290/8384163';lab='RESHAPE-HF2 health-status report · limitations of open-label patient reporting'}
 if(t==='RESHAPE-HF2'&&['first','composite','recurrent'].includes(o)&&i>0){u=JACC;lab='Ponikowski · Tables 3–4 and model footnotes'}
 return [u,lab];
};
function robAdvice(t,o,i){
 const thisCase=outs[o].ids[tr.indexOf(t)],held=(t==='RESHAPE-HF2'&&['bleed','renal'].includes(o))||(!thisCase&&!(t==='COAPT'&&o==='kccq'));
 if(held)return ['Insufficient information','A comparable result is not confirmed in this workspace. Establish the analysis set and source before judging it.'];
 if(i===0)return ['Insufficient information','Randomization is documented. Check sequence generation, concealment and trial baseline imbalances; the registry designation alone is not sufficient.'];
 if(i===1)return ['Insufficient information',t==='RESHAPE-HF2'?'Inspect crossover handling and continued outcome capture; confirm whether the estimate preserves assignment.':'Check open-label co-interventions, treatment switching and exclusions against the reported analysis set before judging bias.'];
 if(i===2)return [t==='MITRA-FR'?'Some concerns':'Insufficient information',t==='MITRA-FR'?'Three control participants withdrew consent before the two-year analysis. Inspect all further missingness by arm and whether it could depend on outcome.':o==='kccq'?'Check which participants provided scores, how deaths were handled and whether missing scores differ by arm.':'Check vital/event ascertainment and censoring by arm; equal follow-up cannot be presumed.'];
 if(i===3)return [o==='death'?'Low risk':o==='kccq'?'Some concerns':'Insufficient information',o==='death'?'Death is objective. Confirm equivalent ascertainment; do not treat lack of masking alone as detection bias.':o==='kccq'?'Patient-reported scores in an unmasked comparison may be influenced by expectations; inspect collection methods.':'Check event definition and blinded adjudication. The threshold for deciding to admit or investigate can still depend on treatment awareness.'];
 if(i===4)return ['Insufficient information','Match this exact endpoint, time window and model to the dated protocol and statistical analysis plan. A published result does not prove prespecification.'];
 return ['Insufficient information','Complete the signalling questions and apply the RoB 2 algorithm. No automatic overall judgement is inferred from these suggestions.'];
}
function gradeAdvice(o,i){
 const core=['death','first','composite'].includes(o);
 if(i===0)return ['Not rated','Resolve outcome-specific RoB 2 and assess the contribution of affected trials before deciding on a downgrade.'];
 if(i===1)return [core?'Serious':'Not rated',core?'Trial estimates differ materially across settings. Check whether the disparity changes clinical interpretation; do not downgrade mechanically from I².':'Review the variation in results and methods; do not calculate inconsistency from unavailable or noncomparable estimates.'];
 if(i===2)return [o==='composite'?'Suspected; needs review':'Not rated',o==='composite'?'Unplanned versus trial-defined HF admission and crossover handling may change applicability. Do not count the same concern twice across domains.':'Compare trial phenotype, treatment era, outcome definitions and time horizon with the review question before judging directness.'];
 if(i===3)return [core&&o!=='first'?'Serious':'Not rated',core&&o!=='first'?'The small-sample pooled interval spans clinically important benefit and harm. Set decision thresholds independently before deciding the number of downgrades.':'Use compatible data and a decision threshold to judge imprecision. Sparse events or missing comparable reports do not show absence of harm.'];
 if(i===4)return ['Not rated','Check registry-to-publication completeness and possible missing outcomes. Three trials are insufficient for statistical funnel-asymmetry testing.'];
 return ['Not rateable yet','Randomized evidence starts at high certainty. The final rating needs explicit, adjudicated domain decisions and no double counting; this interface does not assign it automatically.'];
}
const version='mteer-certainty-2026-12-18-v1', key=version;let book={}, blocked=false;
try{book=JSON.parse(localStorage.getItem(key)||'{}')}catch{blocked=true}
const enc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);
function opt(x){return '<option value="'+enc(x)+'">'+enc(x)+'</option>'}
outcome.innerHTML=Object.keys(outs).map(k=>'<option value="'+k+'">'+outs[k].label+'</option>').join('');
trial.innerHTML=tr.map(opt).join('');
const isPooled=o=>['death','composite'].includes(o);
const meDomains=['Known eligible trials with an unavailable result','Potentially missing studies','Overall bias from missing evidence'];
function meAdvice(o,i){
 if(i===0)return ['Not judged','All three currently identified trial families supply the reported aggregate '+(o==='death'?'24-month mortality HR.':'24-month all-cause death or first HF admission HR. The unavailable exact RESHAPE-HF2 curve limits reconstruction, but is not a missing aggregate HR.')];
 if(i===1)return ['Not judged','Check registry-to-report matching and unresolved records in the full two-source inventory. Limited coverage is a concern to investigate, not proof of selective non-reporting.'];
 return ['Not judged','Use the official ROB-ME tool with independent adjudication; a small study count neither proves nor excludes bias due to missing evidence.'];
}
function gradeEvidence(o,i){
 const z=outs[o];return [
 ['extraction.html#rob2','RoB 2 trial-result judgements'],
 [z.plot,'Compare study estimates and heterogeneity'],
 ['paper-studio.html#clinical-context','PICO, treatment era and outcome definitions'],
 [z.plot,'Confidence interval and absolute-risk context'],
 ['search-two-sources.html','Native search coverage and trial-to-report crosswalk'],
 ['paper-studio.html#certainty-results','Outcome-level evidence summary']
 ][i];
}
const mode=()=>root.querySelector('input[name=certmode]:checked').value;
const pendingKey=key+':pending';
let pending={}, undo=null;
try{const p=JSON.parse(localStorage.getItem(pendingKey)||'{}');if(p&&typeof p==='object'&&!Array.isArray(p))pending=p;}catch{blocked=true}
if(!book||typeof book!=='object'||Array.isArray(book))book={};
const panel=document.createElement('div');panel.className='psx-box';
panel.innerHTML='<p><strong>Protect your draft:</strong> Export before switching devices. Restore a portable backup here. Existing decisions will not be overwritten.</p><label>Restore from JSON <input type="file" accept=".json,application/json"></label> <button type="button" class="certRestore" disabled>Restore previewed decisions</button> <button type="button" class="certUndo" hidden>Undo last clear</button><p class="certRestoreStatus" role="status"></p>';
el('certExport').after(panel);
const input=panel.querySelector('input'), restore=panel.querySelector('.certRestore'), undoBtn=panel.querySelector('.certUndo'), restoreNote=panel.querySelector('.certRestoreStatus');
let importPlan=null, importEpoch=0;
function flush(){
 try{localStorage.setItem(key,JSON.stringify(book));localStorage.setItem(pendingKey,JSON.stringify(pending));blocked=false}catch{blocked=true}
 report();
}
function report(){
 const n=Object.keys(book).length,p=Object.keys(pending).length;
 status.textContent=n+' saved draft decision'+(n===1?'':'s')+'. '+(p?p+' unfinished edit'+(p===1?'':'s')+' kept separately. ':'')+(blocked?'Browser storage is unavailable. Export before leaving.':'Stored only in this browser. Not submitted.');
 undoBtn.hidden=!undo;
}
const dictionary=new Map();
function spec(m,o,t,i){
 const z=outs[o], isR=m==='rob', isM=m==='robme', overallRow=isM?i===2:i===5;
 const name=(isR?rn:isM?meDomains:gn)[i];
 const [hint,reason]=isR?robAdvice(t,o,i):isM?meAdvice(o,i):gradeAdvice(o,i);
 const [url,lab]=isR?source(t,o,i):isM?(i===0?[z.plot,'Contributing trials and exact aggregate results']:i===1?['search-two-sources.html','Screening coverage and linked trial identifiers']:['https://methods.cochrane.org/bias/resources/rob-me','Official synthesis-level ROB-ME tool']):gradeEvidence(o,i);
 const id=isR?z.ids[tr.indexOf(t)]:null;
 const choices=isR?rob:isM?(overallRow?['Low risk of bias','Some concerns','High risk of bias','Not judged']:['No issue demonstrated','Potentially missing evidence','Not enough information','Not judged']):overallRow?overall:grade;
 return {m,o,t,z,isR,isM,overallRow,name,hint,reason,url,lab,id,choices,k:[m,o,isR?t:'all',i].join('|'),framework:isR?'RoB 2':isM?'ROB-ME':'GRADE',code:(isR?'R':isM?'ME':'G')+(overallRow?'–Overall':i+1)};
}
for(const o of Object.keys(outs))for(const m of ['rob','grade','robme']){
 if(m==='robme'&&!isPooled(o))continue;
 for(const t of (m==='rob'?tr:[null]))for(let i=0;i<(m==='robme'?3:6);i++){
  const r=spec(m,o,t,i);dictionary.set(r.k,r);
 }
}
function validDecision(x){
 if(!x||typeof x!=='object'||Array.isArray(x)||x.status!=='reviewer draft; not adjudicated'||typeof x.reason!=='string'||x.reason.length>1000||typeof x.recorded_at!=='string'||!Number.isFinite(Date.parse(x.recorded_at))||!['masked','suggestion-visible'].includes(x.mode))throw Error('Invalid decision details.');
 const q=[...dictionary.values()].find(d=>x.framework===d.framework&&x.outcome===d.z.label&&x.trial===(d.isR?d.t:null)&&x.domain===d.name);
 const oldAnchor=q&&(
  (q.url==='extraction.html#rob2'&&x.source==='extraction.html#certainty')||
  (['analysis.html#plot1','analysis.html#plot2'].includes(q.url)&&x.source==='analysis.html#plot0')
 );
 if(!q||!q.choices.includes(x.decision)||(!oldAnchor&&x.source!==q.url)||x.extraction_id!==q.id)throw Error('Decision does not match this release or source.');
 if((q.overallRow||x.mode==='masked'||x.decision!==q.hint)&&!x.reason.trim())throw Error('A required rationale is missing.');
 if(x.entry_method!==undefined&&!['manual','used-ai-suggestion'].includes(x.entry_method))throw Error('Invalid decision provenance.');
 if(x.entry_method==='used-ai-suggestion'&&(x.mode!=='suggestion-visible'||x.decision!==q.hint||q.isM||q.overallRow))throw Error('AI suggestion provenance does not match this decision.');
 return [q.k,{framework:q.framework,outcome:q.z.label,trial:q.isR?q.t:null,domain:q.name,decision:x.decision,reason:x.reason,source:oldAnchor?x.source:q.url,extraction_id:q.id,mode:x.mode,recorded_at:x.recorded_at,status:'reviewer draft; not adjudicated',...(x.entry_method?{entry_method:x.entry_method}:{})}];
}
function validPending(k,x){
 const q=dictionary.get(k);
 if(!q||!x||typeof x!=='object'||Array.isArray(x)||typeof x.decision!=='string'||(x.decision&&!q.choices.includes(x.decision))||typeof x.reason!=='string'||x.reason.length>1000||!['masked','suggestion-visible'].includes(x.mode))throw Error('Unfinished edit does not match this release.');
 return {decision:x.decision,reason:x.reason,mode:x.mode};
}
input.addEventListener('change',async()=>{
 const ordinal=++importEpoch;importPlan=null;restore.disabled=true;restoreNote.textContent='';
 const file=input.files?.[0];if(!file)return;
 try{
  if(file.size>300000)throw Error('File exceeds the draft format limit.');
  const data=JSON.parse(await file.text());
  if(ordinal!==importEpoch)return;
  if(data?.version!==version||data.independent_signoff!==false||!Array.isArray(data.decisions)||data.decisions.length>dictionary.size)throw Error('This is not a matching M-TEER draft backup.');
  const decoded=new Map();for(const x of data.decisions){const [k,v]=validDecision(x);if(decoded.has(k))throw Error('Duplicate decision in the backup.');decoded.set(k,v);}
  const edits=new Map();if(data.pending_edits!==undefined){
   if(!data.pending_edits||typeof data.pending_edits!=='object'||Array.isArray(data.pending_edits)||Object.keys(data.pending_edits).length>dictionary.size)throw Error('Invalid unfinished edits.');
   for(const [k,x] of Object.entries(data.pending_edits))edits.set(k,validPending(k,x));
  }
  const occupied=k=>Boolean(book[k]||pending[k]);
  const add=[...decoded].filter(([k])=>!occupied(k)), edit=[...edits].filter(([k])=>!occupied(k));
  const skipped=new Set([...decoded.keys(),...edits.keys()].filter(occupied)).size;
  importPlan={add,edit};
  restore.disabled=!add.length&&!edit.length;
  restoreNote.textContent='Preview: '+add.length+' saved decisions and '+edit.length+' unfinished edits can be restored. '+skipped+' existing entries will be kept unchanged.';
 }catch(e){if(ordinal===importEpoch)restoreNote.textContent='Nothing imported. '+(e instanceof SyntaxError?'The file is not valid JSON.':e.message)}
});
restore.addEventListener('click',()=>{
 if(!importPlan)return;
 const occupied=new Set([...Object.keys(book),...Object.keys(pending)]);let n=0,p=0;
 for(const [k,v] of importPlan.add)if(!occupied.has(k)){book[k]=v;n++}
 for(const [k,v] of importPlan.edit)if(!occupied.has(k)){pending[k]=v;p++}
 importPlan=null;restore.disabled=true;input.value='';flush();render();
 restoreNote.textContent='Restored '+n+' saved decisions and '+p+' unfinished edits. No existing entry was overwritten.';
});
undoBtn.addEventListener('click',()=>{
 if(!undo)return;
 const {k,previous,draft}=undo;
 if(book[k]||pending[k]){restoreNote.textContent='Undo skipped: this field has a newer draft.';undo=null;report();return}
 if(previous)book[k]=previous;if(draft)pending[k]=draft;undo=null;flush();render();
});
function loadAnchor(){
 const cut=location.hash;
 const modes={'#rob2':'rob','#grade':'grade','#rob-me':'robme'};
 if(!modes[cut])return;
 const radio=root.querySelector('input[name=certmode][value="'+modes[cut]+'"]');
 if(radio)radio.checked=true;
 requestAnimationFrame(()=>root.scrollIntoView({block:'start'}));
}
mask.checked=true;
function render(){
 const m=mode(),o=outcome.value,t=trial.value,z=outs[o],isR=m==='rob',isM=m==='robme';
 el('certTrialWrap').hidden=!isR;
 el('certSummary').textContent=isM?(isPooled(o)?'ROB-ME: review missing evidence for this quantitative synthesis. '+z.summary:'ROB-ME is not implemented for this trial-only outcome in this workspace.'):((isR?t+' · effect of assignment. ':'Across the eligible randomized evidence. ')+z.summary);
 el('certRows').replaceChildren();
 if(isM&&!isPooled(o)){report();return;}
 (isR?rn:isM?meDomains:gn).forEach((name,i)=>{
  const q=dictionary.get([m,o,isR?t:'all',i].join('|')), {k,code,hint,reason,url,lab,id,choices,overallRow}=q;
  const previous=book[k], draft=pending[k];
  const row=document.createElement('article');row.className='certrow';
  row.innerHTML='<div class="certcard"><span class="certchip">'+code+'</span> <strong>'+enc(name)+'</strong>'+(mask.checked?'':'<p><strong>AI suggestion:</strong> '+enc(hint)+'</p>')+'<div class="certchoice"><label>My judgement<select aria-label="My judgement: '+enc(name)+'"><option value="">Choose…</option>'+choices.map(opt).join('')+'</select></label>'+((mask.checked||isM||overallRow)?'':'<button type="button" class="certuse" aria-label="Use AI suggestion for '+enc(name)+'">Use suggestion</button>')+'</div><label class="cert-choice">Reason <span class="certReasonHelp">(required for independent, changed or overall judgements)</span><input type="text" aria-label="Reason: '+enc(name)+'" maxlength="1000"></label><button type="button" class="certclear" aria-label="Clear '+enc(name)+' draft">Clear this draft</button><p class="certedit" aria-live="polite"></p></div><div class="certwire" aria-hidden="true"></div><div class="certcard"><span class="certchip">'+code+' · EVIDENCE</span><p>'+enc(mask.checked?'Read the linked evidence before making your independent judgement.':reason)+'</p><a href="'+enc(url)+'" target="_blank" rel="noopener">'+enc(lab)+' ↗</a>'+(id?'<br><a href="extraction.html#'+id+'" target="_blank" rel="noopener">Open source field '+id+' ↗</a>':'')+'</div>';
  const sel=row.querySelector('select'),why=row.querySelector('input'),use=row.querySelector('.certuse'),clear=row.querySelector('.certclear'),note=row.querySelector('.certedit');
  sel.value=draft?.decision??previous?.decision??'';why.value=draft?.reason??previous?.reason??'';
  function show(){
   const edit=pending[k], saved=book[k];clear.hidden=!(edit||saved);
   if(edit)note.textContent='Unfinished edit. '+(saved?'Last valid judgement kept: '+saved.decision+'. ':'')+(edit.decision?'Add a reason to save.':'Choose a judgement to save, or explicitly clear this draft.');
   else note.textContent=saved?'Draft saved'+(saved.mode==='suggestion-visible'?' · AI suggestions visible.': ' · independent view.')+(saved.source!==url?' Source route updated; recheck the linked evidence.':''):'';
  }
  const persist=(method='manual')=>{
   const value=sel.value, text=why.value.trim(), prior=pending[k]??book[k];
   const origin=prior?.mode==='suggestion-visible'||!mask.checked?'suggestion-visible':'masked';
   if(!value||((value!==hint||origin==='masked'||overallRow)&&!text)){
    if(value||why.value||book[k])pending[k]={decision:value,reason:why.value,mode:origin};else delete pending[k];
    if(value)sel.setAttribute('aria-invalid','true');else sel.removeAttribute('aria-invalid');
   }else{
    sel.removeAttribute('aria-invalid'); delete pending[k];
    book[k]={framework:q.framework,outcome:z.label,trial:isR?t:null,domain:name,decision:value,reason:text,source:url,extraction_id:id,mode:origin,entry_method:method,recorded_at:new Date().toISOString(),status:'reviewer draft; not adjudicated'};
   }
   flush();show();
  };
  sel.addEventListener('change',()=>persist());why.addEventListener('input',()=>persist());
  if(use)use.addEventListener('click',()=>{sel.value=hint;why.value=reason;persist('used-ai-suggestion')});
  clear.addEventListener('click',()=>{undo={k,previous:book[k],draft:pending[k]};delete book[k];delete pending[k];flush();sel.value='';why.value='';sel.removeAttribute('aria-invalid');show();sel.focus()});
  show();el('certRows').append(row);
 });report();
}
root.querySelectorAll('input[name=certmode]').forEach(x=>x.addEventListener('change',render));
[outcome,trial,mask].forEach(x=>x.addEventListener('change',render));
window.addEventListener('hashchange',()=>{if(['#rob2','#grade','#rob-me'].includes(location.hash)){loadAnchor();render()}});
el('certExport').addEventListener('click',()=>{
 const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify({version,independent_signoff:false,decisions:Object.values(book),pending_edits:pending},null,2)],{type:'application/json'}));
 a.download='mteer-draft-bias-certainty.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
loadAnchor();render();
})();
