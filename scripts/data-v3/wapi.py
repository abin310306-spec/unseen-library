import json, urllib.parse, urllib.request, time, sys
UA = {'User-Agent': 'UnseenLibraryLinkCheck/0.1 (static site source verification)'}
def api(p, lang='en'):
    p = {'format': 'json', 'formatversion': '2', **p}
    for a in range(8):
        try:
            r = json.load(urllib.request.urlopen(urllib.request.Request(f'https://{lang}.wikipedia.org/w/api.php?' + urllib.parse.urlencode(p), headers=UA), timeout=30))
            time.sleep(1.0)
            return r
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(4 * (a + 1))
    raise RuntimeError('rate limited')
