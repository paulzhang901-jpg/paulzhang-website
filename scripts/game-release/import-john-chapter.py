"""Import one verified WEB/CUV game chapter into an isolated website checkout."""
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path

root = Path('public/library/games/john')
files = [Path(x) for x in sys.argv[2:]]
chapter = int(sys.argv[1])
counts = (0,51,25,36,54,47,71,53,59,41,42,57,50,38,31,27,33,26,40,42,31,25)
num = f'{chapter:02}'
assert 3 <= chapter <= 21 and files

def read(path): return json.loads(path.read_text(encoding='utf-8'))
def encode(obj): return (json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n').encode()
def sha(data): return hashlib.sha256(data).hexdigest()

allowed = re.compile(rf'data/(?:lessons/JOHN-{num}-\d{{2}}|chapter-{num}-catalog)\.json|media/audio/(?:chapter-{num}-index\.json|[a-f0-9]{{64}}\.bin)')
entries = {}
for file in files:
    with zipfile.ZipFile(file) as archive:
        for n in archive.namelist():
            if n.endswith('/'): continue
            if n in entries or not allowed.fullmatch(n): raise ValueError(f'Unexpected or repeated package file: {n}')
            assert archive.getinfo(n).file_size <= 1024*1024, n
            entries[n] = archive.read(n)
old = read(root/'data/catalog.json')
assert old and max(r['chapter'] for r in old)==chapter-1
assert len(old)==sum(counts[1:chapter])
def payload(name):
    return json.loads(entries[name])
catalog = payload(f'data/chapter-{num}-catalog.json')
assert isinstance(catalog,list) and len(catalog)==counts[chapter]
web, cuv = (read(root/'data'/name) for name in ('scripture-source.json','cuv-source.json'))
writes = {}
for verse, row in enumerate(catalog,1):
    ident, key = (f'JOHN-{num}-{verse:02}', f'{chapter}:{verse}')
    assert row['id']==ident and row['chapter']==chapter and row['verse']==verse
    assert row['implemented'] and row['audioReady'] and not row['rightsPending']
    filename = 'data/lessons/'+ident+'.json'
    lesson = payload(filename)
    assert lesson['id']==ident and lesson['edition']=='WEBUS' and len(lesson['challenges'])==8, ident
    assert lesson['scripture']['en']==web[key] and lesson['scripture']['zh']==cuv[key], ident
    assert lesson.get('recordedAudioAvailable'),ident
    for private in ('source','sourceRef','recordingComparison','localReviewOnly'):
        lesson.pop(private,None)
    lesson['publicReviewStatus']='TEACHER_REVIEW_PENDING'
    writes[filename] = encode(lesson)

index_name=f'media/audio/chapter-{num}-index.json'
new_index=payload(index_name)
assert new_index.get('edition')=='WEBUS' and set(new_index['scriptureEntries'])=={r['id'] for r in catalog}
writes[index_name]=encode(new_index)
writes['data/catalog.json']=encode(old+catalog)
old_indexes=[read(root/f'media/audio/chapter-{ch:02}-index.json') for ch in range(1,chapter)]
audio_indexes=old_indexes+[new_index]
practice={k:v for idx in audio_indexes for k,v in idx['entries'].items()}
scripture={k:v for idx in audio_indexes for k,v in idx['scriptureEntries'].items()}
refs=list(practice.values())
for k,bundle in scripture.items():
    assert bundle['full']['text']==web[k[5:7].lstrip('0')+':'+k[8:].lstrip('0')],k
    refs.extend([bundle['full'],*bundle['groups'].values()])
# Validate every new chapter bank and all previous references against actual bytes.
cache={}
banks=set()
for idx in audio_indexes:
    options=list(idx['entries'].values())
    for v in idx['scriptureEntries'].values(): options.extend([v['full'],*v['groups'].values()])
    for e in options:
        assert e['container']=='mp3-bank-v1' and re.fullmatch(r'\./media/audio/[a-f0-9]{64}\.bin',e['url']),e
        name=e['url'][2:]
        if name not in cache:
            dest=root/name
            source=entries.get(name)
            if dest.exists():
                old_bytes=dest.read_bytes()
                if source is not None: assert source==old_bytes,name
                cache[name]=old_bytes
            else:
                if source is None: raise ValueError(f'Missing bank {name}')
                cache[name]=source
                writes[name]=source
        bank=cache[name]; offset,length=e['byteOffset'],e['byteLength']
        part=bank[offset:offset+length]
        assert offset>=0 and length>0 and len(part)==length and sha(part)==e['sha256'],name
        banks.add(name)
count=len(old)+len(catalog)
release=read(root/'data/release.json')
release.update(levels=count,challenges=count*8,chapters=list(range(1,chapter+1)),audioFiles=len(refs),scriptureVerses=len(scripture),thoughtGroupClips=sum(len(x['groups']) for x in scripture.values()),audioBanks=len(banks),playerRevision=f'john-public-ch{chapter}-1')
writes['data/release.json']=encode(release)
for name,data in writes.items():
    dest=root/name
    dest.write_bytes(data)
print(f'Chapter {chapter}: {len(catalog)} new playable lessons. {count} total, {count*8} challenges. Verified {len(banks)} banks without replacing prior banks.')
