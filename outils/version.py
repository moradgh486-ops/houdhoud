# À lancer après toute modification : refabrique Houdhoud Coran (dossier sourates/) à partir de Houdhoud (dodo/ se modifie directement),
# puis met à jour les listes de fichiers et versions, sinon les téléphones gardent l'ancienne appli.
import hashlib,json,os,re,shutil
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));C='sourates'
for f in('app.js','contenu.js','donnees.js','sourates.js','installer.js'):shutil.copy(f,C)
for d in('coran','tafsir','phonetique'):shutil.copytree(d,f'{C}/{d}',dirs_exist_ok=True)
os.makedirs(C+'/fonts',exist_ok=True)
for f in os.listdir('fonts'):
  if not re.search('kufi|ruqaa',f):shutil.copy('fonts/'+f,C+'/fonts')
open(C+'/style.css','w').write(open('style.css').read()+'\n'+open('outils/coran.css').read())
c=open('config.js').read();assert c.count('window.HOUD={')==1;open(C+'/config.js','w').write(c.replace('window.HOUD={','window.HOUD={coran:true,'))
h=open('index.html').read()
for x,y in(('<title>Houdhoud, apprendre l’arabe</title>','<title>Houdhoud Coran</title>'),('Apprendre à lire et à écrire l’arabe en partant de zéro.','Écouter le Coran verset par verset, avec le sens et des explications en français.'),('apple-mobile-web-app-title" content="Houdhoud"','apple-mobile-web-app-title" content="Houdhoud Coran"'),('Houdhoud arrive…','Chargement…'),('content="#ffffff"','content="#fbf8ef"'),('content="#0c1f2b"','content="#0a1d1a"')):
  assert h.count(x)==1,x;h=h.replace(x,y)
open(C+'/index.html','w').write(h)
m=json.load(open('manifest.webmanifest'));m.update(name='Houdhoud Coran',short_name='H. Coran',background_color='#0b6e62',theme_color='#0b6e62');json.dump(m,open(C+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
for R,pre in(('.','houdhoud-'),(C,'hcoran-'),('dodo','hdodo-')):
  F=[]
  for d,ds,fs in os.walk(R):
    if R=='.' and d=='.':ds[:]=[x for x in ds if x not in('.git','outils','coran','tafsir','phonetique',C,'dodo')] # coran et tafsir ne servent qu'à Houdhoud Coran
    F+=[os.path.relpath(os.path.join(d,f),R) for f in fs if f not in('sw.js','.nojekyll','index.html','README.md')]
  F.sort();v=hashlib.sha256(b''.join(open(f'{R}/{f}','rb').read() for f in F+['index.html'])+open('outils/sw.modele.js','rb').read()).hexdigest()[:12]
  open(R+'/sw.js','w').write(open('outils/sw.modele.js').read().replace('@PREFIXE@',pre).replace('@VERSION@',v).replace('@FICHIERS@',json.dumps(['./']+F)));print(R,len(F),'fichiers, version',v)
