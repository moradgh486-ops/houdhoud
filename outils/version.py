# À lancer après toute modification : met à jour la liste des fichiers et la version dans sw.js,
# sinon les téléphones gardent l'ancienne appli. Usage : python3 outils/version.py
import hashlib,json,os,re
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
F=sorted(os.path.relpath(os.path.join(d,f)) for d,ds,fs in os.walk('.') if not re.match(r'\./(\.git|outils|tri-photos)(/|$)',d) for f in fs if f not in('sw.js','.nojekyll','index.html','README.md'))
v=hashlib.sha256(b''.join(open(f,'rb').read() for f in F+['index.html'])).hexdigest()[:12]
s=open('sw.js').read();s=re.sub(r"const V='houdhoud-[^']*',F=\[.*?\];",lambda m:f"const V='houdhoud-{v}',F={json.dumps(['./']+F)};",s,count=1,flags=re.S)
open('sw.js','w').write(s);print(len(F),'fichiers, version',v)
