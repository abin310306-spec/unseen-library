import json, urllib.parse, urllib.request, time, sys
UA = {'User-Agent': 'UnseenLibraryLinkCheck/0.1 (static site source verification; contact via project repo)'}
ds, cand, out = sys.argv[1], sys.argv[2], sys.argv[3]
d = json.load(open(ds))
titles = set()
def add(u):
    if 'en.wikipedia.org/wiki/' in u: titles.add(urllib.parse.unquote(u.split('/wiki/', 1)[1]).replace('_', ' '))
for it in d['items']:
    for s in it['sources']: add(s['url'])
for c in d['connections']: add(c.get('source_url', ''))
for line in open(cand):
    line = line.strip()
    if line and not line.startswith('#'): titles.add(line.split('|', 1)[1])
titles = sorted(titles)
res = {}
for i in range(0, len(titles), 20):
    batch = titles[i:i + 20]
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'formatversion': '2', 'redirects': '1', 'prop': 'extracts|info',
        'exintro': '1', 'explaintext': '1', 'exlimit': 'max', 'inprop': 'url', 'titles': '|'.join(batch)})
    for attempt in range(4):
        try:
            data = json.load(urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/api.php?' + q, headers=UA), timeout=30)); break
        except Exception as e:
            print('retry', e, file=sys.stderr); time.sleep(3 * (attempt + 1))
    qd = data['query']
    norm = {n['from']: n['to'] for n in qd.get('normalized', [])}
    red = {r['from']: r['to'] for r in qd.get('redirects', [])}
    pages = {p['title']: p for p in qd['pages']}
    for t in batch:
        t2 = norm.get(t, t); t3 = red.get(t2, t2); p = pages.get(t3)
        res[t] = {'final': t3, 'redirect': t3 != t2, 'missing': (p is None or p.get('missing', False) or p.get('invalid', False)),
                  'url': p.get('fullurl') if p else None, 'extract': (p.get('extract') or '')[:900] if p else ''}
    time.sleep(0.3)
json.dump(res, open(out, 'w'), ensure_ascii=False, indent=1)
print('total', len(res), 'missing', [k for k, v in res.items() if v['missing']])
print('redirect', [(k, v['final']) for k, v in res.items() if v['redirect']])
