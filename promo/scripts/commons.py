"""Search Wikimedia Commons for freely licensed media and download them.

  python3 scripts/commons.py search "<query>" [video|image] [outdir_for_thumbs]
  python3 scripts/commons.py get "File:Name.webm" <dest> [width]

Only keeps Public domain, CC0 and CC BY (no ShareAlike / NonCommercial), so the
footage can be cut into a commercial promo with attribution (see CREDITS.md).
"""
import json, os, re, sys, time, urllib.parse, urllib.request

UA = 'BenTVPromoBuilder/1.0 (https://blenevez-apptv.github.io/ben-tv/)'
API = 'https://commons.wikimedia.org/w/api.php'
OK = re.compile(r'^(public domain|pd|cc0|cc by( \d\.\d)?$|cc-by-\d\.\d$|cc by \d\.\d$)', re.I)


def call(params, tries=6):
    url = API + '?' + urllib.parse.urlencode({**params, 'format': 'json', 'maxlag': 5})
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60) as r:
                return json.load(r)
        except Exception as e:  # 429 / transient
            time.sleep(8 * (i + 1))
    raise SystemExit('API failed: ' + url)


def fetch(url, dest):
    for i in range(6):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=300) as r, open(dest, 'wb') as f:
                while chunk := r.read(1 << 20):
                    f.write(chunk)
            return
        except Exception:
            time.sleep(8 * (i + 1))
    raise SystemExit('download failed: ' + url)


def info(titles, thumbw=480):
    d = call({'action': 'query', 'titles': '|'.join(titles), 'prop': 'imageinfo',
              'iiprop': 'url|size|mime|extmetadata', 'iiurlwidth': thumbw})
    out = []
    for p in d['query']['pages'].values():
        if 'imageinfo' not in p:
            continue
        ii = p['imageinfo'][0]
        md = ii.get('extmetadata', {})
        lic = md.get('LicenseShortName', {}).get('value', '')
        artist = re.sub('<[^>]+>', '', md.get('Artist', {}).get('value', '')).strip()
        out.append({'title': p['title'], 'w': ii.get('width'), 'h': ii.get('height'), 'dur': ii.get('duration'),
                    'mime': ii.get('mime'), 'url': ii.get('url'), 'thumb': ii.get('thumburl'), 'license': lic,
                    'artist': artist, 'page': ii.get('descriptionurl')})
    return out


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'search':
        q, kind = sys.argv[2], sys.argv[3]
        outdir = sys.argv[4] if len(sys.argv) > 4 else None
        sq = q + (' filetype:video' if kind == 'video' else ' filetype:bitmap')
        d = call({'action': 'query', 'list': 'search', 'srsearch': sq, 'srnamespace': 6, 'srlimit': 40})
        titles = [x['title'] for x in d['query']['search']]
        res = []
        for i in range(0, len(titles), 20):
            res += info(titles[i:i + 20])
            time.sleep(1)
        res = [r for r in res if OK.match(r['license'].strip()) and (r['w'] or 0) >= (1280 if kind == 'video' else 1200)]
        for n, r in enumerate(res):
            print(f"[{n}] {r['title']} | {r['w']}x{r['h']} | {r['dur'] and round(r['dur'], 1)}s | {r['license']} | {r['artist'][:40]}")
            if outdir and r['thumb']:
                os.makedirs(outdir, exist_ok=True)
                fetch(r['thumb'], os.path.join(outdir, f'{n:02d}.jpg'))
                time.sleep(0.5)
        if outdir:
            json.dump(res, open(os.path.join(outdir, 'results.json'), 'w'), indent=1, ensure_ascii=False)
    elif cmd == 'get':
        title, dest = sys.argv[2], sys.argv[3]
        r = info([title])[0]
        fetch(r['url'], dest)
        print(json.dumps(r, ensure_ascii=False))
