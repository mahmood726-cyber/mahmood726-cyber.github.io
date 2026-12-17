# Search pilot | 17 December 2026 UTC

This pilot captured public record identifiers from PubMed (NCBI ESearch) and ClinicalTrials.gov (v2 Studies API) for five research lanes. These are discovery files, **not** a completed systematic search, a screening log, a list of included studies or a PRISMA flow diagram.

## How to read or replay

- Each lane’s JSON records the exact query, API URL, timestamp, total, and returned identifier list. Each count was checked against its corresponding list length and count of unique identifiers, within that one search. There was no deduplication between databases or trial/report linkage in this export.
- No date, language, study-design or access limits were applied at this stage. Query terms still narrow what is retrieved. The pilot did not run citation chasing, search other registers/databases, or obtain a second search review. No current database count is guaranteed to reproduce later.
- NCBI's translated query and warning/error fields are retained. Response hashes are fingerprints only; raw API response bytes are not included.
- `python discover.py` runs the original strategies. It writes a new combined receipt, not the original frozen data. `mteer-recheck.py` replays the documented vocabulary revision against a local copy of the lane's receipt; run it in a separate folder to preserve the original snapshot.
- The initial M-TEER PubMed strategy returned 2,152 records and recovered COAPT (PMID 30280640) and RESHAPE-HF2 (PMID 39216092), but missed MITRA-FR (PMID 30145927). After adding three percutaneous/mitral-valve repair phrases, 2,217 records were returned, with all three known primary reports. These known-report checks test recall on landmarks, not completeness. Both exports remain in the M-TEER receipt and must not be summed.

## What remains before a review can be called systematic

| Study lane | Rule to resolve before synthesis |
|---|---|
| M-TEER | Join primary, follow-up and supplementary reports by trial; verify the exact 24-month all-cause mortality analysis population and source of each hazard ratio. |
| AF ablation | Separate aspirin substitution from no anticoagulant, stroke from MRI-only events, and compare how protocols handle follow-up after recurrence or restarting treatment. |
| Pulmonary TB | Join interim and final TB-PRACTECAL reports under one trial. Fix the eligible comparator, follow-up and composite outcome convention before any between-trial synthesis. |
| Vivax | Separate different comparators and cointerventions, randomized populations from day-15 risk sets, and primary from secondary contrasts. |
| Finerenone | Define the clinical population independently of known trial names, then distinguish eligible new study cohorts from secondary reports using the FIDELIO/FIGARO participants. |

Next: independent review of the search strategies and eligibility rules; record any revisions prospectively relative to new screening. Export citation metadata, deduplicate records, link reports to each study, log independent screen decisions and full-text exclusion reasons, then reconcile outcomes and prespecified analyses. Do not turn any missing stage into a zero on a flow diagram. [PRISMA-S guidance](https://www.prisma-statement.org/prisma-search).
