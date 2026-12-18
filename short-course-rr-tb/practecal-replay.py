"""Replay unadjusted differences in proportions, not published confidence intervals."""
import json
from decimal import Decimal
from pathlib import Path

data = json.loads(Path(__file__).with_name('practecal-plot-inputs.json').read_text())
for r in data['rows']:
    a, n = map(Decimal, r['intervention'])
    c, m = map(Decimal, r['control'])
    rd = 100 * (a/n - c/m)
    assert rd.quantize(Decimal('0.1')) == Decimal(str(r['rd']))
    print(f"{r['id']}: {rd:.4f} pp; published {r['level']}% CI {r['ci']} (not independently derived)")
