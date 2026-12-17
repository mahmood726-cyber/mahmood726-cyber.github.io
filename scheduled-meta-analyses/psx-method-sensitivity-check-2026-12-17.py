import json, math
from statistics import NormalDist
d=json.loads('''{"mteer":{"endpoint":"All-cause mortality through 24 months","studies":[["COAPT",0.615,0.463,0.816,"https://www.accessdata.fda.gov/cdrh_docs/pdf10/P100009S028B.pdf#page=21"],["MITRA-FR",1.02,0.7,1.5,"https://pubmed.ncbi.nlm.nih.gov/31476260/"],["RESHAPE-HF2",0.73,0.51,1.05,"https://pubmed.ncbi.nlm.nih.gov/39216092/"]],"prior_grid":[{"tau_prior_scale":0.1,"median_hr":0.7444777534788171,"lo95":0.5953109327546948,"hi95":0.9419915012136266,"p_hr_lt_1":0.9913132896449706},{"tau_prior_scale":0.25,"median_hr":0.7531080172436956,"lo95":0.5539586719374352,"hi95":1.066181549015502,"p_hr_lt_1":0.9542696644248448},{"tau_prior_scale":0.5,"median_hr":0.7585617455388067,"lo95":0.5030514462135921,"hi95":1.2246197882132945,"p_hr_lt_1":0.9113856750701573}]},"finerenone":{"endpoint":"First cardiovascular composite in the two named diabetic CKD parent trials","studies":[["FIDELIO-DKD",0.86,0.747,0.989,"https://clinicaltrials.gov/study/NCT02540993?tab=results"],["FIGARO-DKD",0.87,0.76,0.98,"https://clinicaltrials.gov/study/NCT02545049?tab=results"]],"prior_grid":[{"tau_prior_scale":0.1,"median_hr":0.8658726052308624,"lo95":0.7478416886910288,"hi95":1.0036114010052972,"p_hr_lt_1":0.973017525029105},{"tau_prior_scale":0.25,"median_hr":0.8662952102442499,"lo95":0.6711812299739814,"hi95":1.128512552195328,"p_hr_lt_1":0.9196258294369867},{"tau_prior_scale":0.5,"median_hr":0.8669758719740557,"lo95":0.581237355346597,"hi95":1.3318815244347748,"p_hr_lt_1":0.8699914339547012}]}}''')
gaussian=NormalDist()
for key,x in d.items():
 units=[(math.log(h),(math.log(u/l)/(2*gaussian.inv_cdf(.975)))**2) for _,h,l,u,_ in x['studies']]
 for out in x['prior_grid']:
  scale=out['tau_prior_scale']; weights=[]
  for j in range(4096):
   tau=j/512*scale
   w=[1/(v+tau*tau) for _,v in units]
   p=1+sum(w); m=sum(y*z for (y,_),z in zip(units,w))/p
   expo=-.5*((tau/scale)**2+m*m+sum(z*(y-m)**2 for (y,_),z in zip(units,w)))
   weights.append((math.exp(expo)*math.sqrt(math.prod(w)/p)*(.5 if j==0 else 1),m,math.sqrt(p)))
  tot=sum(a for a,_,_ in weights)
  def cdf(x):
   return sum(a*gaussian.cdf((x-m)*sp) for a,m,sp in weights)/tot
  for k,v in [('median_hr',.5),('lo95',.025),('hi95',.975)]:
   assert abs(cdf(math.log(out[k]))-v)<1e-5,(key,scale,k)
  assert abs(cdf(0)-out['p_hr_lt_1'])<1e-5
 print(key, 'independent Python CDF check passed for all three priors')
