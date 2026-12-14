# v205: gradi verziju za objavu - slike iz JS promenljivih idu u zasebne fajlove (brze ucitavanje), izgled isti
import re,base64,os,sys,hashlib
src=sys.argv[1]; out=sys.argv[2]
s=open(src).read()
os.makedirs(os.path.join(out,'img'),exist_ok=True)
ext={'image/webp':'webp','image/jpeg':'jpg','image/png':'png','image/gif':'gif','image/svg+xml':'svg'}
files=[]
def rep(m):
    name,mime,data=m.group(1),m.group(2),m.group(3)
    raw=base64.b64decode(data); h=hashlib.md5(raw).hexdigest()[:8]
    fn=f'img/{name}-{h}.{ext[mime]}'
    open(os.path.join(out,fn),'wb').write(raw); files.append(fn)
    return f"var {name} = '{fn}'"
s2=re.sub(r"var ([A-Z][A-Z0-9_]*) = 'data:(image/[a-z+]+);base64,([A-Za-z0-9+/=]+)'",rep,s)
open(os.path.join(out,'index.html'),'w').write(s2)
print(len(files),'files; html',len(s2)//1024,'KB')
open(os.path.join(out,'files.txt'),'w').write('\n'.join(files))
