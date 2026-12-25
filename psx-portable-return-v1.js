'use strict';
// Portable structural validation for the psx-source-check-v2 export only.
// No network, receipt/authentication, scientific checks, or legacy schema inference.
(function(global){
 const MAX=2_000_000, safeId=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/;
 const plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const idOk=x=>typeof x==='string'&&safeId.test(x)&&!['constructor','prototype','__proto__'].includes(x);
 const nonempty=x=>typeof x==='string'&&x.trim().length>0;
 const digest=x=>typeof x==='string'&&/^[0-9a-f]{64}$/i.test(x);
 const version=x=>(typeof x==='string'&&x.trim().length>0)||(Number.isInteger(x)&&x>=0);
 function strictJSON(raw){
  if(typeof raw!=='string'||raw.length>MAX)throw Error('File/text exceeds the supported size or is not text.');
  const s=raw.replace(/^\uFEFF/,'').trim();
  if(/^<\s*[!/?A-Za-z]/.test(s))throw Error('HTML_WORKSHEET');
  let parsed;try{parsed=JSON.parse(s);}catch{throw Error('Malformed or truncated JSON.');}
  // JSON.parse alone silently overwrites duplicate keys; walk valid JSON tokens to reject them.
  let i=0;const ws=()=>{while(/\s/.test(s[i]||'')&&i<s.length)i++};
  function str(){const start=i++;while(i<s.length){const c=s[i++];if(c==='\\')i++;else if(c==='"')return JSON.parse(s.slice(start,i));}throw Error('Malformed JSON string.')}
  function walk(depth){
   if(depth>100)throw Error('Unexpected JSON nesting.');
   ws();const c=s[i];
   if(c==='{'){
    i++;ws();const keys=new Set();if(s[i]==='}'){i++;return}
    while(i<s.length){
     ws();const k=str();if(keys.has(k))throw Error('Duplicate JSON key: '+k);keys.add(k);ws();i++;walk(depth+1);ws();
     if(s[i++]==='}')return;
    }
   }else if(c==='['){
    i++;ws();if(s[i]===']'){i++;return}
    while(i<s.length){walk(depth+1);ws();if(s[i++]===']')return}
   }else if(c==='"'){str()}
   else while(i<s.length&&!/[\s,\]}]/.test(s[i]))i++;
  }
  walk(0);return parsed;
 }
 function result(status,errors=[],more={}){
  return {status,structurally_complete:status==='complete',scientifically_verified:false,received_by_team:false,errors,...more}
 }
 function fieldDomain(f){
  if(Array.isArray(f.allowed))return f.allowed.length>0&&f.allowed.every(nonempty)&&new Set(f.allowed).size===f.allowed.length;
  if(!['integer','number','text'].includes(f.kind))return false;
  if(f.min!==undefined&&(!Number.isFinite(f.min)||f.kind==='text'))return false;
  if(f.max!==undefined&&(!Number.isFinite(f.max)||f.kind==='text'))return false;
  if(f.min!==undefined&&f.max!==undefined&&f.min>f.max)return false;
  return f.max_length===undefined||(Number.isInteger(f.max_length)&&f.max_length>0&&f.max_length<=3000)
 }
 function allowed(f,a){
  if(!nonempty(a)||a.length>(f.max_length||3000)||a!==a.trim())return false;
  if(Array.isArray(f.allowed))return f.allowed.includes(a);
  if(f.kind==='text')return true;
  if(f.kind==='integer'&&!/^-?\d+$/.test(a))return false;
  if(f.kind==='number'&&!/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(a))return false;
  const n=Number(a);
  return Number.isFinite(n)&&(f.kind!=='integer'||Number.isSafeInteger(n))&&(f.min===undefined||n>=f.min)&&(f.max===undefined||n<=f.max)
 }
 function validate(raw,manifestInput){
  let m;
  try{m=typeof manifestInput==='string'?strictJSON(manifestInput):manifestInput}
  catch(e){return result('manifest_invalid',[e.message==='HTML_WORKSHEET'?'The issued manifest must be JSON.':e.message])}
  if(!plain(m)||m.schema!=='psx-return-manifest-v1'||m.export_schema!=='psx-source-check-v2'||!idOk(m.pack)||!version(m.pack_version)||!digest(m.source_sha256)||!Array.isArray(m.fields)||!m.fields.length||m.fields.length>10000)
   return result('manifest_invalid',['Supply the exact issued v1 manifest for a psx-source-check-v2 packet.']);
  const fields=new Map();
  for(const f of m.fields){
   if(!plain(f)||!idOk(f.id)||fields.has(f.id)||typeof f.required!=='boolean'||!nonempty(f.locator)||!fieldDomain(f))
    return result('manifest_invalid',['Unknown, duplicate or invalid field definition in issued manifest.']);
   fields.set(f.id,f)
  }
  let x;
  try{x=strictJSON(raw)}catch(e){
   return e.message==='HTML_WORKSHEET'?result('worksheet',['This is an HTML worksheet, not a portable answers JSON. Export the answers from the original browser if they are still visible.']):result('invalid',[e.message])
  }
  if(!plain(x)||x.schema!==m.export_schema)return result('unsupported_schema',['This export schema is unsupported; do not infer older answers.']);
  if(x.pack!==m.pack||!version(x.pack_version)||String(x.pack_version)!==String(m.pack_version)||x.source_sha256!==m.source_sha256)
   return result('wrong_packet',['Packet ID, version or source identity differs from the issued manifest.']);
  if(!plain(x.answers)||!plain(x.discrepancy_notes)||!plain(x.source_locations)||!nonempty(x.exported_at)||!Number.isFinite(Date.parse(x.exported_at)))
   return result('invalid',['Answers, discrepancy notes, source locations or export timestamp missing/invalid.']);
  const answers=Object.keys(x.answers),notes=Object.keys(x.discrepancy_notes),locations=Object.keys(x.source_locations),errors=[];
  for(const id of [...new Set([...answers,...notes,...locations])]){
   const f=fields.get(id);
   if(!f){errors.push('Unknown field: '+id);continue}
   if(own(x.source_locations,id)&&!own(x.answers,id)&&!own(x.discrepancy_notes,id))errors.push('Location without answer/note: '+id);
   if((own(x.answers,id)||own(x.discrepancy_notes,id))&&(!own(x.source_locations,id)||x.source_locations[id]!==f.locator))
    errors.push('Source locator mismatch: '+id);
   if(own(x.answers,id)&&!allowed(f,x.answers[id]))errors.push('Invalid answer value: '+id);
   if(own(x.discrepancy_notes,id)&&(!nonempty(x.discrepancy_notes[id])||x.discrepancy_notes[id].length>3000))
    errors.push('Invalid discrepancy note: '+id)
  }
  const extra={packet_id:m.pack,packet_version:String(m.pack_version),answer_count:answers.length,note_count:notes.length,
   required_count:[...fields.values()].filter(f=>f.required).length,missing_required:[...fields.values()].filter(f=>f.required&&!own(x.answers,f.id)).map(f=>f.id),
   locally_validated_utc:new Date().toISOString()};
  if(errors.length)return result('invalid',errors,extra);
  if(!answers.length&&notes.length)return result('notes_only',['Notes are separate from decisions; no answers imported.'],extra);
  if(!answers.length)return result('empty',['No answers or notes returned.'],extra);
  if(extra.missing_required.length)return result('partial',['Required answers are missing. Do not import as complete.'],extra);
  // Complete means structurally compatible only. Caller must separately record receipt and human verification.
  return result('complete',[],{...extra,data:x})
 }
 const api=Object.freeze({validate});if(typeof module!=='undefined'&&module.exports)module.exports=api;else global.PSXPortableReturn=api;
})(typeof globalThis!=='undefined'?globalThis:this);
