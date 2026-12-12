import sys, json, urllib.parse; sys.path.insert(0, '/home/user/scripts/v3'); from wapi import api
sys.path.insert(0, '.')
from items_a import ITEMS_A; from items_b import ITEMS_B; from items_c import ITEMS_C; from items_d import ITEMS_D; from items_e import ITEMS_E
hasil = json.load(open('hasil.json'))
def final(t): return hasil.get(t, {}).get('final', t)
idt = {}
d = json.load(open('/home/user/unseen-library/public/data/discoveries.json'))
for it in d['items']:
    u = it['sources'][0]['url']
    if 'en.wikipedia.org/wiki/' in u: idt[it['id']] = final(urllib.parse.unquote(u.split('/wiki/')[1]).replace('_', ' '))
idt['leang-tedongnge'] = 'Caves in the Maros-Pangkep karst'
for row in ITEMS_A + ITEMS_B + ITEMS_C + ITEMS_D + ITEMS_E:
    idt[row[0]] = final(row[6][0])
# missing final titles (not in hasil) -> resolve
need = [t for t in set(idt.values()) if t not in {v['final'] for v in hasil.values()}]
print('unresolved', need, file=sys.stderr)
t2id = {}
for i, t in idt.items(): t2id.setdefault(t, []).append(i)
titles = sorted(t2id)
pairs = set()
for i in range(0, len(titles), 50):
    A = titles[i:i+50]
    for j in range(0, len(titles), 50):
        B = titles[j:j+50]
        cont = {}
        while True:
            r = api({'action': 'query', 'prop': 'links', 'titles': '|'.join(A), 'pltitles': '|'.join(B), 'pllimit': 'max', 'redirects': 1, **cont})
            for p in r['query']['pages']:
                for l in p.get('links', []):
                    for a in t2id.get(p['title'], []):
                        for b in t2id.get(l['title'], []):
                            if a != b: pairs.add((a, b))
            if 'continue' in r: cont = r['continue']
            else: break
    print('row', i, len(pairs), file=sys.stderr, flush=True)
json.dump({'idt': idt, 'pairs': sorted(pairs)}, open('links.json', 'w'), indent=0)
print('pairs', len(pairs))
