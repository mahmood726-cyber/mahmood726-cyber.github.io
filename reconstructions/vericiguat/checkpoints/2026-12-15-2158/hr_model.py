"""Independent approximate aggregate HR analysis; Python 3 stdlib. Run beside hr_inputs.csv."""
import csv, math as m, json, pathlib
z=1.959963984540054
t=12.706204736432095
def model(a):
    y=[m.log(float(r["hr"])) for r in a]
    v=[((m.log(float(r["upper95"]))-m.log(float(r["lower95"])))/(2*z))**2 for r in a]
    assert len(y)==2
    w=[1/x for x in v]
    mu=sum(x*j for x,j in zip(w,y))/sum(w)
    Q=sum(x*(j-mu)**2 for x,j in zip(w,y))
    tau=max(0,(Q-1)/(sum(w)-sum(x*x for x in w)/sum(w)))
    u=[1/(x+tau) for x in v]
    mean=sum(x*j for x,j in zip(u,y))/sum(u)
    scale=max(1,sum(x*(j-mean)**2 for x,j in zip(u,y)))
    def ci(x,se,k): return [m.exp(x+i*k*se) for i in (0,-1,1)]
    return dict(common=ci(mu,1/m.sqrt(sum(w)),z),DL=ci(mean,1/m.sqrt(sum(u)),z),modifiedHK=ci(mean,m.sqrt(scale/sum(u)),t),contrast=ci(y[1]-y[0],m.sqrt(sum(v)),z),Q=Q,tau2=tau)
if __name__=="__main__":
    rows={}
    for r in csv.DictReader(pathlib.Path(__file__).with_name("hr_inputs.csv").open()):
        rows.setdefault(r["outcome"],[]).append(r)
    print(json.dumps({k:model(v) for k,v in rows.items()},indent=2))
