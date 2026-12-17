import urllib.request as w,urllib.parse as u,json,datetime,hashlib,pathlib
p=pathlib.Path(__file__).parent
data=json.loads((p/'mteer.json').read_text())
a=data['sources']['PubMed']
q=a['query'][:-1]+' OR "percutaneous repair"[tiab] OR "percutaneous mitral-valve repair"[tiab] OR "transcatheter mitral-valve repair"[tiab])'
now=lambda:datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
t0=now()
url='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?'+u.urlencode({'db':'pubmed','term':q,'retmode':'json','retmax':9999})
with w.urlopen(url,timeout=20) as f: raw=f.read()
r=json.loads(raw)['esearchresult']
known=['30280640','30145927','39216092']
assert int(r['count'])==len(r['idlist'])==len(set(r['idlist'])) and not r.get('errorlist')
b={'query':q,'start_utc':t0,'end_utc':now(),'url':url,'database_count':int(r['count']),'ids':r['idlist'],'translated_query':r.get('querytranslation'),'warnings':r.get('warninglist',{}),'raw_sha256':[hashlib.sha256(raw).hexdigest()],'sentinel_hits':{i:i in r['idlist'] for i in known},'prior_sentinel_hits':{i:i in a['ids'] for i in known},'status':'captured'}
data['sources']['PubMed revision']=b
(p/'mteer.json').write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False)+'\n')
print(b['database_count'],b['prior_sentinel_hits'],b['sentinel_hits'])
