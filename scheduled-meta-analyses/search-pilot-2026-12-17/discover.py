"""Replay a discovery pilot, not a completed systematic search. Standard library only."""
import json, urllib.request, urllib.parse, datetime, time, hashlib, pathlib
from concurrent.futures import ThreadPoolExecutor
root=pathlib.Path(__file__).parent
strategies=json.loads((root/'strategies.json').read_text())
def get(url):
    with urllib.request.urlopen(url, timeout=15) as f:
        return f.read()
def u(endpoint,**args):
    return endpoint+'?'+urllib.parse.urlencode(args)
def iso():
    return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
def replay(source):
    out={}
    for key,queries in strategies.items():
        entry={'query':queries[source],'start_utc':iso(),'platform':source,'status':'not executed'}
        out[key]=entry
        try:
            if source=='pubmed':
                endpoint='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi'
                url=u(endpoint,db='pubmed',term=entry['query'],retmode='json',retmax=9999)
                raw=get(url); d=json.loads(raw)['esearchresult']
                entry.update(url=url, database_count=int(d['count']),ids=d['idlist'], translated_query=d.get('querytranslation'),warnings=d.get('warninglist',{}),errors=d.get('errorlist',{}), raw_sha256=[hashlib.sha256(raw).hexdigest()])
                if entry['errors']: raise ValueError('PubMed parser reported an error')
            else:
                endpoint='https://clinicaltrials.gov/api/v2/studies'
                args={'query.term':entry['query'],'countTotal':'true','pageSize':1000,'fields':'NCTId'}
                url=u(endpoint,**args)
                ids=[]; pages=[]; token=None
                while True:
                    raw=get(u(endpoint,**args, **({'pageToken':token} if token else {})))
                    d=json.loads(raw); pages.append(hashlib.sha256(raw).hexdigest())
                    if not token: count=d['totalCount']
                    ids.extend(s['protocolSection']['identificationModule']['nctId'] for s in d['studies'])
                    token=d.get('nextPageToken')
                    if not token: break
                    if len(pages)>=10: raise ValueError('Page safety limit reached')
                entry.update(url=url,database_count=count,ids=ids,raw_sha256=pages)
            entry['status']='captured' if len(entry['ids'])==entry['database_count']==len(set(entry['ids'])) else 'incomplete export'
        except Exception as e:
            entry.update(status='blocked',error=str(e))
        entry['end_utc']=iso()
        time.sleep(.4)
    return source,out
with ThreadPoolExecutor(2) as pool:
    results=dict(pool.map(replay,['pubmed','ctgov']))
data={'status':'Unscreened discovery pilot; not a completed search or PRISMA flow','results':results}
(root/'discovery-pilot.json').write_text(json.dumps(data,indent=2)+'\n')
for src, v in results.items():
    for k,e in v.items(): print(src,k,e['status'],e.get('database_count'),e.get('error'),e.get('warnings'))
