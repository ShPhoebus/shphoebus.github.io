"""From the root of ShPhoebus/arc-5kb, run python arc-probe.py [--full].
Exhaust task 007bbfb7. Test a local change, leaving the checkout untouched.
"""
import csv
import hashlib
import io
import itertools
import json
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

root = Path.cwd()
sys.path[:0] = [str(root), str(root / "generators.zip")]
from solver import solve
from tasks import task_007bbfb7 as tiles, task_3bd67248 as lines, task_9dfd6313 as transpose

def pack(src):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w') as z:
        z.writestr(zipfile.ZipInfo('__main__.py'), src,
                   compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    return buf.getvalue()

def examine(patched):
    errors = [0, 0]
    total = 0
    overlap = 0
    for n in range(2,9):
        for cells in itertools.combinations(range(9),n):
            rows, cols = zip(*(divmod(c,3) for c in cells))
            for color in range(1,10):
                sample=tiles.generate(rows,cols,color)
                x,y=sample['input'],sample['output']
                a,b=solve(x),patched(x)
                total+=1
                errors[0]+=int(a!=y)
                errors[1]+=int(b!=y)
                other = None
                if cells==(0,3,6):
                    other=lines.generate(3,color)
                elif cells==(0,4,8) and color==5:
                    other=transpose.generate(3,[],[],[],[1])
                if other:
                    assert x==other['input'] and a==b==other['output']!=y
                    overlap+=1
                else:
                    assert b==y
    print('007bbfb7, one vote per legal input:',total,'correct:',[total-e for e in errors],
          'verified conflicts:',overlap)

def run():
    src=(root/'solver.py').read_bytes()
    assert hashlib.sha256(src).hexdigest()=='c926d1543b37dae4c1017540f7160b3e2dafb6105b3cdc8a78598bde2a6f7a7f'
    pattern=b'if q and (a.diagonal()==5)'
    assert src.count(pattern)==1
    new=src.replace(pattern,b'if q and d[5]==h and (a.diagonal()==5)')
    old_pack=pack(src)
    new_pack=pack(new)
    print('ZIP app bytes using local zlib:',len(old_pack),'->',len(new_pack),flush=True)
    if old_pack!=(root/'solver.pyz').read_bytes():
        print('Recompressed archive differs from the published bytes. Check the Python/zlib version.')
    with tempfile.TemporaryDirectory() as name:
        tmp=Path(name)
        import runpy
        (tmp/'solver.py').write_bytes(new)
        (tmp/'solver.pyz').write_bytes(new_pack)
        examine(runpy.run_path(str(tmp/'solver.pyz'),run_name='policy')['solve'])
        if '--full' not in sys.argv:
            return
        for f in ['generators.zip','seed.txt','evaluate.py']:
            shutil.copyfile(root/f,tmp/f)
        plan=json.loads((root/'frozen.json').read_bytes())
        for f in plan['solvers']:
            raw=(tmp/f).read_bytes()
            plan['solvers'][f]={'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw)}
        (tmp/'frozen.json').write_text(json.dumps(plan))
        subprocess.run([sys.executable,'evaluate.py','--workers','5'],cwd=tmp,check=True)
        def table(f):
            with open(f,encoding='utf-8') as stream:
                return {r['task']:int(r['hits']) for r in csv.DictReader(stream)}
        a,b=table(root/'scores.csv'),table(tmp/'rerun/scores.csv')
        assert a.keys()==b.keys()
        print('Paired hits:',sum(a.values()),'->',sum(b.values()))
        print('Changed families:',[(k,a[k],b[k]) for k in a if a[k]!=b[k]])

if __name__=='__main__':
    run()
