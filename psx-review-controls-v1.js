'use strict';
for (const form of document.querySelectorAll('[data-psx-source-form]')) {
  const rows=[...form.querySelectorAll('[data-proof-id]')],status=form.querySelector('[role=status]');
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
  rows.forEach(row=>{update(row);row.addEventListener('input',()=>update(row))});
  form.addEventListener('submit',ev=>{
    ev.preventDefault();
    const decisions=[];
    for(const row of rows) {
      const decision=row.querySelector('input[type=radio]:checked')?.value;
      if(!decision)continue;
      const original_checked=row.querySelector('[data-checked]').checked;
      const note=row.querySelector('.proof-note input').value.trim();
      if(decision!=='unsure'&&!original_checked){status.textContent='Check the original before confirming or correcting.';return}
      if(decision!=='confirm'&&!note){status.textContent='Add the corrected value or reason for uncertainty.';row.querySelector('.proof-note input').focus();return}
      decisions.push({field_id:row.dataset.proofId,decision,original_checked,note:decision==='confirm'?null:note});
    }
    if(!decisions.length){status.textContent='Choose at least one decision.';return}
    const artifact={review_route:location.pathname, exported_utc:new Date().toISOString(),status:'local human-entered choices; not authenticated or adjudicated',decisions};
    const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(artifact,null,2)],{type:'application/json'}));
    a.href=u; a.download='psx-source-decisions.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
    status.textContent='Downloaded locally. Nothing was uploaded.';
  });
}
