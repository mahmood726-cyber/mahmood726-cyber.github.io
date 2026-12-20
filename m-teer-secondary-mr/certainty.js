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
const pendingKey=key+':pending', exposureKey=key+':suggestions-shown';
const exposureVersion='rendered-card-v1', shown=new Set();
let pending={}, undo=null;
try{const p=JSON.parse(localStorage.getItem(pendingKey)||'{}');if(p&&typeof p==='object'&&!Array.isArray(p))pending=p;}catch{blocked=true}
if(!book||typeof book!=='object'||Array.isArray(book))book={};
const panel=document.createElement('div');panel.className='psx-box';
panel.innerHTML='<p><strong>Protect your draft:</strong> Use one active review tab and export before switching devices. Restore a portable backup here. Existing decisions will not be overwritten. Hiding suggestions again does not erase recorded exposure. This worksheet records what it showed, not whether a review was independent; older hidden-mode drafts have unknown prior exposure.</p><label>Restore from JSON <input type="file" accept=".json,application/json"></label> <button type="button" class="certRestore" disabled>Restore previewed decisions</button> <button type="button" class="certUndo" hidden>Undo last clear</button><p class="certRestoreStatus" role="status"></p>';
el('certExport').after(panel);
const input=panel.querySelector('input'), restore=panel.querySelector('.certRestore'), undoBtn=panel.querySelector('.certUndo'), restoreNote=panel.querySelector('.certRestoreStatus');
let importPlan=null, importEpoch=0;
function flush(){
 try{const stored=readShown();for(const k of stored)shown.add(k);localStorage.setItem(exposureKey,JSON.stringify([...shown].sort()));localStorage.setItem(key,JSON.stringify(book));localStorage.setItem(pendingKey,JSON.stringify(pending));blocked=false}catch{blocked=true}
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
function parseShown(v){
 if(!Array.isArray(v)||v.length>dictionary.size||v.some(k=>typeof k!=='string'||!dictionary.has(k))||new Set(v).size!==v.length)throw Error('Invalid recorded suggestion exposure.');
 return v;
}
function readShown(){return parseShown(JSON.parse(localStorage.getItem(exposureKey)||'[]'));}
function mergeShown(){try{for(const k of readShown())shown.add(k);}catch{blocked=true}}
function recordedMode(k){
 mergeShown();
 return shown.has(k)||book[k]?.mode==='suggestion-visible'||pending[k]?.mode==='suggestion-visible'||!mask.checked?'suggestion-visible':'masked';
}
mergeShown();
for(const k of dictionary.keys())if(book[k]?.mode==='suggestion-visible'||pending[k]?.mode==='suggestion-visible')shown.add(k);
function validDecision(x){
 if(!x||typeof x!=='object'||Array.isArray(x)||x.status!=='reviewer draft; not adjudicated'||typeof x.reason!=='string'||x.reason.length>1000||typeof x.recorded_at!=='string'||!Number.isFinite(Date.parse(x.recorded_at))||!['masked','suggestion-visible'].includes(x.mode))throw Error('Invalid decision details.');
 const q=[...dictionary.values()].find(d=>x.framework===d.framework&&x.outcome===d.z.label&&x.trial===(d.isR?d.t:null)&&x.domain===d.name);
 const oldAnchor=q&&(
  (q.url==='extraction.html#rob2'&&x.source==='extraction.html#certainty')||
  (['analysis.html#plot1','analysis.html#plot2'].includes(q.url)&&x.source==='analysis.html#plot0')
 );
 if(!q||!q.choices.includes(x.decision)||(!oldAnchor&&x.source!==q.url)||x.extraction_id!==q.id)throw Error('Decision does not match this release or source.');
 if((q.overallRow||x.mode==='masked'||x.decision!==q.hint)&&!x.reason.trim())throw Error('A required rationale is missing.');
 if(x.exposure_tracking!==undefined&&x.exposure_tracking!==exposureVersion)throw Error('Invalid suggestion exposure provenance.');
 if(x.entry_method!==undefined&&!['manual','used-ai-suggestion'].includes(x.entry_method))throw Error('Invalid decision provenance.');
 if(x.entry_method==='used-ai-suggestion'&&(x.mode!=='suggestion-visible'||x.decision!==q.hint||q.isM||q.overallRow))throw Error('AI suggestion provenance does not match this decision.');
 return [q.k,{framework:q.framework,outcome:q.z.label,trial:q.isR?q.t:null,domain:q.name,decision:x.decision,reason:x.reason,source:oldAnchor?x.source:q.url,extraction_id:q.id,mode:x.mode,recorded_at:x.recorded_at,status:'reviewer draft; not adjudicated',...(x.entry_method?{entry_method:x.entry_method}:{}),...(x.exposure_tracking?{exposure_tracking:x.exposure_tracking}:{})}];
}
function validPending(k,x){
 const q=dictionary.get(k);
 if(!q||!x||typeof x!=='object'||Array.isArray(x)||typeof x.decision!=='string'||(x.decision&&!q.choices.includes(x.decision))||typeof x.reason!=='string'||x.reason.length>1000||!['masked','suggestion-visible'].includes(x.mode))throw Error('Unfinished edit does not match this release.');
 if(x.exposure_tracking!==undefined&&x.exposure_tracking!==exposureVersion)throw Error('Unfinished edit has invalid exposure provenance.');
 return {decision:x.decision,reason:x.reason,mode:x.mode,...(x.exposure_tracking?{exposure_tracking:x.exposure_tracking}:{})};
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
  const importedShown=new Set(data.suggestions_shown===undefined?[]:parseShown(data.suggestions_shown));
  for(const [k,v] of [...decoded,...edits])if(v.mode==='suggestion-visible')importedShown.add(k);
  const exposure=[...importedShown].filter(k=>!shown.has(k));
  importPlan={add,edit,exposure};
  restore.disabled=!add.length&&!edit.length&&!exposure.length;
  restoreNote.textContent='Preview: '+add.length+' saved decisions and '+edit.length+' unfinished edits can be restored. '+skipped+' existing entries will be kept unchanged.'+(exposure.length?' Recorded suggestion exposure is available for '+exposure.length+' additional card(s).':'');
 }catch(e){if(ordinal===importEpoch)restoreNote.textContent='Nothing imported. '+(e instanceof SyntaxError?'The file is not valid JSON.':e.message)}
});
restore.addEventListener('click',()=>{
 if(!importPlan)return;
 const occupied=new Set([...Object.keys(book),...Object.keys(pending)]);let n=0,p=0;
 for(const [k,v] of importPlan.add)if(!occupied.has(k)){book[k]=v;n++}
 for(const [k,v] of importPlan.edit)if(!occupied.has(k)){pending[k]=v;p++}
 for(const k of importPlan.exposure)shown.add(k);
 const addedExposure=importPlan.exposure.length;
 importPlan=null;restore.disabled=true;input.value='';flush();render();
 restoreNote.textContent='Restored '+n+' saved decisions and '+p+' unfinished edits. No existing entry was overwritten.'+(addedExposure?' Restored recorded suggestion exposure for '+addedExposure+' additional card(s).':'');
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
 mergeShown();
 let exposureChanged=false;
 if(isM&&!isPooled(o)){report();return;}
 (isR?rn:isM?meDomains:gn).forEach((name,i)=>{
  const q=dictionary.get([m,o,isR?t:'all',i].join('|')), {k,code,hint,reason,url,lab,id,choices,overallRow}=q;
  const previous=book[k], draft=pending[k];
  if(!mask.checked&&!shown.has(k)){shown.add(k);exposureChanged=true;}
  const proof=isR&&t==='COAPT'&&i===0?"<figure style=\"margin:.6rem 0\"><figcaption><strong>R1a · Marked original FDA screenshot, page 6</strong></figcaption><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"311\" height=\"66\" style=\"display:block;max-width:100%;height:auto\" viewBox=\"0 0 311 66\" role=\"img\" aria-label=\"Prospective randomized one to one. Marked original FDA crop, page 6.\"><text x=\"4\" y=\"13\" fill=\"#245169\" font-family=\"system-ui\" font-size=\"12\" font-weight=\"700\">R1a · 1:1 randomization</text><image href=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAbEAAAAnCAIAAAAO+uEMAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAUUUlEQVR4nO1da1hVRRc+loqZlzSLvKGIFUphRt7SQAUzlepJs1JL08pL3gjxgmmPSqFYWiqEPVlkloX3SjGNx9SSFC0kFLFAw6xUvIdapJ7v/c76XMw3+3LO3ufgAdvvL87M2rPXzKx5Z625bGx2CxYsWLBwBTZvK2DBggUL5QgWJ1qwYMFCKSxOtGDBgoVSWJxowYIFC6WwONGCBQsWSmFxogULFiyUwuJECxYsWCiFxYleQ3Z2dkxMzMqVK72tyDWLo0ePJicn79+/39uKaKI824CnWu/w4cP6ApcuXdq9e7ebb/FgmRYnegfFxcV16tSxOfDVV195W51rB5cvX87KykpISAgNDb3uuuvKc/OWQxvwbOudP39+9OjRI0eO1HldampqixYt7r//ftNv8XiZFid6BwcPHrRdQWJiorfVuXZw6NCh6Ojonj17cvOWE7pRohzagAdbr6CgIDg4+LXXXlPNBXOtWLHirrvuord4hBM9VabFiV7Ds88+i56D3Rw/ftzbulyDaNq0aTnnRHs5tgE3Ww+EWL9+/fj4eNXcVatWRUREhIeHV65c2VOc6MEyLU4sWyQlJf39999auRcuXLiayvyr0KFDh/LPifbyagPutB6cTT8/v8jISC2B9PT0S5cu4Y9XXnnFU5zowTItTixD/PDDD1WqVPnzzz+9rci/ERgSFYITyydMt94///wTEhJSrVq1gwcPOhX+9NNPPRg7e6pMixPLCqdOnWrevDn6xuJEr8DiRHdguvXITYuLi3NFePny5R7nRPfLtDixTFBSUtK9e3fqG4sTvQKLE92Budbbu3fv9ddfX7VqVTgErshXDE7Mzs7+5JNP6O/Tp09/8MEHkydPnjZt2rp16+AVa5Wyf//+jz76iP4uKCiIj4+fPn36oUOHlJJ79uxJSkqKjY1FsfgDjaiv32+//YaSX3755QULFnzzzTfFxcVHjx5VZRlzmtsd/JWZmfnuu+9OnDjxjTfeQMCrrxLVNzExEfKzZs1asWIFXifm4mdkZCTv3G3dunWnA/n5+VI5Fy9e/PLLLzMyMjgFxrRTAemMGNpQzFUuSJmokSH89ddfiFB+/vlnu+MgGP6eNGlSamqqUnLfvn1LliyZMWMGBNBiP/30k06xu3btWrRoEf2NYtFxU6ZMSUhI2Lx5s1OVduzYMWfOHLzl/fffJ8VcGdVGrRH64y3885dffnnzzTfHjx8/b968P/74Q5SEya1du/bVV1/FQEhLS9NZU1baAAGtobQECRgdygJN9L651lNi0KBBeOSRRx5xUd51/sKYgoYpKSlorrIu83+cCP6aO3du69atUdaDDz6IFHDQDTfcYBOAXOn45cmTJ9H0HTt2ZA2WLVtWpUoVkr/zzjtFYVh2SEhIjRo10GRwsAcPHoy/IdamTRuQnarSr7/+eu3atUeNGrVq1SqoDs8Ls1D16tW/++47ljGnOQNdfvvttzdq1Kh9+/a+vr4k37dv3zNnzqjK//77708++SQ079atG2xuwIABkMfPCRMmcMved999UJLfXv0K8CCXAyscPXr0rbfeCgGMK7E6UVFRlSpV4sd79OgBdhB1gOHefffdlBsdHS0xstEaGQJaHt1Bp+rwIkxODzzwAKsKcmRJTFFoorp162JaglXMnj2bKjtkyBBxirp8+TLoAC0JnZF777332h3uxj333CP2YP/+/UHEqirt3r0bduXj44PXYe586qmnbrzxxjFjxqAXdEa1IWvEK0DrZGNwgpBy9uxZdB+d4CPA5DZt2kTymJtvu+02Uf+IiAjlRK5lA9Qs9CBeUb9+fT8BGBFcLCZ+qUyjvW+u9VSBoUFjX5w29OE6fxHJANCtrMv8LydiMgF/cUODWV566SWwT1hY2BNPPNGgQQPOQk/n5eXRk3FxcUFBQTx6ocHXX39900038fkgNDRbP3wESDZr1owfB44cOQITpI5PTk6WNF68eDGy3nrrLTHx+eefRyJeRD/Nac5AW9xyyy3c6zBEDF2SDwgIgEMqya9cubJWrVrQGd3PiS+88AKPW1GYB4w0GOA6hYeHw2pZN2k8AJixOTc3N9euwLfffous5557zs0auQ64SF27dr355ptZsQ0bNmAgobuJTQC4RST8/fffwxKQgmHPJaD90TVIxNjjxPT0dJAsDINKACeuX78enDtw4EDMiEOHDuWjFehrpVbQAWZWr169rKwsToRbjcqynspRbcgaUZeRI0fyPiw4ER4cyoexgShhpWBVygK7nT9/ftiwYbDJmTNnghlhvazJuHHjuEynNoAJAIkga2kmwM/AwEB6pEuXLuhfMddo75trPS2gsvSIloujhIv8Ra1BAOOXdZmlsTPvYVerVg0dhriAs+AM8vOSY4zohtJhB3gKEQT1BPho6tSpJPP555+TjNKNP3bsGM2oMEQYn5hFFiOqYXe4u3A9EGuIieY0x2yGRGXEFxoaSvLDhw8X0+FZYBrEQJJiVVgAv+LAgQOcrsWJBMSG7AopObG4uJjZB6NO+TgCUpQvbe0ZrZEJoP2ZATt37jx//nwkItrq1KlTcHAwx/i9evUiGck9adu2LRIxbqXVjI0bN5I8CochwcfkrKVLl1IWvB6JAjAzkT++fft2SU+kaI1qc9Z46tQpnv7hCmzZsoWzoBUzZosWLRA6iJEyRgTNBKAeKYLWsQG0m7+/v1RfuzBZwptzs/fNtZ4OeG6QlhF04LpPBy+HJMeOHevxMuFIiemlnIj4lCTgqyuXPzBpczPt3LmT07/44gtOz8nJUb4YfEz+GiJfVc3i4+PpcdgHh5+Y0yhRChvtDlfxs88+E1NMaH78+HEMP8gr9Vm4cCEJw5R5asUYpk1kZbQiWjbmf07X50QAUaTqeCBMnz6dchF2KXPRmI8++qiYYrRGpgFXjkrr06ePlgx76NKa8mOPPaZsKLvDCaV0VAHEJGahefkCnDTY4CYjERGQqg4NGzZUjmpz1khgNZQXaRcsWEBZMJKSkhIpl5cXJJ61a9sAGgGBjiSMx4lebYp7LyZ630Tr6QD0Te0Dv0FJ5Vpwnb/OnTv33nvvYaQ7LdxomWvWrJHKLOVEZjdalVM+zwsZMTExnI4mo0TEUKovphDYJgRWEhCzcHzEPlFRUREXKw3jjIwMRI5iignNExISbI6luoMKrF271nYFaF+xFuhv1e2a/Px8REarV68WE51y4osvvqjDiWgBxDUkUFBQIGYdPnwYPktaWpqYaLRGpsGr7zpfLsCIRSAZFRUlpffu3Zue3bZtm5jOt9zwlLK0Vq1aUa64jrx3715qYYQC+nqKo9qcNRJo4Q9QnrzDJK0zDh9//HHKRUdIWVo2gFEqze6gWnjiJAwHRxrGRnvfXOvpACRO8nC0XZEnlPd9Z31mAUaMGEECoofCnKilAaY7EuCNaSX42AqshxN5XbJJkyaId3TqYELzLl262FwAnDWSx4P4eccdd+ioIcFNTrRf2cUDJk6cKKZjPPv5+dGpfYbRGpmG6TMucK94a0jaStbnRNU3jhkzhhJ5cdmVp0xbo12XE6EDZamOAnYGeVed4dQGGBw3IOAVl2gIRnvfXOvpAI4/yTdt2tQVeUKF50R2wlu2bMmJTjkRPEICK1as0FJi5MiRJBMUFMSJ6C2esYGHHnpI6ySHCc1r1qxpc3DNBV2wV0ire9BBqwpKuM+Ju3btIgGMRjEiCwgImDFjhiRstEamYXS0IFyFw9WhQ4fIyEj2+KShaIITuSjJidZ/yrQ12j3BiQixpSwXOTEnJ4ePcygLsRvvfXOtpwPa9AMCAwNdkSdUeE5ct24dCTRs2JATnXJi3bp1SUDaQRZBnr/NsSAopsPtF0/VwCxiY2OVK4ZGNectJ/iPWiqJAB+RfLt27VyRJ7jPiQDthIpjeMuWLShZOphmtEbuwPXRcubMmWnTpvn6+sIrKSwstAuxs/ucSCwAaJ2yUn3KHWv0FidevHgxJCSExEJDQ5ULaiZ631zr6SAjI4PkDcVSFZ4T2W3BJMOJTjmRD2pFR0drKfHxxx+TjHKSwTzWtWtXmwC8XVprN6o5xir9DA8P11JJxIkTJ0ge3qIr8gSPcOKHH35IMt26daOUgQMHPvzww5KY0Rq5AxdHC0gcJIJICo3PiZ7ixEuXLrE9iIuMTvV0xxq9xYmzZs0iGfgHqm6d0d433Xo64F0yPz8/V+QJFZ4T09LSSKBfv36c6JQT6aSrzXFwVEuJRYsWkYzWbuDSpUsbN27MHRkcHCzuCZrQnE7P+fj4uHKSGe/iVx85csSpPMEjnAgXoF69eiR24MCBs2fPVq9eXbkXb7RG7sCV0TJ//nwaw9JRBA/6icxuy5Ytc11Pd6zRK5yYl5fHW23z5s3T0tlo75trPR2cPHmS5A35DRWeE3lVTtyrcsqJo0aN4sZSHlMg8Prx7NmzKeX06dPiETC745u9w4YNY24SN3lNaM7H9FNSUlQfIYwdO5aOhtBBHNv/n7yVAOoULcwjnAhMnDiRxGJjY6E/5gZpd8VcjUzD6WjJzc2tWrWqTe2Olwc5kY/daR1YU33KnDUSrj4noqP55GOnTp10jqEY7X1zracD6MYnarUaVokKz4l0h6RBgwagJ050yomZmZlMZNK5QgbiQeTWrFmTg2KYXVhYmFIyJiaGihI/vGFCc3oj0KhRIzhfqk8hhuLbeLxzXa1atV9//VVVfvz48e+88w7/5KNkWvfhXeTEwsJColdfX982bdpobRwbrZFpOB0tfMRvwoQJUhZt33uEE4cPH06JtWrVUp11VJ8yZ42Eq8+JfDMEHjddQ5aA3qQJ0mjvm2s9ffCevnTPQgcVhhN56UoEHDc69S4daHLKifYrlATATVDmoktoxVdc9obZgVNOnDghCSN+pKKWLFnijuZZWVk8NsCkxcXF0lMwIBgi73SDB8GGJO/n56c8tTt16lRE9OKuLse8qtZsFy4Fqt5aE8E3BECOWoviRmsEpKamDho0CBSmFNaB09HCR4ikr4rClWjRogVlpaeni1n6nNiuXTvlG/mEnc1xB056BO+iC9RK7jNhjQRXOLF9+/bKMnU4UccGCgoKeINRdUcIxsafFDDa+6ZbTwe85qAVjysBC3TKHoSjR49OmTIFM4fWtXcTZaIREHqOHj1aGs4qnFijRg3xPi8hKirKpljIswt3SAICArTeDWojgkA3KNfC6J5Jq1atxJJpkEh3buxX7rf4+PiIFyTMaY45k82oWbNmiYmJO3bs+PHHH1euXNmjR49KlSpJYcjkyZNZHiSLpkTdN2zYkJycHBISgoGEZ0V5vtzCBr3RARbgSx3i/V9V8NU3nW8XG63Rpk2bWBj6O/3cCIPPGGod8Zs2bRqXzN2N0UjfzqB0mp+Y33lIw06UBfr7+6uOT2Y3QDychLqMGzeOs/r27XvkyBH2hkxYI4HX9ZTfN1q9ejU3u1J/PrM9d+5cKUvLBsBKnTt3pqyOHTuqrpa8/fbbrVu35p9G7dlc6+mgqKiInA+df0olAQ1Cb6Fvf+iAF4KVd/zNlYlq8qJq1apVxYv5KpxYuXLlxo0bg+ypJ0BDRCstW7aUogn03ODBg+kpNLp4508CjL5+/fo2B5uIC4ULFy7Eg9Be2rsgToSrCN4R0xGfIj0pKUlMNKG53fEVMl4llACVlLHMhQsX2AOSgABEcnzsjpPV3OLwFDAw0K88gSPA4XMhiIj1jw2inelgHWqqI2aoRhyXEaR21sL+/fv5oBy8V9UVLtAf0wfeC36BVmgEjNK4uDhKr127dlhYGHtVtCdDkLZWc3JyOEuaI8Fu4eHhnBsUFDRixAgM9cDAQKTzMSabY9kElsYPGrVGu+ODQFya8k7x2LFjOXfPnj1iVklJSZMmTShLOgSuYwOYaCkdJo1XFwkoLCxECgYC/L5evXrxI0bt2XTr6YDIFLOmK8JoGV4GRUfo/MtT8XsNqKNHyjx+/LjYROJZDvX1RAwY+rwVfSGjTp06kyZNEpcR7Q6/iT9nQsBogSOj9Z+6Tp48CZumS5HQG92J6Rpx6Jw5c5SLsuBEX1/f0NBQGE1ERATeDs8ZEyZMWemZG9VcbJehQ4dyUEzo3r275PGJQIAgfhsG1tavXz/VS++I2fljREDPnj3p/xBt3boVj/B3nAjQ9umnn5a++iUC/gvcJVV/wVyNQD3i509mzpypX3J2djY6gjZPGGDqZ555Rlk4GJZHu82xpkGfJjxw4AC7im3btsUwxjwKbhU/uoUJBi7Pvn37wBEDBgygHVUGTEKMoNEg8HHEL7PBCDG2z507h9AJzAu3AoGtst1ct0b0V//+/Vltm2N1r0+fPnS1EdMzO3SsP9Qm/wAeA/+zJwJMAgapbwOouPg6HaCvzfW+m62nhWPHjlFp+tfqMUhRfelzauhozBnDhw9X/SgkOIvE+Msy7peJbmLDE49Vau6xoF0yMzPR8ZiUdL6IaRTob5gLYo21a9dKM6okxqcKMGlv27YNj+Tm5qqGeG5qDt9t8+bNy5cv3759uytHGaAbPG2UD3m8S18SmkBz9/9xOHwKFOWisOs1gk8HpwluneoXYd0Boi24YIh2pdU3WOeaNWukb0C4Ccx5YBnUd+PGjbwGvWvXLqdrTy5aY8WCUXs23XqqIA9X6zq5aaCnYEvQ07PFYhaBKYJMxXNXBvadyy0qrublAfn5+fBKEJR5WxEL1wj69u0LF7isz8l6EHCKxS9mWpz4rwamXwS2TgNnCxZcB9iwefPm7n+s8+ogJSUlMDBQXDCxOPHfCwT+vXv3HjJkiOsfvLNgwRUg+ICrKO2FlkMsXrzY39+fLuMzVDjxKtyZ9SwqrubexdChQxMTEy1CtFAWyMvLa9KkifTt23KF9evXI8xXbgeVciJ/blPr67DlFhVXc+/CYkMLZYqioqKePXvqfG7Du9Cy//8A7iYHnmwrXb8AAAAASUVORK5CYII=\" x=\"4\" y=\"34\" width=\"299\" height=\"27\"/><path d=\"M75.47 17V46.12\" stroke=\"#245169\" stroke-width=\"2\"/><circle cx=\"75.47\" cy=\"46.12\" r=\"2.2\" fill=\"none\" stroke=\"#245169\" stroke-width=\"1.5\"/><path d=\"M5 62H302\" stroke=\"#245169\" stroke-width=\"1.2\"/></svg><p>Shows reported random allocation and ratio only. The sequence method, concealment and baseline balance still need checking.</p><a href=\"https://www.accessdata.fda.gov/cdrh_docs/pdf10/P100009S028B.pdf#page=6\">Open original FDA page 6 ↗</a></figure>":'<p><strong>Inline evidence not yet attached for this judgement.</strong> Check the linked source; the judgement remains unverified.</p>';
  const row=document.createElement('article');row.className='certrow';
  row.innerHTML='<div class="certcard"><span class="certchip">'+code+'</span> <strong>'+enc(name)+'</strong>'+(mask.checked?'':'<p><strong>AI suggestion:</strong> '+enc(hint)+'</p>')+'<div class="certchoice"><label>My judgement<select aria-label="My judgement: '+enc(name)+'"><option value="">Choose…</option>'+choices.map(opt).join('')+'</select></label>'+((mask.checked||isM||overallRow)?'':'<button type="button" class="certuse" aria-label="Use AI suggestion for '+enc(name)+'">Use suggestion</button>')+'</div><label class="cert-choice">Reason <span class="certReasonHelp">(required if suggestions have not been shown, or for changed or overall judgements)</span><input type="text" aria-label="Reason: '+enc(name)+'" maxlength="1000"></label><button type="button" class="certclear" aria-label="Clear '+enc(name)+' draft">Clear this draft</button><p class="certedit" aria-live="polite"></p></div><div class="certwire" aria-hidden="true"></div><div class="certcard"><span class="certchip">'+code+' · EVIDENCE</span><p>'+enc(mask.checked?'Read the linked evidence before making your own judgement.':reason)+'</p><a href="'+enc(url)+'" target="_blank" rel="noopener">'+enc(lab)+' ↗</a>'+(id?'<br><a href="extraction.html#'+id+'" target="_blank" rel="noopener">Open source field '+id+' ↗</a>':'')+proof+'</div>';
  const sel=row.querySelector('select'),why=row.querySelector('input'),use=row.querySelector('.certuse'),clear=row.querySelector('.certclear'),note=row.querySelector('.certedit');
  sel.value=draft?.decision??previous?.decision??'';why.value=draft?.reason??previous?.reason??'';
  function show(){
   const edit=pending[k], saved=book[k];clear.hidden=!(edit||saved);
   if(edit)note.textContent='Unfinished edit. '+(saved?'Last valid judgement kept: '+saved.decision+'. ':'')+(edit.decision?'Add a reason to save.':'Choose a judgement to save, or explicitly clear this draft.');
   else if(saved)note.textContent='Draft saved'+(saved.mode==='suggestion-visible'?' · AI suggestions were shown before this entry.':saved.exposure_tracking===exposureVersion?' · No prior suggestion display recorded for this entry.':' · Older draft; prior suggestion exposure unknown.')+(saved.source!==url?' Source route updated; recheck the linked evidence.':'');
   else note.textContent=shown.has(k)?'AI suggestions have been shown for this card.':'';
  }
  const persist=(method='manual')=>{
   const value=sel.value, text=why.value.trim(), prior=pending[k]??book[k];
   const origin=recordedMode(k);
   const provenance=origin==='suggestion-visible'||!prior||prior.exposure_tracking===exposureVersion?{exposure_tracking:exposureVersion}:{};
   if(!value||((value!==hint||origin==='masked'||overallRow)&&!text)){
    if(value||why.value||book[k])pending[k]={decision:value,reason:why.value,mode:origin,...provenance};else delete pending[k];
    if(value)sel.setAttribute('aria-invalid','true');else sel.removeAttribute('aria-invalid');
   }else{
    sel.removeAttribute('aria-invalid'); delete pending[k];
    book[k]={framework:q.framework,outcome:z.label,trial:isR?t:null,domain:name,decision:value,reason:text,source:url,extraction_id:id,mode:origin,...provenance,entry_method:method,recorded_at:new Date().toISOString(),status:'reviewer draft; not adjudicated'};
   }
   flush();show();
  };
  sel.addEventListener('change',()=>persist());why.addEventListener('input',()=>persist());
  if(use)use.addEventListener('click',()=>{sel.value=hint;why.value=reason;persist('used-ai-suggestion')});
  clear.addEventListener('click',()=>{undo={k,previous:book[k],draft:pending[k]};delete book[k];delete pending[k];flush();sel.value='';why.value='';sel.removeAttribute('aria-invalid');show();sel.focus()});
  show();el('certRows').append(row);
 });if(exposureChanged)flush();else report();
}
root.querySelectorAll('input[name=certmode]').forEach(x=>x.addEventListener('change',render));
[outcome,trial,mask].forEach(x=>x.addEventListener('change',render));
window.addEventListener('hashchange',()=>{if(['#rob2','#grade','#rob-me'].includes(location.hash)){loadAnchor();render()}});
el('certExport').addEventListener('click',()=>{
 mergeShown();
 const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify({version,independent_signoff:false,suggestion_exposure_tracking:exposureVersion,suggestions_shown:[...shown].sort(),decisions:Object.values(book),pending_edits:pending},null,2)],{type:'application/json'}));
 a.download='mteer-draft-bias-certainty.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
loadAnchor();render();
})();
