(()=>{'use strict';
// Copy only actual displayed source text, never invented transcripts or visual pixels.
const normalize=s=>s.replace(/\s+/g,' ').trim();
function plainLabel(s){return normalize(s.replace(/<\/?a\b[^>]*>/gi,'').replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g,'$1').replace(/&lt;\/?a\b.*?&gt;/gi,''));}
function clean(root=document){
 for(const el of root.querySelectorAll('[aria-label],[alt]')){
  for(const attr of ['aria-label','alt']){
   const value=el.getAttribute(attr);if(value===null)continue;
   if(/<\/?a\b|&lt;\/?a\b|\[[^\]]+\]\(https?:\/\//i.test(value)){
    const changed=plainLabel(value);if(changed)el.setAttribute(attr,changed);
   }
  }
 }
}
clean();
// Dynamic evidence viewers may replace their SVG/HTML labels after the first render.
if(window.MutationObserver){
 const observer=new MutationObserver(ms=>{
  for(const m of ms){
   if(m.type==='attributes'){const t=m.target,v=t.getAttribute(m.attributeName);if(v&&/<\/?a\b|&lt;\/?a\b|\[[^\]]+\]\(https?:\/\//i.test(v)){const p=plainLabel(v);if(p&&p!==v)t.setAttribute(m.attributeName,p);}}
   else for(const el of m.addedNodes)if(el.nodeType===1){if(el.matches?.('[alt],[aria-label]')){for(const a of ['alt','aria-label']){const v=el.getAttribute(a);if(v&&/<\/?a\b|&lt;\/?a\b|\[[^\]]+\]\(https?:\/\//i.test(v)){const p=plainLabel(v);if(p&&p!==v)el.setAttribute(a,p);}}}clean(el);}
  }
 });
 observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['alt','aria-label']});
}
const nodes=[...document.querySelectorAll('.evidence .papertext,.box.proof .native,.evidence[id] .source:has(mark),.block .marked:has(mark),.block .marked:has(code)')].filter(el=>!el.querySelector('img,svg'));
for(const [i,el] of nodes.entries()){
 const excerpt=el.innerText.trim();if(!excerpt||!el.closest('body'))continue;
 const b=document.createElement('button');b.type='button';b.textContent='Copy displayed source text';b.setAttribute('aria-label','Copy displayed source text for evidence field '+(i+1));b.style.minHeight='44px';
 const status=document.createElement('small');status.setAttribute('role','status');status.style.display='block';
 const wrap=document.createElement('div');wrap.style.margin='.25rem 0';wrap.append(b,status);
 const caveat=document.createElement('small');caveat.textContent='Displayed source field/excerpt only. Use the original link if more context is needed.';caveat.style.display='block';wrap.append(caveat);el.after(wrap);
 b.addEventListener('click',async()=>{
  const t=el.innerText.trim();let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{}
  if(!ok){const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(el);selection.removeAllRanges();selection.addRange(range);try{ok=document.execCommand('copy')}catch{}}
  status.textContent=ok?'Copied the displayed text.':'Text selected. Use your device’s Copy command.';
 });
}
})();