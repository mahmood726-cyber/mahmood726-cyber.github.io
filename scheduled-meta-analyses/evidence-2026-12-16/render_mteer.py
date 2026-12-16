"""Make provisional line art from pinned M-TEER inputs. Takes no external actions."""
import csv, json, math, hashlib
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import FixedLocator, FixedFormatter, NullLocator
from PIL import Image
P=Path(__file__).resolve().parent
rows=list(csv.DictReader((P/"source_inputs.csv").open()))
receipt=json.loads((P/"source_receipt.json").read_text())
trials=[[r["study"],float(r["hr"]),float(r["ci_lower"]),float(r["ci_upper"])] for r in rows]
assert trials==receipt["trial_inputs"]
assert all((r["time_months"],r["endpoint"],r["metric"],r["human_verified"])==("24","all-cause mortality","HR","false") for r in rows)
assert sum(int(r["analysis_intervention"])+int(r["analysis_control"]) for r in rows)==1423
pooled=receipt["full"]["REML_modified_HK"]["HR"]
vals=trials+[["Pooled · REML + mHK",*pooled]]
ink="#163e36"
plt.rcParams.update({"font.family":"DejaVu Sans","font.size":9,"svg.hashsalt":"psx-mteer-candidate"})
fig=plt.figure(figsize=(6.6,3.13),facecolor="white")
ax=fig.add_axes([.36,.245,.38,.54])
ax.set_xscale("log");ax.set_xlim(.34,1.74);ax.set_ylim(-.64,3.56);ax.invert_yaxis()
ax.axvline(1,color="#795d4b",linestyle=(0,(4,3)),linewidth=2)
ax.xaxis.set_major_locator(FixedLocator([.4,.5,.75,1.,1.5]))
ax.xaxis.set_major_formatter(FixedFormatter(["0.40","0.50","0.75","1.00","1.50"]))
ax.xaxis.set_minor_locator(NullLocator())
ax.tick_params(axis="x",width=2,length=4,pad=5, labelsize=8)
ax.set_yticks([])
for k in ["left","right","top"]: ax.spines[k].set_visible(False)
ax.spines["bottom"].set_linewidth(2);ax.spines["bottom"].set_color(ink)
for i,(name,est,lo,hi) in enumerate(vals):
    assert 0<lo<=est<=hi and all(math.isfinite(q) for q in (est,lo,hi))
    ax.hlines(i,lo,hi,color=ink,linewidth=2.2)
    ax.plot(est,i,marker="D" if i==3 else "o",color=ink,markersize=5.9 if i==3 else 4.9)
    yy=fig.transFigure.inverted().transform(ax.transData.transform((1,i)))[1]
    fig.text(.04,yy,name,ha="left",va="center",color=ink,weight="bold" if i==3 else "normal")
    fig.text(.77,yy,f"{est:.2f} ({lo:.2f}–{hi:.2f})",ha="left",va="center",color=ink,weight="bold" if i==3 else "normal")
fig.text(.04,.925,"All-cause mortality at 24 months",weight="bold",size=14,color=ink)
fig.text(.04,.845,"3 candidate randomized trials · 1,423 participants",size=9,color=ink)
fig.text(.77,.845,"HR (95% CI)",size=9,color=ink,weight="bold")
fig.text(.55,.125,"Hazard ratio · logarithmic scale",ha="center",size=8,color=ink)
fig.text(.04,.039,"Provisional estimates. No independent human sign-off.",size=8,color=ink)
name="mteer_24mo_forest_rehearsal"
fig.savefig(P/(name+".svg"),format="svg",metadata={"Date":None})
fig.savefig(P/(name+".pdf"),format="pdf",metadata={"CreationDate":None})
fig.savefig(P/(name+".png"),format="png",dpi=150)
fig.savefig(P/(name+".tif"),format="tiff",dpi=1000,pil_kwargs={"compression":"tiff_lzw"})
with Image.open(P/(name+".tif")) as im:
    assert im.size==(6600,3130) and all(abs(x-1000)<.1 for x in im.info["dpi"])
    if im.mode!="RGB":
        resolution=im.info["dpi"]
        im.convert("RGB").save(P/(name+".tif"),dpi=resolution,compression="tiff_lzw")
with Image.open(P/(name+".tif")) as im:
    assert im.mode=="RGB" and im.size==(6600,3130)
    print("TIFF",im.size,im.mode,im.info["dpi"])
for f in sorted(P.glob(name+".*")): print(f.name, f.stat().st_size, hashlib.sha256(f.read_bytes()).hexdigest())
