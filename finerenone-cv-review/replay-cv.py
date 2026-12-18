"""Reproduce the provisional two-parent aggregate cardiovascular benchmark."""
import json, math
from pathlib import Path
Z=1.959963984540054
def replay(rows, tau):
    y=[math.log(r['hr']) for r in rows]
    se=[(math.log(r['hi'])-math.log(r['lo']))/(2*Z) for r in rows]
    w=[1/(s*s+tau*tau) for s in se]
    mu=sum(wi*yi for wi,yi in zip(w,y))/sum(w)
    sem=1/math.sqrt(sum(w))
    return {'tau':tau,'hr':math.exp(mu),'lo':math.exp(mu-Z*sem),'hi':math.exp(mu+Z*sem),'se':se,'weight_fraction':[x/sum(w) for x in w]}
if __name__=='__main__':
    data=json.loads(Path(__file__).with_name('cv-benchmark-inputs.json').read_text())
    print(json.dumps([replay(data['parent_trials'],tau) for tau in data['assumed_tau_values']],indent=2))
