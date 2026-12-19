"""Package only a verified local public WEBUS/CUV chapter for transfer."""
import hashlib
import json
import re
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

chapter, site, destination = int(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
num = f'{chapter:02}'
assert 3 <= chapter <= 21
def parse(p): return json.loads((site / p).read_text(encoding='utf-8'))
def encode(obj): return (json.dumps(obj, ensure_ascii=False, separators=(',', ':'))+'\n').encode()
size = 14 * 1024 * 1024
release = parse('data/release.json')
assert release['edition']=='WEBUS' and release['newAudioComplete']
catalog = [x for x in parse('data/catalog.json') if x['chapter']==chapter and x['implemented']]
assert catalog and all(r['audioReady'] and not r['rightsPending'] and r['id']==f'JOHN-{num}-{v:02}' for v,r in enumerate(catalog,1))
indexname = f'media/audio/chapter-{num}-index.json'
index = parse(indexname)
assert index['edition']=='WEBUS' and set(index['scriptureEntries'])=={r['id'] for r in catalog}
paths={indexname, *(f'data/lessons/{r["id"]}.json' for r in catalog)}
audio=list(index['entries'].values())
for value in index['scriptureEntries'].values(): audio.extend([value['full'],*value['groups'].values()])
for e in audio:
    assert re.fullmatch(r'\./media/audio/[a-f0-9]{64}\.bin',e['url'])
    paths.add(e['url'][2:])
data = [(f'data/chapter-{num}-catalog.json',encode(catalog))]
for name in sorted(paths):
    file = site/name
    assert file.is_file() and not file.is_symlink()
    data.append((name,file.read_bytes()))
destination.mkdir(parents=True,exist_ok=False)
batches=[[]]
used=0
for name, content in data:
    assert len(content)<size
    if batches[-1] and used+len(content)>size:
        batches.append([])
        used=0
    batches[-1].append((name,content))
    used+=len(content)
for i, batch in enumerate(batches,1):
    archive=destination/f'John-WEB-Chapter-{num}-Public-Candidate-{i:02}.zip'
    with ZipFile(archive,'w',ZIP_DEFLATED,compresslevel=2) as z:
        for name, content in batch: z.writestr(name,content)
    with ZipFile(archive) as z: assert not z.testzip()
    print(archive,archive.stat().st_size,hashlib.sha256(archive.read_bytes()).hexdigest())
