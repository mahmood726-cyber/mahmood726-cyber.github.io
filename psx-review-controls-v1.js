'use strict';
// Additive usability extension. Original field IDs, decision names, and decision-note semantics are unchanged.
for (const form of document.querySelectorAll('[data-psx-source-form]')) {
  const rows=[...form.querySelectorAll('[data-proof-id]')],status=form.querySelector('[role=status]');
  const help=document.createElement('p');help.textContent="This HTML is the worksheet. To return your decisions, download answers JSON, then attach the resulting JSON or paste the exported answers. Saving or forwarding this HTML does not send your answers.";help.style.cssText='padding:.5rem;border-left:4px solid #17695b;background:#f2f7f4';const guide=document.createElement('a');guide.href='/psx-review-playbook/reviewer-start.html';guide.textContent="Start guide (no coding required)";const start=document.createElement('p');start.append("No programming is required for a source check: ",guide);form.prepend(help);form.prepend(start);
  const namespace='psx-source-form-discrepancies-v1:'+location.pathname;
  const noteKey=row=>namespace+':'+row.dataset.proofId;
  function storageRead(k){try{return sessionStorage.getItem(k)||''}catch{return ''}}
  function storageWrite(k,v){try{if(v)sessionStorage.setItem(k,v);else sessionStorage.removeItem(k);return true}catch{return false}}
  const copyBox=document.createElement('textarea');
  copyBox.rows=7;copyBox.readOnly=true;copyBox.hidden=true;copyBox.setAttribute('aria-label','Copyable reviewer export JSON');copyBox.style.width='100%';
  const copyHelp=document.createElement('p');copyHelp.hidden=true;copyHelp.textContent='Attach the downloaded JSON to your reply. If downloading fails, select and paste this export instead. Nothing is submitted.';
  form.append(copyHelp,copyBox);
  function update(row) {
    const checked=row.querySelector('[data-checked]').checked;
    for (const x of row.querySelectorAll('input[type=radio]')) {
      if(x.value==='unsure') continue;
      x.disabled=!checked;
      if(x.disabled)x.checked=false;
    }
    const choice=row.querySelector('input[type=radio]:checked')?.value;
    row.querySelector('.proof-note').hidden=!['correct','unsure'].includes(choice);
  }
  const extraNotes = new Map();
  rows.forEach(row=>{
    const label=document.createElement('label');label.textContent='Discrepancy or notes (optional, even if Confirm)';
    const note=document.createElement('textarea');note.rows=2;note.style.width='100%';note.autocomplete='off';note.maxLength=3000;note.setAttribute('aria-label','Discrepancy or notes for '+row.dataset.proofId);
    note.value=storageRead(noteKey(row));const route=document.createElement('small');route.style.display='block';route.textContent="If relevant, note how you accessed this field: original report/registry reopened; supplied original crop only; displayed registry/other text; or inaccessible/insufficient. Use Unsure for inadequate evidence. A crop-only check does not establish independently reopening the report.";label.append(route,note);row.append(label);extraNotes.set(row,note);
    note.addEventListener('input',()=>{if(!storageWrite(noteKey(row),note.value))status.textContent='Notes stored in this open page only. Download and attach/export before leaving.';});
    update(row);row.addEventListener('input',()=>update(row));
  });
  form.addEventListener('submit',ev=>{
    ev.preventDefault();
    const decisions=[], discrepancy_notes=[];
    for(const row of rows) {
      const extra=extraNotes.get(row).value.trim();
      if(extra)discrepancy_notes.push({field_id:row.dataset.proofId,note:extra});
      const decision=row.querySelector('input[type=radio]:checked')?.value;
      if(!decision)continue;
      const original_checked=row.querySelector('[data-checked]').checked;
      const note=row.querySelector('.proof-note input').value.trim();
      if(decision!=='unsure'&&!original_checked){status.textContent='Check the original before confirming or correcting.';return}
      if(decision!=='confirm'&&!note){status.textContent='Add the corrected value or reason for uncertainty.';row.querySelector('.proof-note input').focus();return}
      decisions.push({field_id:row.dataset.proofId,decision,original_checked,note:decision==='confirm'?null:note});
    }
    if(!decisions.length&&!discrepancy_notes.length){status.textContent='Choose at least one decision or enter a discrepancy note.';return}
    const artifact={review_route:location.pathname,exported_utc:new Date().toISOString(),status:'local human-entered choices; not authenticated or adjudicated',decisions,discrepancy_notes,notes_version:1};
    const json=JSON.stringify(artifact,null,2);
    copyBox.value=json;copyBox.hidden=false;copyHelp.hidden=false;
    try{
      const a=document.createElement('a'),u=URL.createObjectURL(new Blob([json],{type:'application/json'}));
      a.href=u;a.download='psx-source-decisions.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
      status.textContent='Export generated in this browser and download requested. Attach the JSON or paste the fallback below. Nothing has been sent or received.';
    }catch{status.textContent='Download unavailable. Select and paste the export below into your reply. Nothing has been sent or received.';}
  });
}
