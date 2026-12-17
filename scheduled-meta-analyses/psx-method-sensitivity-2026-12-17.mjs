
function Phi(x){const a=Math.abs(x)/Math.SQRT2,t=1/(1+0.3275911*a);const erf=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-a*a);return (1+Math.sign(x)*erf)/2;}
function replay(studies,scale,step=.001){
 if(studies.length<2||!(scale>0)||!(step>0))throw new Error("Need at least two studies and positive settings");
 const yy=studies.map(([,h,l,u])=>{if(!(l>0&&l<h&&h<u))throw new Error("Invalid HR bounds");return [Math.log(h),((Math.log(u)-Math.log(l))/(2*1.959963984540054))**2]});
 const comps=[];let max=-Infinity;
 for(let i=0;i<Math.ceil(8*scale/step);i++){
 const t=(i+.5)*step;let s=1,sy=0,logv=0;
 for(const [y,v0] of yy){const v=v0+t*t; s+=1/v;sy+=y/v;logv+=Math.log(v);}
 const m=sy/s;const q=yy.reduce((z,[y,v])=>z+(y-m)**2/(v+t*t),m*m);
 const logw=-.5*(logv+Math.log(s)+q+(t/scale)**2);max=Math.max(max,logw);comps.push({m,sd:1/Math.sqrt(s),logw});}
 const weights=comps.map(k=>Math.exp(k.logw-max));const sum=weights.reduce((a,b)=>a+b);
 const cdf=(m)=>comps.reduce((a,k,i)=>a+weights[i]*Phi((m-k.m)/k.sd),0)/sum;
 const quant=(p)=>{let l=-10,h=10;for(let i=0;i<48;i++){const m=(l+h)/2;if(cdf(m)<p)l=m;else h=m}return Math.exp((l+h)/2)};
 return {tau_prior_scale:scale,median_hr:quant(.5),lo95:quant(.025),hi95:quant(.975),p_hr_lt_1:cdf(0)};
}
const input={"mteer":[["COAPT",0.615,0.463,0.816,"https://www.accessdata.fda.gov/cdrh_docs/pdf10/P100009S028B.pdf#page=21"],["MITRA-FR",1.02,0.7,1.5,"https://pubmed.ncbi.nlm.nih.gov/31476260/"],["RESHAPE-HF2",0.73,0.51,1.05,"https://pubmed.ncbi.nlm.nih.gov/39216092/"]],"finerenone":[["FIDELIO-DKD",0.86,0.747,0.989,"https://clinicaltrials.gov/study/NCT02540993?tab=results"],["FIGARO-DKD",0.87,0.76,0.98,"https://clinicaltrials.gov/study/NCT02545049?tab=results"]]};
for(const [k,v] of Object.entries(input)){const results=[.10,.25,.50].map(scale=>{const coarse=replay(v,scale,.001),fine=replay(v,scale,.0005);if(Object.keys(coarse).some(key=>Math.abs(coarse[key]-fine[key])>1e-5))throw Error('Grid refinement failed');const reverse=replay(v.map(([id,h,l,u])=>[id,1/h,1/u,1/l]),scale);if(Math.abs(reverse.median_hr*fine.median_hr-1)>1e-5||Math.abs(reverse.p_hr_lt_1+fine.p_hr_lt_1-1)>1e-5)throw Error('Treatment-label reversal failed');return fine});console.log(k,JSON.stringify(results));}
