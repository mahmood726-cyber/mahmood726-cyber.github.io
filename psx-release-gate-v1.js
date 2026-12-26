'use strict';
// Declarative gate for a supplied, adjudicated evidence manifest. This checks recorded
// attestations; it does NOT inspect screenshot pixels, infer a human judgement, authenticate
// receipts, or establish full publication readiness.
(function(global){
const text=x=>typeof x==='string'&&x.trim().length>0;
const objects=x=>Array.isArray(x)&&x.every(y=>y!==null&&typeof y==='object');
function evaluate(manifest){
 const result={source_marks:{complete:false,holds:[]},calculated_exhibits:{complete:false,holds:[]},judgments:{complete:false,holds:[]},ready_for_additional_release_checks:false};
 const sections=[['source_marks','source_fields'],['calculated_exhibits','exhibits'],['judgments','ratings']];
 for(const [key,list] of sections){
  const out=result[key],items=manifest?.[list],required=manifest?.required?.[list];
  if(!Array.isArray(required)||!required.length||required.some(x=>!text(x))||new Set(required).size!==required.length||!objects(items)){out.holds.push('Missing or invalid exact expected '+list+' inventory');continue;}
  const map=new Map();
  for(const item of items){if(!text(item.id)||map.has(item.id)||!required.includes(item.id)){out.holds.push('Unknown or duplicate '+list+' ID');continue;}map.set(item.id,item);}
  for(const id of required){
   const x=map.get(id);if(!x){out.holds.push(id+': required item missing');continue;}
   function check(ok,reason){if(!ok)out.holds.push(id+': '+reason)}
   if(key==='source_marks'){
    check(text(x.locator)&&text(x.qa_receipt),'Exact source locator and source-QA receipt required');
    check(x.original_visible===true,'Original evidence unavailable');
    check(x.context_header_complete===true,'Header or relevant context clipped/unverified');
    check(x.mark_target_exact===true,'Mark/connector target misplaced/unverified');
    check(x.footnotes_complete===true,'Applicable footnotes incomplete/unverified');
   }else if(key==='calculated_exhibits'){
    check(text(x.inputs)&&text(x.code)&&text(x.output)&&text(x.replay_receipt),'Inputs, code, output and independent replay receipt required');
    check(x.replayed===true,'Independent replay not confirmed');
   }else{
    check(['RoB','GRADE'].includes(x.kind),'Rating type unrecognized');
    check(text(x.source_receipt)&&text(x.rationale),'Rating source receipt and rationale required');
    check(Array.isArray(x.reviewer_receipts)&&x.reviewer_receipts.length>=2&&x.reviewer_receipts.every(text)&&new Set(x.reviewer_receipts).size===x.reviewer_receipts.length&&x.reconciled===true,'Two distinct independently recorded judgement receipts and reconciliation required');
    if(x.kind==='GRADE'){
     check(text(x.analysis_input),'GRADE analysis input unavailable');
     check(text(x.clinical_threshold),'GRADE clinical threshold/margin unavailable');
    }
   }
  }
  out.complete=out.holds.length===0;
 }
 result.ready_for_additional_release_checks=sections.every(([k])=>result[k].complete);
 return result;
}
const api=Object.freeze({evaluate});if(typeof module!=='undefined'&&module.exports)module.exports=api;else global.PSXReleaseGate=api;
})(typeof globalThis!=='undefined'?globalThis:this);
