// Tout le contenu pédagogique de l'application. Modifiable sans toucher au code.
const D = {};

// Lettres : caractère, nom, translittération, nom arabe (voix), monde, explication du son, astuce mémoire, tracé
D.letters = [
 ['ا','Alif','â','أَلِف',0,'Un « a » long. Sert aussi de support à la hamza (أ), le petit coup de glotte.','Droit comme un I : un poteau, tout seul.','Un trait vertical, de haut en bas.'],
 ['ب','Bâ’','b','بَاء',0,'Comme le « b » de bateau.','Un bateau avec un point sous la coque. B comme bateau, b comme en bas.','La coque de droite à gauche, puis le point dessous.'],
 ['ت','Tâ’','t','تَاء',0,'Comme le « t » de table.','Le même bateau, avec deux passagers à bord.','La coque de droite à gauche, puis deux points au-dessus.'],
 ['ث','Thâ’','th','ثَاء',0,'Le « th » de l’anglais think : la langue entre les dents.','Trois passagers : th comme three.','La coque de droite à gauche, puis trois points au-dessus.'],
 ['ن','Noûn','n','نُون',0,'Comme le « n » de nuit.','Un bol profond et un noyau au milieu.','Un bol bien creux de droite à gauche, puis un point au-dessus.'],
 ['ي','Yâ’','y','يَاء',1,'Le « y » de yaourt, ou un « i » long.','Un cygne qui nage, avec deux points sous l’eau.','La tête du cygne, son grand ventre vers la gauche, puis deux points dessous.'],
 ['م','Mîm','m','مِيم',1,'Comme le « m » de maman.','Une petite tête ronde avec une longue queue.','Une petite boucle, puis la queue qui descend.'],
 ['ه','Hâ’','h','هَاء',1,'Un « h » soufflé, comme l’anglais hello.','Un petit nœud, léger comme un souffle.','Une boucle fermée, d’un seul geste.'],
 ['ل','Lâm','l','لَام',2,'Comme le « l » de lune.','Un grand hameçon : on pêche le L.','Du haut vers le bas, puis le crochet vers la gauche.'],
 ['ك','Kâf','k','كَاف',2,'Comme le « k » de kiwi.','Un fauteuil avec un petit coussin dedans.','Le dossier, l’assise vers la gauche, puis le petit signe à l’intérieur.'],
 ['و','Wâw','w','وَاو',2,'Le « w » de week-end, ou un « ou » long.','Un 9 qui glisse sous la ligne. Waouh !','Une petite boucle, puis la queue sous la ligne.'],
 ['د','Dâl','d','دَال',3,'Comme le « d » de dune.','Un angle, comme un coude plié.','De haut en bas, puis un petit retour à gauche.'],
 ['ذ','Dhâl','dh','ذَال',3,'Le « th » de l’anglais this : la langue entre les dents.','Le dâl avec une mouche posée dessus.','Comme le dâl, puis un point au-dessus.'],
 ['ر','Râ’','r','رَاء',3,'Un « r » roulé, comme en espagnol ou en italien.','Un toboggan qui plonge sous la ligne.','Une courbe qui descend vers la gauche.'],
 ['ز','Zây','z','زَاي',3,'Comme le « z » de zèbre.','Le toboggan avec une abeille au-dessus : zzz.','Comme le râ’, puis un point au-dessus.'],
 ['س','Sîn','s','سِين',4,'Comme le « s » de soleil.','Des petites vagues : sss, le bruit de la mer.','Trois petites dents, puis un grand bol vers la gauche.'],
 ['ش','Chîn','ch','شِين',4,'Comme le « ch » de chat.','Les vagues avec trois gouttes d’écume : chhh.','Comme le sîn, puis trois points au-dessus.'],
 ['ص','Sâd','ṣ','صَاد',4,'Un « s » lourd et grave : la bouche s’arrondit, la langue se creuse.','Un œil allongé et un grand bol.','Une boucle allongée, une petite dent, puis le bol.'],
 ['ض','Dâd','ḍ','ضَاد',4,'Un « d » lourd et grave. L’arabe est surnommé « la langue du dâd ».','Le sâd avec un point : l’œil et son sourcil.','Comme le sâd, puis un point au-dessus.'],
 ['ج','Jîm','j','جِيم',5,'Le « dj » de Djibouti.','Un ventre rond avec un bijou dedans.','Un petit trait en haut, puis le grand ventre, puis le point dedans.'],
 ['ح','Hâ’ fort','ḥ','حَاء',5,'Un souffle chaud du fond de la gorge, comme pour faire de la buée sur une vitre.','Le ventre vide : on souffle tout l’air.','Un petit trait en haut, puis le grand ventre. Aucun point.'],
 ['خ','Khâ’','kh','خَاء',5,'La « jota » espagnole : un raclement léger.','Un point au-dessus, comme un chat dans la gorge.','Comme le hâ’, puis un point au-dessus.'],
 ['ط','Tâ’ lourd','ṭ','طَاء',6,'Un « t » lourd et grave.','Une boucle avec un mât : un voilier.','La boucle allongée, puis le mât vertical.'],
 ['ظ','Zâ’ lourd','ẓ','ظَاء',6,'Le « th » de this, mais lourd et grave.','Le voilier avec un oiseau à côté du mât.','Comme le tâ’ lourd, puis un point.'],
 ['ع','‘Ayn','ʿ','عَيْن',6,'Une contraction au fond de la gorge. Rien d’équivalent en français : écoute et imite.','Une bouche grande ouverte. Son nom veut dire « œil ».','Un petit croissant en haut, puis un grand dessous.'],
 ['غ','Ghayn','gh','غَيْن',6,'Le « r » français de Paris !','Le ‘ayn avec un point : celui-là, tu sais déjà le dire.','Comme le ‘ayn, puis un point au-dessus.'],
 ['ف','Fâ’','f','فَاء',7,'Comme le « f » de fée.','Une tête ronde, un point, un long corps allongé.','La petite boucle, le corps vers la gauche, puis un point.'],
 ['ق','Qâf','q','قَاف',7,'Un « k » prononcé très au fond, contre la luette.','Une tête avec deux yeux et un ventre profond.','La petite boucle, le bol profond, puis deux points.']
].map(([c,n,t,v,w,s,m,d])=>({c,n,t,v,w,s,m,d}));

// Mondes communs aux deux parcours. co : couleur du monde
D.worlds = [
 {t:'Le port',s:'Les lettres-bateaux',co:'#0f9fc4',k:'voy'},
 {t:'L’oasis',s:'Le cygne, la boucle et le souffle',co:'#1f9d63',k:'long'},
 {t:'Le grand large',s:'L’hameçon et le fauteuil',co:'#2b62d9',k:'hamza'},
 {t:'Les dunes',s:'Les lettres solitaires',co:'#e8871e',k:'solo'},
 {t:'La plage',s:'Les vagues, légères et lourdes',co:'#e0476f',k:'chadda'},
 {t:'La montagne',s:'Les ventres ronds',co:'#7a5ad0',k:'tanwin'},
 {t:'Le souk',s:'Le son des profondeurs',co:'#c8452f',k:'marbuta'},
 {t:'La médina',s:'Les deux dernières lettres',co:'#0e8c84',k:'al'}
];

// Leçons de lecture : exemples [arabe, lecture, explication]
D.concepts = {
 voy:{t:'Les petites voyelles',p:'En arabe, les lettres sont des consonnes. Les voyelles courtes sont de petits signes posés dessus ou dessous.',
  ex:[['بَ','ba','Fatha : un trait au-dessus, « a »'],['بِ','bi','Kasra : un trait en dessous, « i »'],['بُ','bou','Damma : une petite boucle, « ou »'],['أَبْ','ab','Soukoûn : un rond, aucune voyelle après']],mark:1},
 long:{t:'Les voyelles longues',p:'Pour allonger une voyelle, on ajoute une lettre : on tient le son deux fois plus longtemps. Cela change le sens des mots.',
  ex:[['بَا','bâ','ا allonge le « a »'],['بِي','bî','ي allonge le « i »'],['بُو','boû','و allonge le « ou »']],mark:1},
 hamza:{t:'La hamza',p:'La hamza (ء) est un petit coup de glotte, comme entre les deux « o » de « coopérer ». Elle s’assoit souvent sur une autre lettre.',
  ex:[['أَ','a','Hamza sur l’alif, avec « a »'],['إِ','i','Hamza sous l’alif, avec « i »'],['أُ','ou','Hamza sur l’alif, avec « ou »'],['آ','â','Madda : hamza et « a » long réunis']]},
 solo:{t:'Les six solitaires',p:'Six lettres ne s’attachent jamais à la lettre suivante : ا د ذ ر ز و. Après elles, le mot fait une petite coupure.',
  ex:[['دَار','dâr','Rien ne s’attache : trois lettres séparées'],['نُور','noûr','Le noûn s’attache au wâw, puis coupure'],['بَارِد','bârid','Trois coupures dans un seul mot']]},
 chadda:{t:'La chadda, qui double',p:'Ce petit signe (ّ) double la lettre : on appuie dessus.',
  ex:[['أُمّ','oumm','Le mîm est doublé'],['سُكَّر','soukkar','On appuie sur le k'],['رَبّ','rabb','Le bâ’ est doublé']]},
 tanwin:{t:'Le tanwîn, la finale en « n »',p:'À la fin d’un nom, un signe doublé ajoute le son « n ». C’est l’équivalent de « un » ou « une ».',
  ex:[['بَابٌ','bâboun','Double damma : « oun »'],['بَابًا','bâban','Double fatha, souvent avec un alif : « an »'],['بَابٍ','bâbin','Double kasra : « in »']]},
 marbuta:{t:'Deux finales à connaître',p:'Ces deux formes n’existent qu’à la fin des mots.',
  ex:[['جَنَّة','janna','ة tâ’ marboûta : marque souvent le féminin'],['سَنَة','sana','ة se lit « a » quand on s’arrête'],['عَلَى','ʿalâ','ى alif maqsoûra : un « â » sans points']]},
 al:{t:'L’article « al »',p:'« Le, la, les » se dit ال. Devant certaines lettres, dites solaires, le « l » disparaît et la lettre double.',
  ex:[['الْقَمَر','al-qamar','Lettre lunaire : on entend le « l »'],['الشَّمْس','ach-chams','Lettre solaire : le « l » s’efface'],['النُّور','an-noûr','Lettre solaire : on double le n']]},
 mushaf:{t:'Les signes du moushaf',p:'Le texte du Coran utilise quelques signes que l’on voit rarement ailleurs.',q:1,
  ex:[['ٱ','','Hamzat al-wasl : se lie au mot précédent, se tait en liaison'],['ـٰ','','Petit alif suscrit : un « a » long'],['ـٓ','','Madda : on allonge davantage'],['ۡ','','Soukoûn du moushaf : aucune voyelle'],['ۥ','','Petit wâw : un « ou » long']]}
};

// Vocabulaire : [arabe, français, lecture, image]
const M=[
 [['بَاب','porte','bâb','door'],['أَب','père','ab','man-beard'],['بِنْت','fille','bint','girl'],['اِبْن','fils','ibn','boy'],['أَنَا','moi','ana',''],['أَنْتَ','toi (homme)','anta',''],['نَبَات','plante','nabât','herb']],
 [['بَيْت','maison','bayt','house'],['مَاء','eau','mâ’','droplet'],['هُنَا','ici','hounâ',''],['نَائِم','endormi','nâ’im','sleeping-face'],['يَمِين','droite','yamîn',''],['مِينَاء','port','mînâ’','anchor']],
 [['كِتَاب','livre','kitâb','open-book'],['كَلْب','chien','kalb','dog-face'],['مَلِك','roi','malik','crown'],['كُوب','tasse','koûb','teacup-without-handle'],['لَيْل','nuit','layl','night-with-stars'],['مَال','argent','mâl','money-bag'],['لَا','non','lâ','cross-mark'],['ثُوم','ail','thoûm','garlic']],
 [['وَلَد','garçon','walad','boy'],['نَار','feu','nâr','fire'],['نُور','lumière','noûr','light-bulb'],['وَرْد','roses','ward','rose'],['مَوْز','bananes','mawz','banana'],['دِيك','coq','dîk','rooster'],['بَارِد','froid','bârid','cold-face'],['أَرْنَب','lapin','arnab','rabbit-face']],
 [['شَمْس','soleil','chams','sun'],['سَمَك','poisson','samak','fish'],['أَسَد','lion','asad','lion'],['شَاي','thé','chây','teapot'],['بَيْض','œufs','bayḍ','egg'],['أُمّ','mère','oumm','woman'],['سُكَّر','sucre','soukkar','candy'],['صَابُون','savon','ṣâboûn','soap']],
 [['خُبْز','pain','khoubz','bread'],['جَمَل','chameau','jamal','camel'],['بَحْر','mer','baḥr','water-wave'],['جَبَل','montagne','jabal','mountain'],['حَلِيب','lait','ḥalîb','glass-of-milk'],['دَجَاج','poulet','dajâj','chicken'],['حِصَان','cheval','ḥiṣân','horse'],['أَخ','frère','akh','boy'],['أُخْت','sœur','oukht','girl']],
 [['عَيْن','œil','ʿayn','eye'],['عَسَل','miel','ʿasal','honey-pot'],['طَبِيب','médecin','ṭabîb','man-health-worker'],['مَطَر','pluie','maṭar','cloud-with-rain'],['عِنَب','raisin','ʿinab','grapes'],['مَطْبَخ','cuisine','maṭbakh','cooking'],['شَارِع','rue','châriʿ','motorway'],['بِطِّيخ','pastèque','biṭṭîkh','watermelon']],
 [['قَلَم','stylo','qalam','pen'],['قَلْب','cœur','qalb','red-heart'],['سَيَّارَة','voiture','sayyâra','automobile'],['مَدْرَسَة','école','madrasa','school'],['هَاتِف','téléphone','hâtif','mobile-phone'],['تُفَّاحَة','pomme','touffâḥa','red-apple'],['قِطَّة','chatte','qiṭṭa','cat'],['قَمَر','lune','qamar','crescent-moon'],['قَهْوَة','café','qahwa','hot-beverage'],['زَهْرَة','fleur','zahra','hibiscus']]
];
const Q=[
 [['أَنَا','moi','ana',''],['أَنْتَ','toi (homme)','anta',''],['بَاب','porte','bâb','door'],['نَبَات','plante','nabât','herb'],['اِبْن','fils','ibn','boy'],['بَنَات','filles','banât','girl']],
 [['مَاء','eau','mâ’','droplet'],['بَيْت','maison','bayt','house'],['إِيمَان','foi','îmân',''],['يَتِيم','orphelin','yatîm',''],['أَمِين','digne de confiance','amîn','handshake'],['يَمِين','droite','yamîn','']],
 [['كِتَاب','livre','kitâb','open-book'],['مَلِك','roi','malik','crown'],['لَيْل','nuit','layl','night-with-stars'],['يَوْم','jour','yawm','sunrise'],['مَال','biens, argent','mâl','money-bag'],['هُوَ','lui','houwa',''],['مَوْت','mort','mawt','wilted-flower']],
 [['نُور','lumière','noûr','light-bulb'],['نَار','feu','nâr','fire'],['دِين','religion','dîn',''],['ذِكْر','rappel','dhikr',''],['دَار','demeure','dâr','house'],['زَيْت','huile','zayt','olive'],['وَلَد','enfant','walad','boy'],['نَهَار','journée','nahâr','sun-with-face']],
 [['رَبّ','Seigneur','rabb',''],['شَمْس','soleil','chams','sun'],['سَلَام','paix','salâm','dove'],['صَبْر','patience','ṣabr',''],['نَاس','gens','nâs','busts-in-silhouette'],['أَرْض','terre','arḍ','globe-showing-europe-africa'],['سَمَاء','ciel','samâ’','cloud'],['شُكْر','gratitude','choukr','folded-hands']],
 [['حَمْد','louange','ḥamd',''],['خَيْر','bien','khayr',''],['مَسْجِد','mosquée','masjid','mosque'],['حَجّ','pèlerinage','ḥajj','kaaba'],['جَبَل','montagne','jabal','mountain'],['بَحْر','mer','baḥr','water-wave'],['نَجْم','étoile','najm','star'],['رُوح','âme, esprit','roûḥ',''],['أَجْر','récompense','ajr','']],
 [['عَبْد','serviteur','ʿabd',''],['عِلْم','savoir','ʿilm','books'],['صِرَاط','voie, chemin','ṣirâṭ','motorway'],['عَيْن','œil, source','ʿayn','eye'],['غَيْب','l’invisible','ghayb',''],['عَظِيم','immense','ʿaẓîm',''],['طَعَام','nourriture','ṭaʿâm','bread'],['عَدْل','justice','ʿadl','balance-scale']],
 [['قُرْآن','Coran','qour’ân','green-book'],['قَلْب','cœur','qalb','red-heart'],['حَقّ','vérité','ḥaqq',''],['قَمَر','lune','qamar','crescent-moon'],['صَلَاة','prière','ṣalâ',''],['زَكَاة','aumône','zakâ',''],['جَنَّة','jardin, paradis','janna','palm-tree'],['رَحْمَة','miséricorde','raḥma',''],['آيَة','verset, signe','âya',''],['خَلَقَ','il a créé','khalaqa','']]
];
const W=l=>l.map(([a,f,t,i])=>({a,f,t,i}));
D.tracks = {
 msa:{name:'Arabe littéraire',words:M.map(W),extra:[
  {t:'Bonjour !',s:'Saluer et se présenter',co:'#e8871e',words:W([['مَرْحَبًا','bonjour, bienvenue','marḥaban','waving-hand'],['السَّلَامُ عَلَيْكُمْ','que la paix soit sur vous','as-salâmou ʿalaykoum','dove'],['شُكْرًا','merci','choukran','folded-hands'],['نَعَمْ','oui','naʿam','check-mark-button'],['مِنْ فَضْلِكَ','s’il te plaît','min faḍlik','smiling-face-with-smiling-eyes'],['صَبَاحُ الْخَيْرِ','bonjour (le matin)','ṣabâḥou l-khayr','sunrise'],['مَسَاءُ الْخَيْرِ','bonsoir','masâ’ou l-khayr','sunset'],['كَيْفَ حَالُكَ؟','comment vas-tu ?','kayfa ḥâlouk',''],['أَنَا بِخَيْرٍ','je vais bien','ana bi-khayr','thumbs-up'],['مَا اسْمُكَ؟','comment t’appelles-tu ?','mâ smouk',''],['مَعَ السَّلَامَةِ','au revoir','maʿa s-salâma','handshake']])},
  {t:'Les chiffres',s:'Compter jusqu’à dix',co:'#2b62d9',words:W([['وَاحِد','un','wâḥid','#١'],['اِثْنَان','deux','ithnân','#٢'],['ثَلَاثَة','trois','thalâtha','#٣'],['أَرْبَعَة','quatre','arbaʿa','#٤'],['خَمْسَة','cinq','khamsa','#٥'],['سِتَّة','six','sitta','#٦'],['سَبْعَة','sept','sabʿa','#٧'],['ثَمَانِيَة','huit','thamâniya','#٨'],['تِسْعَة','neuf','tisʿa','#٩'],['عَشَرَة','dix','ʿachara','#١٠']])},
  {t:'Les couleurs',s:'Repeindre le monde',co:'#e0476f',words:W([['أَحْمَر','rouge','aḥmar','@#e23b3b'],['أَزْرَق','bleu','azraq','@#2b7de0'],['أَخْضَر','vert','akhḍar','@#2fa84f'],['أَصْفَر','jaune','aṣfar','@#ffd028'],['أَبْيَض','blanc','abyaḍ','@#ffffff'],['أَسْوَد','noir','aswad','@#1c1c1c'],['بُنِّيّ','marron','bounnî','@#8a5530'],['وَرْدِيّ','rose','wardî','@#ff8fb8']])},
  {t:'Mes premières phrases',s:'Assembler les mots',co:'#0e8c84',words:[],phrases:[['هَٰذَا كِتَابٌ','C’est un livre.'],['الْبَيْتُ كَبِيرٌ','La maison est grande.'],['أَيْنَ الْبَابُ؟','Où est la porte ?'],['أَنَا مِنْ فَرَنْسَا','Je viens de France.'],['أَشْرَبُ الْمَاءَ','Je bois de l’eau.'],['أُحِبُّ الْقَهْوَةَ','J’aime le café.'],['هَٰذِهِ مَدْرَسَةٌ جَمِيلَةٌ','C’est une belle école.'],['الْقِطَّةُ فِي الْبَيْتِ','La chatte est dans la maison.'],['الْوَلَدُ يَقْرَأُ الْكِتَابَ','Le garçon lit le livre.'],['أَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ','J’apprends la langue arabe.']].map(([a,f])=>({a,f}))}
 ]},
 cor:{name:'Arabe coranique',words:Q.map(W),extra:[
  {t:'Les mots-clés',s:'Ceux qui reviennent partout',co:'#e8871e',k:'mushaf',words:W([['اللَّه','Allah','Allâh',''],['مِنْ','de, parmi','min',''],['فِي','dans','fî',''],['عَلَى','sur','ʿalâ',''],['إِلَى','vers','ilâ',''],['إِنَّ','certes','inna',''],['الَّذِينَ','ceux qui','alladhîna',''],['قَالَ','il a dit','qâla',''],['قُلْ','dis !','qoul',''],['كَانَ','il était','kâna',''],['ثُمَّ','puis','thoumma','']])},
  {t:'Al-Fâtiha',s:'L’Ouverture, sourate 1',co:'#1f9d63',words:[],verses:[['1:1','1:2','1:3','1:4'],['1:5','1:6','1:7']]},
  {t:'Al-Ikhlâs et Al-Kawthar',s:'Sourates 112 et 108',co:'#2b62d9',words:[],verses:[['112:1','112:2','112:3','112:4'],['108:1','108:2','108:3']]},
  {t:'Les sourates protectrices',s:'Al-‘Asr, Al-Falaq, An-Nâs',co:'#7a5ad0',words:[],verses:[['103:1','103:2','103:3'],['113:1','113:2','113:3','113:4','113:5'],['114:1','114:2','114:3','114:4','114:5','114:6']]}
 ]}
};
// Sens mot à mot, dans l'ordre des mots du verset (sens approché, rédigé pour l'application)
D.gloss = {
'1:1':'Au nom|d’Allah|le Tout Miséricordieux|le Très Miséricordieux','1:2':'La louange|est à Allah|Seigneur|des mondes','1:3':'le Tout Miséricordieux|le Très Miséricordieux','1:4':'Maître|du Jour|de la Rétribution','1:5':'C’est Toi que|nous adorons|et c’est Toi|dont nous implorons l’aide','1:6':'Guide-nous|sur le chemin|droit','1:7':'le chemin|de ceux|que Tu as comblés de bienfaits|(sur eux)|non pas|de ceux qui ont encouru la colère|(contre eux)|ni|des égarés',
'103:1':'Par le temps !','103:2':'Certes|l’être humain|est vraiment dans|la perdition','103:3':'sauf|ceux qui|ont cru|et ont accompli|les bonnes œuvres|et se sont recommandé|la vérité|et se sont recommandé|la patience',
'108:1':'Certes, Nous|t’avons accordé|l’Abondance','108:2':'Prie donc|pour ton Seigneur|et sacrifie','108:3':'Certes|celui qui te hait|c’est lui|qui est sans postérité',
'112:1':'Dis|Il est|Allah|Unique','112:2':'Allah|le Seul imploré par tous','112:3':'Il n’a pas|engendré|et n’a pas|été engendré','112:4':'et ne… pas|est|à Lui|égal|personne',
'113:1':'Dis|je cherche refuge|auprès du Seigneur|de l’aube naissante','113:2':'contre|le mal|de ce qu’|Il a créé','113:3':'et contre|le mal|de l’obscurité|quand|elle s’étend','113:4':'et contre|le mal|de celles qui soufflent|sur|les nœuds','113:5':'et contre|le mal|de l’envieux|quand|il envie',
'114:1':'Dis|je cherche refuge|auprès du Seigneur|des hommes','114:2':'Souverain|des hommes','114:3':'Dieu|des hommes','114:4':'contre|le mal|du tentateur|qui se dérobe','114:5':'celui qui|souffle le mal|dans|les poitrines|des hommes','114:6':'parmi|les djinns|et les hommes'};
if(typeof module!=='undefined')module.exports=D;
