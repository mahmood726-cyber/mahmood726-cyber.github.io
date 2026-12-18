(()=>{'use strict';
const root=document.getElementById('certainty');if(!root)return;
const el=id=>document.getElementById(id), outcome=el('certOutcome'), trial=el('certTrial'), mask=el('certMask'), status=el('certStatus');
const doi={COAPT:'https://doi.org/10.1056/NEJMoa1806640','MITRA-FR':'https://academic.oup.com/eurjhf/article/21/12/1619/8210726','RESHAPE-HF2':'https://doi.org/10.1056/NEJMoa2314328'};
const reg={COAPT:'NCT01626079','MITRA-FR':'NCT01920698','RESHAPE-HF2':'NCT02444338'};
const FDA='https://www.accessdata.fda.gov/cdrh_docs/pdf10/P100009S028B.pdf', JACC='https://ddd.uab.cat/pub/artpub/2024/309360/309360.pdf#page=7';
const outs={
death:{label:'All-cause death · 24 months',ids:['MTE-004','MTE-005','MTE-034'],summary:'Three trial families. Random-effects HR 0.75 (95% CI 0.40–1.43). The interval spans important benefit and harm.',plot:'analysis.html#plot0'},
first:{label:'First HF admission · 24 months',ids:['MTE-006','MTE-011','MTE-014'],summary:'Three trial families. Trial-level effects are retained because admission and censoring rules differ.',plot:'analysis.html#plot0'},
composite:{label:'Death or first HF admission · 24 months',ids:['MTE-193','MTE-012','MTE-018'],summary:'Three trial families. Exploratory HR 0.72 (95% CI 0.34–1.50). Pooling is conditional on comparable estimands.',plot:'analysis.html#plot0'},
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
 ['extraction.html#certainty','RoB 2 trial-result judgements'],
 [z.plot,'Compare study estimates and heterogeneity'],
 ['paper-studio.html#clinical-context','PICO, treatment era and outcome definitions'],
 [z.plot,'Confidence interval and absolute-risk context'],
 ['search-two-sources.html','Native search coverage and trial-to-report crosswalk'],
 ['paper-studio.html#certainty-results','Outcome-level evidence summary']
 ][i];
}
const mode=()=>root.querySelector('input[name=certmode]:checked').value;
function save(k,item){if(item)book[k]=item;else delete book[k];try{localStorage.setItem(key,JSON.stringify(book));blocked=false}catch{blocked=true}report()}
function report(){const n=Object.keys(book).length;status.textContent=n+' draft decision'+(n===1?'':'s')+' recorded here. '+(blocked?'Browser storage is unavailable; download before leaving.':'Saved on this device only.');}
function render(){
 const m=mode(),o=outcome.value,t=trial.value,z=outs[o],isR=m==='rob';el('certTrialWrap').hidden=!isR;
 const isM=m==='robme';
 el('certSummary').textContent=isM?(isPooled(o)?'ROB-ME: applies to this specific quantitative synthesis. '+z.summary:'ROB-ME is not assigned here: this page reports trial-level findings without an eligible synthesis estimate.'):((isR?t+' · effect of assignment. ':'Across the eligible randomized evidence. ')+z.summary);
 el('certRows').replaceChildren();
 if(isM&&!isPooled(o)){report();return;}
 (isR?rn:isM?meDomains:gn).forEach((name,i)=>{
  const overallRow=isM?i===2:i===5;
  const code=(isR?'R':isM?'ME':'G')+(overallRow?'–Overall':i+1), [hint,reason]=isR?robAdvice(t,o,i):isM?meAdvice(o,i):gradeAdvice(o,i), [url,lab]=isR?source(t,o,i):isM?(i===0?[z.plot,'Contributing trials and exact aggregate results']:i===1?['search-two-sources.html','Screening coverage and linked trial identifiers']:['https://methods.cochrane.org/bias/resources/rob-me','Official synthesis-level ROB-ME tool']):gradeEvidence(o,i);
  const id=isR?z.ids[tr.indexOf(t)]:null,k=[m,o,isR?t:'all',i].join('|'),previous=book[k], choices=isR?rob:isM?(overallRow?['Low risk of bias','Some concerns','High risk of bias','Not judged']:['No issue demonstrated','Potentially missing evidence','Not enough information','Not judged']):overallRow?overall:grade;
  const row=document.createElement('article');row.className='certrow';
  row.innerHTML='<div class="certcard"><span class="certchip">'+code+'</span> <strong>'+enc(name)+'</strong>'+(mask.checked?'':'<p><strong>AI suggestion:</strong> '+enc(hint)+'</p>')+'<div class="certchoice"><label>My judgement<select aria-label="My judgement: '+enc(name)+'"><option value="">Choose…</option>'+choices.map(opt).join('')+'</select></label>'+((mask.checked||isM)?'':'<button type="button" class="certuse" aria-label="Use AI suggestion for '+enc(name)+'">Use suggestion</button>')+'</div><label class="cert-choice">Reason <span class="certReasonHelp">(required when changing a suggestion or rating the overall outcome)</span><input type="text" aria-label="Reason: '+enc(name)+'" maxlength="1000"></label></div><div class="certwire" aria-hidden="true"></div><div class="certcard"><span class="certchip">'+code+' · EVIDENCE</span><p>'+enc(mask.checked?'Read the linked evidence before making your independent judgement.':reason)+'</p><a href="'+enc(url)+'" target="_blank" rel="noopener">'+enc(lab)+' ↗</a>'+(id?'<br><a href="extraction.html#'+id+'" target="_blank" rel="noopener">Open source field '+id+' ↗</a>':'')+'</div>';
  const sel=row.querySelector('select'), why=row.querySelector('input'), use=row.querySelector('.certuse');
  sel.value=previous?.decision||'';why.value=previous?.reason||'';
  const persist=()=>{if(!sel.value){sel.removeAttribute('aria-invalid');save(k,null);return}if(((sel.value!==hint&&!mask.checked)||mask.checked||overallRow)&&!why.value.trim()){sel.setAttribute('aria-invalid','true');delete book[k];try{localStorage.setItem(key,JSON.stringify(book))}catch{blocked=true}status.textContent='Add a reason to save '+code+'.';return}sel.removeAttribute('aria-invalid');save(k,{framework:isR?'RoB 2':isM?'ROB-ME':'GRADE',outcome:z.label,trial:isR?t:null,domain:name,decision:sel.value,reason:why.value.trim(),source:url,extraction_id:id,mode:mask.checked?'masked':'suggestion-visible',recorded_at:new Date().toISOString(),status:'reviewer draft; not adjudicated'});};
  sel.addEventListener('change',persist);why.addEventListener('change',persist);
  if(use){use.disabled=overallRow||isM; if(overallRow||isM)use.title='Overall needs an independent judgement and reason';use.addEventListener('click',()=>{sel.value=hint;why.value=reason;persist()})}
  el('certRows').append(row)
 });report();
}
root.querySelectorAll('input[name=certmode]').forEach(x=>x.addEventListener('change',render));[outcome,trial,mask].forEach(x=>x.addEventListener('change',render));
el('certExport').addEventListener('click',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version,independent_signoff:false,decisions:Object.values(book)},null,2)],{type:'application/json'}));a.download='mteer-draft-bias-certainty.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)});
render();
})();
