"""Arithmetic checks only. Published confidence intervals are not re-estimated."""
import json
from pathlib import Path
d=json.loads(Path(__file__).with_name('af-plot-inputs.json').read_text())
for r in d['ocean']:
    rr=(r['e1']/r['n1'])/(r['e0']/r['n0'])
    assert round(rr,2)==r['rr']
    print(r['id'],round(rr,5),'source interval:',r['lo'],r['hi'])
for label in ['continued','withdrawal']:
    n, scans, missing, randomized=d['odin'][label]
    assert scans+missing==randomized
    print(label,round(100*n/scans,2), '% observed among scans')
