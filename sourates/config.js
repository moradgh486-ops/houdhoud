// Version installable : la récitation vient directement de mp3quran.net (sourates entières, son d'origine).
window.HOUD={coran:true,audio:n=>`https://cdn.mp3quran.net/audio/saad-ghamdi/r1/${String(n).padStart(3,'0')}.mp3`,sens:n=>`https://cdn.islamic.network/quran/audio/128/fr.leclerc/${n}.mp3`,num:u=>+u.match(/(\d{3})\.mp3/)[1]};
