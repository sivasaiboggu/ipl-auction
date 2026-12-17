import collections,json,fitz,sys,unicodedata,re
from pathlib import Path
source=Path(sys.argv[1]); out=Path(sys.argv[2]); doc=fitz.open(source)
pool=[]
for page in doc:
    rows=collections.defaultdict(list)
    for word in page.get_text('words'):
        rows[round(word[1],1)].append(word)
    for key, words in sorted(rows.items()):
        def cell(lo,hi):
            return ' '.join(w[4] for w in sorted(words,key=lambda w:w[0]) if lo<=(w[0]+w[2])/2<hi)
        serial=cell(50,72.5); group=cell(72.5,95.1); set_code=cell(95.1,117.7)
        if not (serial.isdigit() and group.isdigit() and re.fullmatch(r'[A-Z]+\d+',set_code)):continue
        name=' '.join(filter(None,[cell(117.7,178.1),cell(178.1,230.8)]))
        country=cell(230.8,279)
        typ=cell(366,419.9)
        price=cell(709.9,735.4)
        cap=cell(677.4,709.9)
        games=cell(602,616.5)
        assert name and country and price.isdigit() and typ in ('ALL-ROUNDER','BATTER','BOWLER','WICKETKEEPER') and cap in ('Capped','Uncapped','Associate'), (key,serial,name,country,typ,price,cap)
        role={'ALL-ROUNDER':'AR','BATTER':'Bat','WICKETKEEPER':'WK','BOWLER':'Spin' if 'SP' in set_code else 'Pace'}[typ]
        pool.append([int(serial),int(group),set_code,name,country,role,int(price),cap,int(games or 0)])
assert len(set(r[0] for r in pool))==len(pool)
assert len({(r[3],r[4]) for r in pool})==len(pool)
assert all(r[3].isascii() or not any(ord(x)<32 for x in r[3]) for r in pool)
pool.sort(key=lambda x:x[1])
out.write_text(json.dumps(pool,ensure_ascii=False,indent=None)+'\n')
print('Records and official sets:',len(pool),len({x[1] for x in pool}))
print(collections.Counter(x[4] for x in pool))
print(collections.Counter(x[7] for x in pool))
