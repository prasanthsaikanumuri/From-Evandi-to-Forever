'use strict';
const stage=document.getElementById('stage'),music=document.getElementById('music'),topbar=document.getElementById('topbar'),footer=document.getElementById('footer'),progress=document.getElementById('progress');
const NEW_YEAR=Date.parse('2027-01-01T00:00:00+05:30');
const rotations=new Set([1,2,3,4,5,6,16,17,18,20,22,24,25,26,27]);
const src=(n,kind='preview')=>'photos/'+(kind==='original'?'':kind+'/')+String(n).padStart(2,'0')+'.webp';
const photo=(n,cls='',alt='A memory of Sai Prasanth and Ramya',kind='preview')=>'<div class="photo '+cls+'"><img '+(rotations.has(n)?'class="rot" ':'')+'src="'+src(n,kind)+'" data-original="'+src(n,'original')+'" alt="'+alt+'" decoding="async" fetchpriority="'+(kind==='thumb'?'low':'high')+'"></div>';
// Preload all photos progressively into the browser's image/HTTP cache.
function warmImages(urls,concurrency){
  let i=0;
  const worker=async()=>{while(i<urls.length){
    const url=urls[i++];
    await new Promise(resolve=>{const img=new Image();img.fetchPriority='low';img.onload=img.onerror=resolve;img.src=url;});
  }};
  return Promise.all(Array.from({length:concurrency},worker));
}
function preloadPhotos(){
  const ids=[...new Set([...film.map(f=>f.n),...pages.flatMap(p=>p.photos),...confession.map(f=>f.n),...Array.from({length:28},(_,i)=>i+1)])];
  const display=ids.flatMap(n=>[src(n),src(n,'thumb')]);
  // The compact display images are cached first; full-resolution copies follow at lower concurrency.
  return warmImages(display,4).then(()=>warmImages(ids.map(n=>src(n,'original')),2));
}
// The original is a fallback if an optimized image cannot load (e.g. an incomplete GitHub upload).
document.addEventListener('error',e=>{const img=e.target;if(img instanceof HTMLImageElement&&img.dataset.original&&img.getAttribute('src')!==img.dataset.original)img.src=img.dataset.original;},true);
const dots=(n,i)=>'<div class="dots" aria-label="Page '+(i+1)+' of '+n+'">'+Array.from({length:n},(_,j)=>'<i class="'+(i===j?'on':'')+'"></i>').join('')+'</div>';
const cta=(s,id='next',secondary=false)=>'<button class="cta '+(secondary?'secondary':'')+'" id="'+id+'">'+s+'</button>';
let scene='gate',unlocked=false,started=false,muted=false,track='',filmIndex=0,filmPlaying=true,filmTimer=null,bookPage=0,bookImage=0,poemLine=0,futurePage=0,confessIndex=0,countTimer=null,midnightCelebrated=false,previousScene=null,complete=new Set(),celebrating=false,toastTimer,filmElapsed=0;
let lastTime=Date.now(),realAfter=lastTime>=NEW_YEAR;
const tracks={soft:'music/soft.mp3',heart:'music/heart.mp3',grand:'music/grand.mp3'};
const poem=[
'Before I knew your voice, my heart already knew your name.',
'One look, and the world somehow never felt the same.',
'Through sweet little dates and laughter that refused to end,',
'I found my love, my home, my closest friend.',
'Bangaram, Nanna, Teddy — in every little way,',
'You make the ordinary my favourite part of every day.',
'My Bujji, my Srimathi, whatever life may bring,',
'I will hold your hand through every season and everything.',
'In every lifetime, in every universe, I would still choose you, Ramya. ♥'
];
const film=[
{n:5, title:'Two little hearts',caption:'Two different childhoods, one beautiful destiny.'},
{n:2, title:'And then there was me...',caption:'A boy who had no idea how beautiful life was about to become.'},
{n:6,title:'And then there was you.',caption:'The very first moment I saw you, I knew.'},
{n:1,title:'One meeting. One beginning.',caption:'Our parents brought us together. My heart found its forever.'},
{n:24,title:'Sai Prasanth & Ramya',caption:'A story we get to write together.'}
];
const pages=[
{title:'When destiny introduced us',sub:'THE FIRST CHAPTER',text:'Our parents arranged our first wedding meeting. I still remember seeing you for the very first time, Ramya. In that moment, I knew that you were the person I wanted beside me for the rest of my life.',photos:[5,1,2,3,4,6],cap:'Two paths, one destiny.'},
{title:'Sweet beginnings',sub:'DE CHOCOLATIER',text:'The time we spent together at De Chocolatier is one of the memories that always makes me smile. Just you, me, something sweet, and the happiness of being together.',photos:[14,12,11,7,8,9],cap:'Life is sweeter with you.'},
{title:'Our little movie night',sub:'A NIGHT TO REMEMBER',text:'It wasn’t just about the movie. It was about being beside you, sharing a little moment, and keeping this memory close. Being with you makes even the simplest night special, Bujji.',photos:[10],cap:'My favourite company.'},
{title:'The day we became engaged',sub:'26 NOVEMBER 2026',text:'Every single moment that day was special to me. From seeing you looking so beautiful to celebrating with everyone, it was a day I will always hold close to my heart.',photos:[15,16,17,18,19,23,28],cap:'A day full of love.'},
{title:'My favourite words',sub:'THE MOMENT I WILL NEVER FORGET',text:'You called me Evandi in front of everyone, and you proposed to me. Of all the beautiful memories of that day, this one holds a truly special place in my heart.',quote:'“Evandi, I Love you”',photos:[21,20,22],cap:'A moment that became forever.'},
{title:'From you and me to us',sub:'OUR FOREVER BEGINS',text:'My beautiful Srimathi, every photo is a little reminder of how lucky I am. I cannot wait for all the moments we have yet to make together.',photos:[26,25,24,27],cap:'Today, tomorrow, always.'}
];
const future=[
{symbol:'♥',title:'Through every season',text:'I promise to stand beside you through every joy and every challenge. We will grow together, listen to each other and find our way, hand in hand.',label:'OUR JOURNEY'},
{symbol:'⌂',title:'A home filled with love',text:'I dream of a beautiful life with you — a home filled with warmth, laughter, peace, family and the little traditions that will be ours.',label:'OUR DREAM HOME'},
{symbol:'✧',title:'A world to discover',text:'Let’s explore new places, celebrate each other’s achievements, support our dreams and make countless new memories together.',label:'OUR ADVENTURES'},
{symbol:'∞',title:'A lifetime of choosing you',text:'I promise to love you, respect you, support every dream you hold, and choose you every single day. Not only today, but through every chapter of our forever.',label:'OUR FOREVER PROMISE'}
];
const confession=[
{n:27,title:'My Ramya, my everything.',text:'A meeting arranged by our parents became the beginning of something I had always hoped for. The first moment I saw you, I knew. And as our relationship grew, every little memory with you made my world more beautiful.',tag:'A meeting written by destiny'},
{n:20,title:'My Bangaram, my home.',text:'De Chocolatier, our movie night, every little laugh, and every moment of our engagement — I treasure them all. When you said “Evandi, I Love you” in front of everyone, it became a memory I’ll carry for the rest of my life. I love everything about you, my Nanna, Teddy, Srimathi and Bujji.',tag:'26 November 2026'},
{n:25,title:'My forever promise.',text:'“No matter what life brings, I’ll choose you every single day—you are my home, my happiness, and my forever.”',tag:'With all my love, your Evandi'}
];
function on(id,fn){const e=document.getElementById(id);if(e)e.addEventListener('click',fn)}
function stopFilm(){clearTimeout(filmTimer);filmTimer=null}
function showToast(msg){const el=document.getElementById('toast');el.textContent=msg;el.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',2800)}
function setTrack(name){if(!started||muted)return;if(track!==name){track=name;music.src=tracks[name];music.volume=.62;music.load()}music.play().catch(()=>{document.getElementById('sound').setAttribute('title','Tap to play music')})}
function toggleMusic(){if(!started){showToast('Music begins with our story.');return;}muted=!muted;const b=document.getElementById('sound');b.classList.toggle('muted',muted);b.setAttribute('aria-label',muted?'Play music':'Mute music');if(muted)music.pause();else setTrack(scene==='finale'||scene==='count'?'grand':scene==='letter'||scene==='confession'||scene==='future'?'heart':'soft')}
document.getElementById('sound').addEventListener('click',toggleMusic);
function startSlideshow(){if(!unlocked)return;started=true;filmIndex=0;filmPlaying=true;render('film')}
document.getElementById('home').setAttribute('aria-label','Return to our slideshow');
document.getElementById('home').addEventListener('click',startSlideshow);
function render(name){if(name!=='film')stopFilm();if(name!=='count'&&countTimer){clearInterval(countTimer);countTimer=null}scene=name;document.body.dataset.scene=name;celebrating=name==='finale';topbar.hidden=name==='gate';footer.hidden=name==='gate';stage.innerHTML='';const pct={gate:0,opening:6,film:18,stars:30+complete.size*14,envelope:34,letter:38,book:47,future:62,confession:83,count:94,finale:100}[name]||0;progress.style.width=pct+'%';
switch(name){case 'gate':gate();break;case 'opening':opening();break;case 'film':drawFilm();break;case 'stars':stars();break;case 'envelope':envelope();break;case 'letter':letter();break;case 'book':book();break;case 'future':futureScene();break;case 'confession':drawConfession();break;case 'count':countdown();break;case 'finale':finale();break}
window.scrollTo({top:0,behavior:'instant'});stage.focus({preventScroll:true})}
function mount(html,classes=''){stage.innerHTML='<section class="scene '+classes+'">'+html+'</section>'}
function gate(){mount('<div class="gate-shell"><div class="seal">♥</div><p class="eyebrow">A little secret</p><h1 class="gradient">For someone<br>very special.</h1><p class="lead">Bangaram, a little surprise is waiting for you…</p><p class="small">Enter the magic word only you know.</p><form id="unlock"><label for="password" class="small" style="position:absolute;clip-path:inset(50%)">Secret password</label><input id="password" type="password" placeholder="Our little secret" autocomplete="off" required><div class="error" id="error" role="alert"></div><button class="cta" type="submit">Unlock your surprise ♥</button></form><p class="tiny">Hint: a little word from a very special day.</p></div>','gate');document.getElementById('unlock').addEventListener('submit',e=>{e.preventDefault();if(document.getElementById('password').value.trim().toLowerCase()==='evandi'){unlocked=true;render('opening');burst(35)}else{document.getElementById('error').textContent='Not quite, Bujji. Think of that special day. ♥';document.getElementById('password').focus()}})}
function opening(){mount('<div class="bigheart">♥</div><p class="eyebrow">For Ramya, with love</p><h1 class="gradient">From Evandi<br>to Forever</h1><h3 class="script">Sai Prasanth <span style="color:#ffc0df">♥</span> Ramya</h3><p class="lead">Hey Ramya... I made something special just for you ❤️</p><div id="clockArea"></div>'+cta('Tap to begin our story ♥','begin'),'narrow');updateClock();on('begin',startSlideshow)}
function updateClock(){const area=document.getElementById('clockArea');if(!area)return;let s=Math.max(0,Math.ceil((NEW_YEAR-Date.now())/1000));if(!s){area.innerHTML='<p class="script" style="font-size:23px;color:#ffdfeb">Our 2027 Begins Together ♥</p>';return}let values=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];area.innerHTML='<p class="clock-label">Until our New Year together · IST</p><div class="clock">'+values.map((v,i)=>'<div><strong>'+String(v).padStart(2,'0')+'</strong><span>'+['Days','Hours','Minutes','Seconds'][i]+'</span></div>').join('')+'</div>'}
function drawFilm(){
  stopFilm();setTrack('soft');
  mount('<p class="eyebrow">Our story</p><div class="film" id="filmfeatured"></div><div class="dots" id="filmdots" aria-label="Slideshow progress">'+film.map((_,i)=>'<button data-film="'+i+'" aria-label="Slide '+(i+1)+'"></button>').join('')+'</div><div class="film-copy"><h2 class="gradient" id="filmtitle"></h2><p class="lead" id="filmcaption"></p></div><div class="actions">'+cta('Next photo','filmnext')+'<button class="textbutton" id="filmplay">Pause slideshow</button></div><p class="small film-hint" id="filmguide" role="status"></p>');
  document.querySelectorAll('[data-film]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.film);if(i===filmIndex)return;filmIndex=i;updateFilm()});
  on('filmnext',()=>{if(filmIndex===film.length-1){stopFilm();render('stars')}else nextFilm()});
  on('filmplay',()=>{if(filmIndex===film.length-1)return;filmPlaying=!filmPlaying;updateFilm(false)});
  updateFilm();
}
function updateFilm(changePhoto=true){
  stopFilm();
  if(scene!=='film')return;
  const f=film[filmIndex],last=filmIndex===film.length-1;
  if(changePhoto){
    document.getElementById('filmfeatured').innerHTML=photo(f.n,'cinema film-slide');
    document.getElementById('filmtitle').textContent=f.title;
    document.getElementById('filmcaption').textContent=f.caption;
    document.getElementById('filmdots').setAttribute('aria-label','Slide '+(filmIndex+1)+' of '+film.length);
    document.querySelectorAll('[data-film]').forEach(b=>{const active=Number(b.dataset.film)===filmIndex;b.classList.toggle('on',active);b.setAttribute('aria-pressed',String(active))});
  }
  document.getElementById('filmnext').textContent=last?'Continue ♥':'Next photo';
  const play=document.getElementById('filmplay');play.hidden=last;play.textContent=filmPlaying?'Pause slideshow':'Play slideshow';
  document.getElementById('filmguide').textContent=last?'Our slideshow is complete. Tap Continue. ♥':filmPlaying?'Enjoy our memories, one by one.':'Slideshow paused. Tap Play to resume.';
  if(filmPlaying&&!last)filmTimer=setTimeout(nextFilm,5700);
}
function nextFilm(){
  if(scene!=='film'||filmIndex>=film.length-1)return;
  filmIndex++;updateFilm();
}
function stars(){setTrack('soft');mount('<p class="eyebrow">A sky full of little secrets</p><h2 class="gradient">Three stars. One forever.</h2><p class="lead">Each star holds a piece of my heart. Tap them in any order, my love.</p><div class="constellation">'+[['love','Love','A letter from my heart'],['memories','Memories','Our story, page by page'],['future','Future','The life we dream of']].map(([v,label,detail])=>'<button class="star '+(complete.has(v)?'done':'')+'" data-star="'+v+'"><span class="star-shape">✦</span><strong>'+label+'</strong><small>'+detail+'</small><em>'+(complete.has(v)?'Revisit':'Tap to reveal')+'</em></button>').join('')+'</div><p class="small">'+complete.size+' of 3 stars unlocked</p>'+(complete.size===3?cta('One more surprise ♥','confess'):''));document.querySelectorAll('[data-star]').forEach(b=>b.onclick=()=>{const v=b.dataset.star;if(v==='love'){poemLine=0;render('envelope')}if(v==='memories'){bookPage=0;bookImage=0;render('book')}if(v==='future'){futurePage=0;render('future')}});on('confess',()=>{confessIndex=0;render('confession')})}
function envelope(){setTrack('heart');mount('<p class="eyebrow">LOVE</p><h2 class="gradient">A letter from my heart</h2><p class="lead">To my beautiful Ramya, from your Evandi.</p><button class="envelope" id="envelope" aria-label="Open your love letter"><span>♥</span></button><p class="small">Tap the seal to open your letter.</p><button class="textbutton" id="back">Back to our stars</button>','narrow');on('envelope',()=>{poemLine=0;render('letter');burst(18)});on('back',()=>render('stars'))}
function letter(){
  setTrack('heart');
  const signature='<div class="sign">With all my love,<br>Your Evandi ♥<br><small>Forever yours, Sai Prasanth</small></div>';
  const finished=()=>poemLine===poem.length-1;
  mount('<div class="letter"><p class="eyebrow">To Ramya</p><h2>My heart, in words</h2><div class="poem" id="poemLines" aria-label="Your poem" aria-live="polite">'+poem.slice(0,poemLine+1).map(p=>'<p>'+p+'</p>').join('')+'</div><div id="letterSign">'+(finished()?signature:'<p class="small">Little by little, my heart is yours.</p>')+'</div></div>'+cta(finished()?'Keep this in your heart ♥':'♥ Reveal next line','line')+'<button id="back" class="textbutton">Back to our stars</button>','narrow letter-scene');
  on('line',()=>{
    if(finished()){complete.add('love');render('stars');return}
    poemLine++;
    const newLine=document.createElement('p');
    newLine.className='poem-line-new';
    newLine.textContent=poem[poemLine];
    const lines=document.getElementById('poemLines');
    lines.appendChild(newLine);
    const nextButton=document.getElementById('line');
    if(finished()){
      document.getElementById('letterSign').innerHTML=signature;
      nextButton.textContent='Keep this in your heart ♥';
      complete.add('love');burst(30);
    }
    // On short screens, scroll only as far as needed to keep the next button accessible.
    requestAnimationFrame(()=>{
      if(scene==='letter'&&nextButton.getBoundingClientRect().bottom>window.innerHeight-44){
        nextButton.scrollIntoView({block:'nearest',behavior:'instant'});
      }
    });
  });
  on('back',()=>render('stars'));
}
// Intrinsic preview dimensions keep the book frame fitted before the photo loads.
const bookPhotoDimensions={"1":[1000,667],"2":[1000,667],"3":[1000,667],"4":[1000,667],"5":[1000,667],"6":[1000,667],"7":[750,1000],"8":[1000,563],"9":[1000,563],"10":[563,1000],"11":[750,1000],"12":[983,1000],"13":[750,1000],"14":[750,1000],"15":[1000,667],"16":[1000,667],"17":[1000,667],"18":[1000,667],"19":[1000,667],"20":[1000,667],"21":[1000,667],"22":[1000,667],"23":[1000,667],"24":[1000,667],"25":[1000,667],"26":[1000,667],"27":[1000,667],"28":[1000,667]};
function bookPhotoRatio(n){const [w,h]=bookPhotoDimensions[n];return rotations.has(n)?h/w:w/h}
function book(){setTrack('soft');const page=pages[bookPage],n=page.photos[bookImage];mount('<p class="eyebrow">MEMORIES · OUR LITTLE BOOK</p><div class="book"><div class="book-visual"><div class="book-photo-slot"><div class="polaroid" id="bookFrame" style="--book-photo-ratio:'+bookPhotoRatio(n)+'"><button type="button" id="featured" aria-label="View photo full screen">'+photo(n,'book-photo')+'</button></div><span class="caption">'+page.cap+'</span></div>'+ (page.photos.length>1?'<div class="thumbs">'+page.photos.map((p,i)=>'<button class="thumb '+(bookImage===i?'active':'')+'" data-photo="'+i+'" aria-label="View photograph '+(i+1)+'">'+photo(p,'',undefined,'thumb')+'</button>').join('')+'</div>':'')+'</div><div class="book-text"><p class="eyebrow">'+page.sub+'</p><h2>'+page.title+'</h2><p>'+page.text+'</p>'+(page.quote?'<p class="quote">'+page.quote+'</p>':'')+'<p class="small">Sai ♥ Ramya</p></div></div><div class="pagebar">'+cta('Previous','prev',true)+'<span>Page '+(bookPage+1)+' / '+pages.length+'</span>'+cta(bookPage===pages.length-1?'Close our book ♥':'Next','turn')+'</div><button class="textbutton" id="back">Back to our stars</button>');document.getElementById('prev').disabled=bookPage===0;on('prev',()=>{bookPage--;bookImage=0;book()});on('turn',()=>{if(bookPage===pages.length-1){complete.add('memories');render('stars')}else{bookPage++;bookImage=0;book();if(bookPage===4)burst(48)}});const featured=document.getElementById('featured'),frame=document.getElementById('bookFrame'),thumbs=Array.from(document.querySelectorAll('[data-photo]'));thumbs.forEach(b=>{b.setAttribute('aria-pressed',String(Number(b.dataset.photo)===bookImage));b.onclick=()=>{const selected=Number(b.dataset.photo);if(selected===bookImage)return;bookImage=selected;frame.style.setProperty('--book-photo-ratio',bookPhotoRatio(page.photos[bookImage]));featured.innerHTML=photo(page.photos[bookImage],'book-photo');thumbs.forEach(t=>{const active=Number(t.dataset.photo)===bookImage;t.classList.toggle('active',active);t.setAttribute('aria-pressed',String(active))})}});const openSelected=()=>lightbox(page.photos[bookImage]);on('featured',openSelected);on('back',()=>render('stars'))}
function lightbox(n){const box=document.createElement('div');box.className='lightbox';box.setAttribute('role','dialog');box.setAttribute('aria-label','Full photograph');box.innerHTML=photo(n)+'<button aria-label="Close full screen photo">×</button>';document.body.appendChild(box);const full=new Image(),display=box.querySelector('img');full.onload=()=>{if(box.isConnected)display.src=src(n,'original')};full.src=src(n,'original');const close=()=>{box.remove();document.removeEventListener('keydown',escape)};const escape=e=>{if(e.key==='Escape')close()};box.querySelector('button').onclick=close;box.querySelector('button').focus();box.onclick=e=>{if(e.target===box)close()};document.addEventListener('keydown',escape)}
function futureScene(){setTrack('heart');const f=future[futurePage];mount('<p class="eyebrow">FUTURE · '+f.label+'</p><div class="future-scene"><div class="future-stars"></div><div class="future-symbol">'+f.symbol+'</div></div>'+dots(future.length,futurePage)+'<h2 class="gradient">'+f.title+'</h2><p class="lead">'+f.text+'</p><div class="actions">'+cta(futurePage===future.length-1?'Seal our promise ♥':'Our next dream','nextfuture')+(futurePage>0?cta('Previous','prevfuture',true):'')+'</div><button class="textbutton" id="back">Back to our stars</button>','narrow');on('nextfuture',()=>{if(futurePage===future.length-1){complete.add('future');burst(40);render('stars')}else{futurePage++;futureScene()}});on('prevfuture',()=>{futurePage--;futureScene()});on('back',()=>render('stars'))}
function drawConfession(){setTrack('heart');const f=confession[confessIndex];mount('<p class="eyebrow">ONE MORE THING, MY LOVE</p><div class="confession"><div class="film">'+photo(f.n,'cinema')+'<div class="tag">'+f.tag+'</div></div><div class="words">'+dots(confession.length,confessIndex)+'<h2 class="gradient">'+f.title+'</h2><p class="lead '+(confessIndex===2?'script':'')+'">'+f.text+'</p>'+(confessIndex===2?'<p class="script" style="color:#ffcce5;font-size:19px;margin:0">With all my love, your Evandi ♥<br>Forever yours, Sai Prasanth</p>':'')+'<div class="actions">'+cta(confessIndex===2?'Let’s welcome 2027 ♥':'Continue','nextconf')+(confessIndex>0?cta('Previous','prevconf',true):'')+'</div></div></div>');on('nextconf',()=>{if(confessIndex===2)render('count');else{confessIndex++;drawConfession()}});on('prevconf',()=>{confessIndex--;drawConfession()})}
function countdown(){setTrack('heart');mount('<p class="eyebrow">The next chapter of our forever</p><div class="count-heart" aria-hidden="true"><b id="countnumber">10</b></div><h2 class="gradient" id="counttitle">Ready, Bangaram?</h2><p class="lead" id="counttext">Let’s count down to a beautiful new year together.</p>'+cta('Start our countdown ♥','startcount'));on('startcount',()=>{setTrack('grand');const deadline=Date.now()+10000;document.getElementById('startcount').hidden=true;document.getElementById('counttitle').textContent='Every new second, I choose you.';document.getElementById('counttext').textContent='Hold this moment in your heart…';countTimer=setInterval(()=>{const n=Math.ceil((deadline-Date.now())/1000);if(n<=0){clearInterval(countTimer);countTimer=null;render('finale')}else document.getElementById('countnumber').textContent=n},100)})}
function finale(){setTrack('grand');burst(140);mount('<p class="eyebrow">To my forever person</p><h1 class="gradient">Happy New Year</h1><div class="year">2027</div><h3 class="script">Happy New Year 2027, my love ❤️</h3><p class="lead">Every new year, every new dream, every lifetime… I choose you.</p><div class="surprises"><button class="surprise" data-surprise="kiss"><span>💋</span>One kiss</button><button class="surprise" data-surprise="hug"><span>♥♥</span>A warm hug</button><button class="surprise" data-surprise="promise"><span>∞</span>My promise</button></div><div id="surpriseText"></div><p class="script" style="font-size:19px;color:#ffd5e8;margin:2px">With all my love, your Evandi ♥<br>Forever yours, Sai Prasanth</p><div class="actions">'+cta('Revisit our stars','revisit',true)+cta('Replay our story','replay',true)+(previousScene?cta('Return to where we left off','resume'): '')+'</div>','finale');document.querySelectorAll('[data-surprise]').forEach(b=>b.onclick=()=>{const messages={kiss:'One kiss to start our forever. 💋',hug:'Sending you the warmest hug, Bangaram. I wish I could hold you close right now. ♥',promise:'No matter what life brings, I’ll choose you every single day—you are my home, my happiness, and my forever. — Your Evandi ♥'};document.getElementById('surpriseText').innerHTML='<div class="surprise-message"><strong>'+messages[b.dataset.surprise]+'</strong></div>';burst(46)});on('revisit',()=>render('stars'));on('replay',()=>{complete.clear();filmIndex=0;filmPlaying=true;previousScene=null;music.pause();started=false;track='';render('opening')});on('resume',()=>{const old=previousScene;previousScene=null;render(old==='count'?'count':old)})}
setInterval(()=>{updateClock();const now=Date.now();if(lastTime<NEW_YEAR&&now>=NEW_YEAR&&!midnightCelebrated&&unlocked&&started){midnightCelebrated=true;document.querySelectorAll('.lightbox').forEach(box=>box.remove());if(scene!=='finale'){previousScene=scene;render('finale')}else burst(160)}lastTime=now},250);
const cv=document.getElementById('sky'),ctx=cv.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let w,h,dpr,starsData=[],sparks=[],lastBurst=0;
function resize(){dpr=Math.min(window.devicePixelRatio||1,2);w=innerWidth;h=innerHeight;cv.width=w*dpr;cv.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);starsData=Array.from({length:Math.min(125,Math.floor(w*h/5500)+30)},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.65+.2,phase:Math.random()*Math.PI*2,spd:.3+Math.random()*1.9}))}
window.addEventListener('resize',resize);resize();
function burst(count=70){if(reduced)return;const x=w*(.15+Math.random()*.7),y=h*(.13+Math.random()*.53);for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,v=1+Math.random()*6.2;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,decay:.007+Math.random()*.009,r:Math.random()*2+.8,c:['#ffd8ef','#e2c4ff','#fff0bd','#ff9ec6'][i%4]})}if(sparks.length>1800)sparks.splice(0,sparks.length-1800)}
function animate(ts){ctx.clearRect(0,0,w,h);for(const s of starsData){const a=reduced?.55:.3+.6*(Math.sin(ts/1000*s.spd+s.phase)*.5+.5);ctx.fillStyle='rgba(255,222,242,'+a+')';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()}if(celebrating&&!reduced&&ts-lastBurst>640){lastBurst=ts;burst(95)}for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.life-=p.decay;if(p.life<=0){sparks.splice(i,1);continue}p.vx*=.986;p.vy=p.vy*.986+.036;p.x+=p.vx;p.y+=p.vy;ctx.globalAlpha=p.life;ctx.fillStyle=p.c;ctx.shadowColor=p.c;ctx.shadowBlur=9;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;ctx.shadowBlur=0;requestAnimationFrame(animate)}
requestAnimationFrame(animate);render('gate');
setTimeout(preloadPhotos,0);
