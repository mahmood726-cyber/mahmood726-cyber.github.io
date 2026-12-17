"""Count stable identifiers across the five frozen discovery receipts.

Usage: python group-identifiers.py /path/to/search-pilot-2026-12-17
This does not screen records, deduplicate reports or link studies across databases.
"""
from collections import defaultdict
from pathlib import Path
import json
import sys

receipts = Path(sys.argv[1])
lanes = "mteer af tb vivax finerenone".split()
by_source = {tag: defaultdict(set) for tag in ("PMID", "NCT")}
for lane in lanes:
    d = json.loads((receipts / (lane + ".json")).read_text())["sources"]
    for tag, source in (("PMID", d.get("PubMed revision", d["PubMed"])), ("NCT", d["ClinicalTrials.gov"])):
        ids = source["ids"]
        if len(ids) != len(set(ids)) or source["database_count"] != len(ids):
            raise ValueError("Unexpected count or duplicate within " + lane)
        for i in ids:
            by_source[tag][i].add(lane)

for tag, groups in by_source.items():
    print(tag, "unique IDs", len(groups), "lane memberships", sum(map(len, groups.values())),
          "IDs in more than one lane", sum(len(v)>1 for v in groups.values()))
