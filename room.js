const mathAreas=["Geometry", "Algebra & Number Theory", "Analysis & Calculus", "Probability & Statistics", "Logic & Discrete Mathematics"];
const $=id=>document.getElementById(id);
const root=document.documentElement;
const read=key=>{try{return localStorage.getItem(key)}catch{return null}};
function save(key,value){try{localStorage.setItem(key,value)}catch{}}
const sections=[
 ['writings','writing','Writings','Arrangements of words produced along the way.'],
 ['maths','maths','Maths','Simulations, patterns and mathematical experiments.'],
 ['piano','piano','Piano','Scores M recommends'],
 ['noticing','noticing','The Art of Noticing','Things M noticed along the way.'],
 ['projects','project','Projects','Things that escaped the words and became physical.'],
 ['cv','cv','CV','Curriculum vitae']
];
const num=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const records=group=>archive.filter(o=>o.section===group);
function scoreUrl(o){
 if(o.section!=='piano')return '';
 const file=[o.link,...(o.links||[]).map(l=>l.url)].find(u=>u&&/^(entries|files)\/.*\.pdf$/i.test(u));
 return file?'score.html?'+new URLSearchParams({file,title:o.title}):'';
}
const link=o=>false&&o.id==='X-001'&&!o.richHTML&&!(o.links||[]).length?o.link:scoreUrl(o)||'#'+(o.section==='library'?'library':sections.find(s=>s[1]===o.section)[0])+'/'+o.id;
const arrow='<span class="arrow" aria-hidden="true">→</span>';
function theme(light){
 root.classList.toggle('light',light);
 const symbol=light?'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>';
 $('theme').innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">'+symbol+'</svg>';
 $('theme').setAttribute('aria-label','Switch to '+(light?'dark':'light')+' mode');
}
theme(read('awg-theme')==='light');
$('theme').onclick=()=>{
 const light=!root.classList.contains('light');
 theme(light);save('awg-theme',light?'light':'dark');
};
// The label changes once per visit. Its URL and folder stay 'random'.
const alphabet='abcdefghijklmnopqrstuvwxyz';
const randomLetters=()=>Array.from({length:10},()=>alphabet[Math.floor(Math.random()*26)]).join('');
let gibberish=randomLetters();
const notes=['Physics, philosophy and '+gibberish+'.','Simulations and mathematical experiments.','Scores and pieces in progress.','Questions about ordinary things.','Experiments and things I’ve built.','Curriculum vitae.'];
function home(){
 const rows=sections.map(([key,group,title],i)=>
  `<a class="folder" href="#${key}"><span class="id">${num(i+1)}</span><span class="title">${title}</span>${arrow}<span class="hint">${notes[i]}</span></a>`
 ).join('');
 $('page').innerHTML=`<div class="home">
 <section class="cover">
 <div class="identity">
 <p class="stamp">PERSONAL ARCHIVE · BARCELONA · TIME REMAINING: ∞</p>
 <h1>Anna <span>Wilshusen Gaska</span></h1>
 <p class="bio">High school student<br>Physics · Mathematics · Philosophy</p>
 <p class="note">An archive of things that may or may not constitute information.</p>
 <div class="social mono">
 <a href="mailto:anna.wilshusen@gmail.com" aria-label="Email Anna"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>Email</a>
 <a href="https://www.linkedin.com/in/anna-wilshusen-gaska/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7.5 10v7m0-10v.2M12 17v-7m0 3c0-4 5-4 5 0v4"/></svg>LinkedIn</a>
 <a href="#comments" data-visitor="comment">Comments</a>
 </div>
 </div>
 <a class="scroll mono" href="#browse">EXPLORE THE ARCHIVE <span aria-hidden="true">↓</span></a>
 </section>
 <div id="browse" tabindex="-1">

 <section class="index"><h2>Collections</h2><div class="directory">${rows}</div></section>
 </div></div>`;
}
const writingGroup=o=>['physics','philosophy','random'].includes(o.category)?o.category:
 ['W-001','W-003','W-004'].includes(o.id)?'physics':'random';
const randomDescriptions=new Map()
function description(o){
 if(!o.randomText)return o.section==='piano'?o.composer||unknownPianoAuthor:o.short
 if(!randomDescriptions.has(o.id))randomDescriptions.set(o.id,randomLetters())
 return randomDescriptions.get(o.id)
}
function dateLabel(o){
 if(o.randomYear)return '<span title="Unknown date · random digits">'+randomYear(o.id)+'</span>'
 const value=o.uploaded||o.year;
 if(!value)return '';
 const label=value.length===4?value:new Date(value+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 return '<time datetime="'+esc(value)+'">'+esc(label)+'</time>';
}
const randomYears={};
function randomYear(id){
 if(!randomYears[id]){
  randomYears[id]=String(Math.floor(Math.random()*10000)).padStart(4,'0');
 }
 return randomYears[id];
}
function writingDate(o,filter){
 if(!o.baccalaureate)return dateSlot(o)
 const label=filter==='baccalaureate'?writingGroup(o):'Baccalaureate'
 const year=o.randomYear?randomYear(o.id):String(o.year||o.uploaded||'').slice(0,4)
 return '<span class="id year tagged"><span>'+esc(label)+'</span><time>'+esc(year)+'</time></span>'
}
function dateSlot(o){
 return '<span class="id year" data-date="'+esc(o.section+'/'+o.id)+'">'+dateLabel(o)+'</span>';
}
let unknownPianoAuthor=randomLetters();
const openMarginalia=new Set();
let pianoInfoOpen=false;
function pianoRow(o){
 const detail=o.marginalia||o.arrangement,open=openMarginalia.has(o.id),label=o.marginalia?'Marginalia':'Source';
 const url=esc(link(o));
 const knownYear=!o.randomYear&&String(o.period||'').match(/(?:18|19|20)\d{2}/)?.[0],year=knownYear||randomYear(o.id);
 return `<div class="piece"><div class="piano-entry">
 <span class="id">${esc(o.id)}</span><a class="piano-name" href="${url}"><span class="title">${esc(o.title)}</span><span class="desc">${esc(description(o))}</span></a>
 ${detail?`<button class="marginalia-toggle" type="button" aria-expanded="${open}" aria-controls="detail-${esc(o.id)}" aria-label="${label} for ${esc(o.title)}"><span class="marg-tip" aria-hidden="true">▸</span><span class="marg-label">${label}</span><span class="marg-mini" aria-hidden="true">⁕</span></button>`:'<span></span>'}
 <span class="id piano-year" ${knownYear?'':'title="Unknown date · random digits"'}>${year}</span><a class="arrow" href="${url}" aria-label="Open score: ${esc(o.title)}">→</a></div>
 ${detail?`<div class="piano-marginalia" id="detail-${esc(o.id)}" ${open?'':'hidden'}>${o.marginalia?`<p>${esc(o.marginalia)}</p>`:''}${o.arrangement?`<a href="${esc(o.arrangement)}" target="_blank" rel="noopener">${esc(o.sourceLabel||'Interstellar · Piano arrangement on YouTube')} ↗</a>`:''}</div>`:''}</div>`;
}
$('page').addEventListener('click',e=>{
 const info=e.target.closest('.piano-art');
 if(info){
  const popup=$('piano-explanation');
  if(popup){pianoInfoOpen=!pianoInfoOpen;popup.hidden=!pianoInfoOpen;info.setAttribute('aria-expanded',String(pianoInfoOpen));document.dispatchEvent(new CustomEvent('archive:piano-info',{detail:{open:pianoInfoOpen}}))}
  return;
 }
 const button=e.target.closest('.marginalia-toggle');if(!button)return;
 const detail=$(button.getAttribute('aria-controls'));if(!detail)return;
 detail.hidden=!detail.hidden;button.setAttribute('aria-expanded',String(!detail.hidden));
 const id=detail.id.slice(7);if(detail.hidden)openMarginalia.delete(id);else openMarginalia.add(id);
});
function collection([key,group,title,hint],filter){
 const items=records(group);
 const choices=[['all','All',()=>true]];
 if(group==='writing'){
  for(const name of ['physics','philosophy','random'])choices.push([name,name==="random"?gibberish:name,o=>writingGroup(o)===name]);
  choices.push(['baccalaureate','Baccalaureate',o=>o.baccalaureate])
 }else if(group==='maths'){for(const area of mathAreas)choices.push([area,area,o=>o.category===area]);}else if(group==='piano'){
  for(const [id,label] of [['repertoire','Repertoire'],['easy-pieces','Easy pieces'],['sight-reading','Sight reading']])choices.push([id,label,o=>o.category===id]);
 }else if(!['projects','noticing'].includes(key)) for(const cat of new Set(items.map(o=>o.category).filter(Boolean))){
  choices.push([cat,cat.replaceAll('-',' '),o=>o.category===cat]);
 }
 const empty=group==='maths'?'Nothing here yet. M is still counting.':'Nothing recorded yet.';
 const current=choices.find(c=>c[0]===filter)||choices[0];
 const filterLink=([id,text])=>`<a href="#${key}${id==='all'?'':'?filter='+encodeURIComponent(id)}" ${id===current[0]?'aria-current="true"':''}>${esc(text.toUpperCase())}</a>`;
 const unused=group==='maths'?choices.filter(([id,,matches])=>id!=='all'&&!items.some(matches)):[];
 const filters=choices.filter(choice=>!unused.includes(choice)).map(filterLink).join('')+
  (unused.length?`<details class="math-more" ${unused.includes(current)?'open':''}><summary>More</summary><div>${unused.map(filterLink).join('')}</div></details>`:'');
 const shown=items.filter(current[2]);
 $('page').innerHTML=`<a class="back" href="#browse">← ARCHIVE</a>
 ${group==='piano'? `<div class="sectionHead piano-head"><div><h1>${title}</h1><p class="note">${hint}</p></div><button class="piano-art" type="button" aria-label="About the musical figure" aria-expanded="${pianoInfoOpen}" aria-controls="piano-explanation"></button><aside id="piano-explanation" class="piano-explanation" ${pianoInfoOpen?'':'hidden'}><canvas class="piano-label-dots" aria-hidden="true"></canvas><div class="piano-label-copy"><strong>${esc(MusicFigures.descriptions[MusicFigures.selected][1])} · ${esc(MusicFigures.descriptions[MusicFigures.selected][0].toUpperCase())}</strong><p>${esc(MusicFigures.descriptions[MusicFigures.selected][2])}</p></div></aside></div>` : `<div class="sectionHead">${group==='maths'?'<a class="open-plot" href="#maths/graph">Graph visualizer ↗</a>':''}<h1>${title}</h1><p class="note">${hint}</p></div>`}
 ${choices.length>1?`<div class="filters">${filters}${group==='piano'?'<a href="#suggest" data-visitor="piece">Suggest a piece ↗</a>':''}</div>` : ''}
 <div>${shown.map(o=>group==='piano'&&scoreUrl(o)?pianoRow(o):`<a class="entry" href="${link(o)}${scoreUrl(o)||current[0]==='all'?'':'?filter='+encodeURIComponent(current[0])}"><span class="id">${o.id}</span><span><span class="title">${esc(o.title)}</span><span class="desc">${esc(description(o))}</span></span>${group==='maths'?'<span class="id">'+esc(o.kind||'Paper')+' ·</span>':group==='writing'?writingDate(o,current[0]):dateSlot(o)}${arrow}</a>`).join('')||empty}</div>`;
}
function curriculum(){
 $('page').innerHTML=`<article class="writing"><a class="back" href="#browse">← ARCHIVE</a>
 <h1>Curriculum vitae</h1>
 <p class="id"><time datetime="2026">2026</time></p>
 <a class="more" target="_blank" rel="noopener" href="entries/cv/CV.pdf?v=6">OPEN CV (PDF) <span>↗</span></a>
 <section class="cv-particle-story" aria-label="On the meaning of curriculum vitae">
 <canvas class="cv-particles" aria-hidden="true"></canvas>
 <p class="cv-intro">From the Latin <em>curriculum</em>, meaning a course or a race, derived from <em>currere</em>, to run; and <em>vitae</em>, of life.</p>
 <div class="cv-ribbon-space" aria-hidden="true"></div>
 <p class="cv-thought">Literally, the course of a life. A curious thing to try to fit onto a piece of paper, considering the rather improbable sequence of events that brings any one of us to where we are, and the countless directions in which we might still go.</p>
 <p class="cv-finite">This is, nevertheless, a finite account of it.</p>
 </section></article>`;
}
function objectPage([key,group,title],o,filter){
 const links=[...(o.links||[])];
 if(o.link)links.unshift({url:o.link,label:o.linkLabel||'Open document'});
 const score=scoreUrl(o);
 if(score){location.replace(score);return}
 const text=o.richHTML?null:o.webText||(group==='writing'?'':o.description||o.comments);
 $('page').innerHTML=`<article class="writing">
  <div class="rail"><a class="back" href="#${key}${filter?'?filter='+encodeURIComponent(filter):''}">← ${title.toUpperCase()}</a><span>${esc(o.id)}</span>${dateSlot(o)}</div>
  <h1>${esc(o.title)}</h1>
  ${description(o)?'<p class="abstract">'+esc(description(o))+'</p>':''}
  ${o.id==='X-002'?'<iframe class="cloud-film" src="https://www.youtube-nocookie.com/embed/sJOWalW9jpY" title="Cloud chamber experiment" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>':''}
  ${links.length?'<div class="documents">'+links.map(l=>l.url?`<a class="more" target="_blank" rel="noopener" href="${esc(l.url)}">${esc(l.label)}<span>↗</span></a>`:`<span class="more pending-link" aria-disabled="true">${esc(l.label)} <span>COMING SOON</span></span>`).join('')+'</div>':''}
  ${o.richHTML?'<div class="awg-body">'+window.awgRender(o.richHTML)+'</div>':''}
  ${text?'<p class="prose">'+esc(text)+'</p>':''}
 ${o.id==='M-003'?'<p class="note next-stop">Next stop: Zambia, ISI 2027 :b</p>':''}
 ${o.id==='W-003'?`<p class="prose" style="font-style:italic">Have a look at Joan’s website, too. He’s written two really cool pieces on <a style="text-decoration:underline" href="https://joanalnu.pages.dev/ideas/is-gravity-gaussian/" target="_blank" rel="noopener">whether gravity is indeed Gaussian</a> and <a style="text-decoration:underline" href="https://joanalnu.pages.dev/ideas/what-happens-to-gravity-beyond-3-dimensions/" target="_blank" rel="noopener">what happens to gravity beyond three dimensions</a>.</p>`:''}
 </article>`;
}
let previousSection=null;
function route(){
 if(/^#writings\/W-002(?:\?|$)/.test(location.hash))history.replaceState(null,'',location.hash.replace('#writings/W-002','#maths/M-003').replace(/([?&])filter=[^&]*/,'$1filter=Probability%20%26%20Statistics'))
 const sameHome=!!document.querySelector("#page .home");
 const [path,query]=location.hash.slice(1).split('?');
 const [key,originalId]=path.split('/');const id=({'O-FC1DBF':'O-002','P-44F87E':'P-014'})[originalId]||originalId;
 if(key!==previousSection){
  randomDescriptions.clear();for(const id of Object.keys(randomYears))delete randomYears[id];
  if(key==='piano'){unknownPianoAuthor=randomLetters();pianoInfoOpen=false;}
  if(key==='writings'){gibberish=randomLetters();notes[0]='Physics, philosophy and '+gibberish+'.'}
  previousSection=key;
 }
 // The CV has no catalogue entries to refresh. Keep its existing animation intact.
 if(key==='cv'&&document.querySelector('#page .cv-particle-story'))return;
 const filter=new URLSearchParams(query).get('filter');
 const section=key==='library'?['library','library','Library','Books and notes.']:sections.find(s=>s[0]===key);
 const item=section&&records(section[1]).find(o=>o.id===id);
 $('nav').innerHTML=sections.map(([slug,,label])=>'<a href="#'+slug+'" '+(slug===key?'aria-current="page"':'')+'>'+(slug==='noticing'?'NOTICING':label.toUpperCase())+'</a>').join('');
 document.title=(item?item.title:section?section[2]:'Archive')+' · Anna Wilshusen Gaska';
 if(key==="cv")curriculum();
 else if(item)objectPage(section,item,filter);
 else if(section)collection(section,filter);
 else if(!sameHome)home();
 if(key==='browse'){
  $('browse').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  $('browse').focus({preventScroll:true});
 }else window.scrollTo({top:0,behavior:key==='home'&&sameHome&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
 document.dispatchEvent(new CustomEvent('archive:route',{detail:{key}}));
}
window.addEventListener('hashchange',()=>{route();if(location.hash!=='#browse')$('page').focus({preventScroll:true})});
route();
$('ship').onclick=$('subject').onclick=$('lore').onclick=()=>{
 refreshPaper();$('panel').showModal();$('report').scrollTop=0;
};
$('close').onclick=()=>$('panel').close();
$('panel').onclick=e=>{if(e.target===$('panel')&&e.target.getBoundingClientRect().top>e.clientY)$('panel').close()};
function measure(){
 root.style.setProperty('--chrome',(document.querySelector('header').offsetHeight)+'px');
}
measure();
window.addEventListener('resize',measure);
if(window.ResizeObserver){
 const observer=new ResizeObserver(measure);
 observer.observe(document.querySelector('header'));

}
const epoch=Date.parse('2026-10-04T14:54:00+02:00');
function clock(){
 const t=Math.floor((Date.now()-epoch)/1000)+73*86400+16*3600+42*60+8;
 const time='1.38 × 10¹⁰Y '+String(Math.floor(t/86400)%365).padStart(3,'0')+'D '+[Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60].map(num).join(':');
 $('elapsed').textContent=$('duration').textContent=time;
}
const characters='abcdefghijklmnopqrstuvwxyz     ';
let savedM={};
try{savedM=JSON.parse(read('subjectMState')||'{}')||{}}catch{}
let output=typeof savedM.output==='string'?savedM.output.slice(-500):read('subjectMOutput')||'';
function type(){output=(output+characters[Math.floor(Math.random()*characters.length)]).slice(-500)}
while(output.length<160)type();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let strokes=Number.isSafeInteger(savedM.strokes)&&savedM.strokes>=0?savedM.strokes:0;
let targetWord=/^[a-z]{1,16}$/.test(savedM.targetWord||'')?savedM.targetWord:'';
let lastMatch=typeof savedM.lastMatch==='string'?savedM.lastMatch:'—';
let since=Number.isSafeInteger(savedM.since)?Math.max(0,Math.min(strokes,savedM.since)):0;
let lastResult=typeof savedM.result==='string'?savedM.result:'';
if(typeof savedM.input==='string'&&/^[a-z]{1,16}$/i.test(savedM.input))$('word').value=savedM.input;
if(targetWord){$('word').value=targetWord;lastResult='Listening for “'+targetWord+'”. You can close this file and keep browsing.'}
$('result').textContent=lastResult;
function persistM(){save('subjectMState',JSON.stringify({output,strokes,targetWord,lastMatch,since,result:lastResult,input:$('word').value}));save('subjectMOutput',output)}

const words=new Set('awe sky ray sun ink sea art air eye see you the and owl one cat dot moon star time dust love anna'.split(' '));
function refreshPaper(){

 $('keys').textContent=strokes+' KEYSTROKES';
 $('match').textContent=lastMatch;
}
function meteor(word){
 lastMatch=word.toUpperCase()+' · KEY '+strokes;
 if(reduced.matches)return;
 const tail=document.createElement('div');
 tail.className='meteor';
 tail.style.top=(12+Math.random()*42)+'vh';
 tail.style.left=(5+Math.random()*45)+'vw';
 $('sky').append(tail);
 setTimeout(()=>tail.remove(),1800);
}
$('watch').onsubmit=e=>{
 e.preventDefault();
 targetWord=$('word').value.trim().toLowerCase();
 since=strokes;
 lastResult='Listening for “'+targetWord+'”. You can close this file and keep browsing.';$('result').textContent=lastResult;persistM();
 $('word').blur();
};
function typeKey(){
 type();strokes++;
 if(targetWord&&strokes-since>=targetWord.length&&output.endsWith(targetWord)){
  meteor(targetWord);
  lastResult='M typed “'+targetWord+'” after '+(strokes-since)+' keystrokes.';$('result').textContent=lastResult;
  targetWord='';persistM();
 }else if(output.endsWith(' ')){
  const word=output.slice(0,-1).split(' ').pop();
  if(words.has(word))meteor(word);
 }
 if($('panel').open){
  refreshPaper();
  if(!reduced.matches)$('panel').dataset.key=String(strokes%2);
 }
 if(!reduced.matches)$('output').textContent=output;
}
function motionChange(){root.dataset.paused=String(reduced.matches);$('output').textContent=output}
motionChange();reduced.addEventListener('change',motionChange);
function tick(){
 if(!document.hidden)typeKey();
 setTimeout(tick,70+Math.random()*260);
}
clock();refreshPaper();tick();
setInterval(()=>{if(!document.hidden){clock();persistM()}},1000);
window.addEventListener('pagehide',persistM);
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return;
 try{
  const fresh=JSON.parse(read('subjectMState')||'{}');
  if(!fresh||!Number.isSafeInteger(fresh.strokes)||fresh.strokes<strokes)return;
  if(typeof fresh.output==='string')output=fresh.output.slice(-500);
  strokes=fresh.strokes;targetWord=/^[a-z]{1,16}$/.test(fresh.targetWord||'')?fresh.targetWord:'';
  since=Number.isSafeInteger(fresh.since)?Math.max(0,Math.min(strokes,fresh.since)):0;
  if(typeof fresh.lastMatch==='string')lastMatch=fresh.lastMatch;
  if(typeof fresh.result==='string')lastResult=fresh.result;
  if(typeof fresh.input==='string')$('word').value=fresh.input;
  $('result').textContent=lastResult;motionChange();refreshPaper();
 }catch{}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)persistM()});
function gravity(){
 const sky=$('sky');
 let frame=0,last=0,seconds=0,cursor=null;
 const stars=Array.from({length:24},(_,i)=>{
  const el=document.createElement('span');
  sky.append(el);
  el.style.width=el.style.height=(1.5+(i*7%11)/6)+'px';
  return {el,i,x:(.06+i*.618034)%1,y:(.14+i*.381966+i*i*.137)%1,angle:i*2.39,dx:0,dy:0,light:0};
 });
 function render(now){
  if(document.hidden)return;
  const dt=last?Math.min(.05,(now-last)/1000):0;
  last=now; seconds+=dt;
  const w=innerWidth,h=innerHeight,count=w<600?11:w<1000?17:24;
  const smooth=1-Math.exp(-dt*3);
  for(const s of stars){
   const {i,el,angle}=s;
   el.hidden=i>=count;
   if(el.hidden)continue;
   const t=seconds*(.08+(i%5)*.016);
   let x=w*s.x+Math.sin(angle+t)*Math.min(50,w*.08);
   let y=h*s.y+Math.cos(angle+t*.83)*37;
   const a=cursor?cursor.x-x:0,b=cursor?cursor.y-y:0;
   const light=cursor?Math.exp(-(a*a+b*b)/38000):0;
   s.dx+=(a*.38*light-s.dx)*smooth;s.dy+=(b*.38*light-s.dy)*smooth;
   s.light+=(light-s.light)*smooth;
   x+=s.dx;y+=s.dy;
   const fade=Math.min(1,Math.max(0,(Math.abs(x-w/2)-w*.10)/(w*.25)));
   const alpha=(.19+.23*fade+.09*Math.sin(t*2+angle))*(.62+.38*(i%3)/2);
   el.style.opacity=Math.min(.85,alpha+s.light*.55);
   el.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(1+s.light*.24)+')';
  }
  if(!reduced.matches)frame=requestAnimationFrame(render);
 }
 function refresh(){cancelAnimationFrame(frame);last=0;render(performance.now())}
 window.addEventListener('pointermove',e=>cursor={x:e.clientX,y:e.clientY},{passive:true});
 document.addEventListener('pointerleave',()=>cursor=null);
 document.addEventListener('visibilitychange',refresh);
 reduced.addEventListener('change',refresh);
 window.addEventListener('resize',()=>{if(reduced.matches)refresh()});
 refresh();
}
gravity();

