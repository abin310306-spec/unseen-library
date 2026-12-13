import sys, json, urllib.parse, re, collections
sys.path.insert(0, '/home/user/scripts/v3')
from items_a import ITEMS_A; from items_b import ITEMS_B; from items_c import ITEMS_C; from items_d import ITEMS_D; from items_e import ITEMS_E
from conns_a import C_A; from conns_b import C_B; from conns_c import C_C; from conns_d import C_D; from conns_e import C_E
try:
    from conns_f import C_F
except ImportError:
    C_F = []

TODAY = '2026-12-12'
REPO = '/home/user/unseen-library/public/data/discoveries.json'
hasil = json.load(open('/home/user/scripts/v3/hasil.json'))
try:
    L = json.load(open('/home/user/scripts/v3/links.json'))
    linked = {(a, b) for a, b in L['pairs']}
    idt = L['idt']
except FileNotFoundError:
    linked, idt = set(), {}
    print('WARNING no links.json', file=sys.stderr)

FIX = {'Leang Tedongnge': 'Caves in the Maros-Pangkep karst'}

def wurl(title):
    return 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_'), safe='()_,\'-.:')

def resolve(t):
    t = FIX.get(t, t)
    h = hasil.get(t)
    if t in FIX.values():
        return t, True
    if h and not h['missing']:
        return h['final'], True
    for v in hasil.values():
        if v['final'] == t and not v['missing']:
            return t, True
    return t, False

d = json.load(open(REPO))
ids = {i['id'] for i in d['items']}
assert len(ids) == len(d['items'])

# 1) cek ulang sumber Wikipedia item lama
fixed_urls = 0
for it in d['items']:
    for s in it['sources']:
        u = s['url']
        if 'en.wikipedia.org/wiki/' not in u:
            continue
        t = urllib.parse.unquote(u.split('/wiki/')[1]).replace('_', ' ')
        ft, ok = resolve(t)
        if not ok:
            print('UNVERIFIED old', it['id'], t, file=sys.stderr)
            continue
        nu = wurl(ft)
        if urllib.parse.unquote(nu) != urllib.parse.unquote(u):
            fixed_urls += 1
            s['url'] = nu
            s['title'] = f'{ft} (Wikipedia)'
        if not s.get('checked_on'):
            s['checked_on'] = TODAY
    p = it.setdefault('provenance', {})
    if p.get('sources_checked') is False and all(s.get('checked_on') for s in it['sources']):
        p['sources_checked'] = True
        p['link_check'] = 'otomatis lewat API Wikipedia, ' + TODAY

# 2) item baru
new = []
for row in ITEMS_A + ITEMS_B + ITEMS_C + ITEMS_D + ITEMS_E:
    iid, title, cat, tags, aliases, summary, wts = row
    assert iid not in ids, iid
    srcs = []
    for t in wts:
        ft, ok = resolve(t)
        srcs.append({'title': f'{ft} (Wikipedia)', 'url': wurl(ft), 'publisher': 'Wikipedia', 'kind': 'encyclopedia',
                     'supports': '', 'checked_on': TODAY if ok else None})
    allok = all(s['checked_on'] for s in srcs)
    new.append({'id': iid, 'title': title, 'summary': summary, 'category': cat, 'tags': tags, 'aliases': aliases,
                'sources': srcs, 'related_items': [],
                'provenance': {'summary_written_by': 'ai', 'review_status': 'needs_human_review', 'sources_checked': allok,
                               'added_in': '0.3', **({'link_check': 'otomatis lewat API Wikipedia, ' + TODAY} if allok else {})}})
    ids.add(iid)
items = d['items'] + new
byid = {i['id']: i for i in items}

# 3) koneksi baru
seen = {frozenset((c['from'], c['to'])) for c in d['connections']}
ANALOGY = re.compile(r'sama-sama|seperti|mirip|versi |kebalikan|persis|ibarat|\bdua (cara|cerita|tonggak|bencana|pandemi|teka|permainan|epos|novel|situs|kerajaan|kubah|mesin|eksperimen|penjelajah|bias|bentuk|obat|ekosistem|tradisi|monumen|bunga|pelukis|penemuan|makhluk|permainan)')
nid = max(int(c['id'][1:]) for c in d['connections']) + 1
conns = list(d['connections'])
skipped = collections.Counter()
for a, b, k, reason in C_A + C_B + C_C + C_D + C_E + C_F:
    if not reason or a not in byid or b not in byid or a == b:
        skipped['bad'] += 1
        if reason and (a not in byid or b not in byid):
            print('unknown id', a, b, file=sys.stderr)
        continue
    key = frozenset((a, b))
    if key in seen:
        skipped['dup'] += 1
        continue
    seen.add(key)
    c = {'id': f'c{nid}', 'from': a, 'to': b, 'kind': 'near' if k == 'n' else 'unexpected', 'basis': 'interpretive',
         'reason': reason, 'provenance': {'reason_written_by': 'ai', 'review_status': 'needs_human_review', 'added_in': '0.3'}}
    nid += 1
    ev = None
    if (a, b) in linked: ev = a
    elif (b, a) in linked: ev = b
    if ev and not ANALOGY.search(reason):
        src = byid[ev]['sources'][0]
        c['basis'] = 'sourced'
        c['source_url'] = src['url']
        c['provenance'].update({'source_checked': False, 'evidence': 'wikipedia-link',
                                'evidence_note': f'Artikel Wikipedia “{src["title"].replace(" (Wikipedia)", "")}” menautkan ke artikel “{byid[b if ev == a else a]['sources'][0]['title'].replace(' (Wikipedia)', '')}”. Kalimat alasan ini belum dicocokkan kurator.'})
    conns.append(c)

# 4) related_items dan cek derajat
nb = collections.defaultdict(set); unx = collections.Counter()
for c in conns:
    nb[c['from']].add(c['to']); nb[c['to']].add(c['from'])
    if c['kind'] == 'unexpected':
        unx[c['from']] += 1; unx[c['to']] += 1
for it in items:
    it['related_items'] = sorted(set(it.get('related_items', [])) | nb[it['id']])
low = [(i['id'], len(nb[i['id']])) for i in items if len(nb[i['id']]) < 4]
nou = [i['id'] for i in items if unx[i['id']] == 0]

d['items'] = items
d['connections'] = conns
d['schema_version'] = '0.3-draft'
d['generated_on'] = TODAY
d['notes'] = ('Sampel terkurasi untuk The Unseen Library. v0.1 (40 item pertama): URL sumber dibuka kurator pada tanggal tercantum. '
              'v0.2 (added_in 0.2): URL dan koneksi bersumber dibuka Claude pada 2026-12-12 (sources_checked_by/source_checked_by = claude), lihat docs/cek-sumber-2026-12-12.md. '
              'v0.3 (added_in 0.3): judul Wikipedia dicek otomatis lewat API pada ' + TODAY + ' (judul ada, redirect diikuti); isi ringkasan belum dicocokkan dengan artikel. '
              'Koneksi v0.3 berbasis sourced hanya kalau artikel Wikipedia salah satu topik menautkan ke artikel pasangannya dan alasannya bukan analogi '
              '(provenance.evidence = wikipedia-link, source_checked false). Semua ringkasan dan alasan koneksi ditulis AI dan perlu ditinjau manusia. '
              'Field aliases berisi kata kunci tambahan (termasuk Inggris) untuk pencarian.')
if '--write' in sys.argv:
    json.dump(d, open(REPO, 'w'), ensure_ascii=False, indent=2)
st = collections.Counter((c['kind'], c['basis']) for c in conns if c['provenance'].get('added_in') == '0.3')
print(f'items {len(items)} conns {len(conns)} new_conns {sum(st.values())} {dict(st)} skipped {dict(skipped)} fixed_urls {fixed_urls} links {len(linked)}')
print('low', low)
print('no-unexpected', nou)
unver = [i['id'] for i in items if i['provenance'].get('sources_checked') is False]
print('unverified items', unver)
