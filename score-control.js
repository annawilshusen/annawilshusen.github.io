const $=id=>document.getElementById(id);
try{document.documentElement.classList.toggle('light',localStorage.getItem('awg-theme')==='light')}catch{}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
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
const view=$('view'),pages=$('pages'),menu=$('menu');
const params=new URLSearchParams(location.search);
const file=params.get('file')||(params.get('id')==='P-002'?'files/scores/valse-etude.pdf':'files/scores/doctor-gradus.pdf');
const prepared={
 'files/scores/doctor-gradus.pdf':{title:'Doctor Gradus ad Parnassum · Debussy',prefix:'page',count:5,w:1785,x:70,y:80,width:1650,height:2390},
 'files/scores/valse-etude.pdf':{title:'Valse Étude · William Gillock',prefix:'gillock',count:4,w:1788,x:116,y:98,width:1604,height:2308}
}[file];
const key='music:'+file;
let total=0,double=false,layout=0,zoom=1,unit=0,ratio=1650/2390,offset=0;
let saved=0,hideTimer,saveTimer,observer;
try{saved=Number(localStorage.getItem(key))||0}catch{}
function position(){
 return unit?Math.max(0,(double?view.scrollLeft:view.scrollTop)/unit):0;
}
function status(){
 const n=Math.min(total,Math.round(position())+1);
 $('count').textContent=(double&&n<total?n+'–'+(n+1):n)+' / '+total;
}
function remember(){
 if(!unit)return;
 try{localStorage.setItem(key,position())}catch{}
}
function arrange(at=position()){
 const w=view.clientWidth,h=view.clientHeight;
 double=layout===2||(layout===0&&w>h&&total>1);
 const width=zoom*(double?Math.min(w/2,h*ratio):Math.min(w,h*ratio));
 $('fit').textContent=Math.round(zoom*100)+'%';
 $('minus').disabled=zoom<=.4;
 $('plus').disabled=zoom>=2.2;
 // Keep neighbouring sheets outside the visible spread while scrolling.
 const gutter=Math.max(0,(w-width*(double?2:1))/2);
 const top=Math.max(0,(h-width/ratio)/2);
 view.style.clipPath='inset('+top+'px '+gutter+'px)';
 const height=width/ratio;
 unit=double?width:height;
 offset=double?Math.max(0,(w-2*width)/2):0;
 pages.classList.toggle('double',double);
 pages.style.padding=double?'0 '+offset+'px':top+'px 0';
 pages.style.width=double?'max-content':width+'px';
 pages.style.height=double?Math.max(h,height)+'px':'auto';
 for(const el of pages.children){
  el.style.width=width+'px';el.style.height=height+'px';
 }
 view.scrollLeft=double?Math.min(at,Math.max(0,total-2))*unit:Math.max(0,(width-w)/2);
 view.scrollTop=double?0:at*unit;
 status();
}
function turn(direction){
 const p=position();
 const target=direction>0?Math.floor(p+.03)+1:Math.ceil(p-.03)-1;
 const dest=Math.max(0,Math.min(total-(double?2:1),target))*unit;
 if(double)view.scrollLeft=dest;else view.scrollTop=dest;
 status();
}
function controls(show){
 clearTimeout(hideTimer);menu.hidden=!show;
 if(show)hideTimer=setTimeout(()=>controls(false),6000);
}
function message(text){$('info').textContent=text;controls(true)}
menu.addEventListener('pointerdown',()=>controls(true));
$('hide').onclick=()=>controls(false);
$('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);
$('layout').onclick=()=>{
 layout=(layout+1)%3;zoom=1;
 $('layout').textContent=['Auto','Single','Double'][layout];
 arrange();
};
$('plus').onclick=()=>{zoom=Math.min(2.2,Math.round(zoom*10+1)/10);arrange()};
$('minus').onclick=()=>{zoom=Math.max(.4,Math.round(zoom*10-1)/10);arrange()};
$('fit').onclick=()=>{zoom=1;arrange()};
$('full').onclick=async()=>{
 const root=document.documentElement;
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  controls(false);
 }catch{message('For full screen on iPad, add this page to the Home Screen and open it there.')}
};
let tap;
document.addEventListener('pointerdown',e=>{tap=e.isPrimary&&!e.target.closest('#menu,#error')?[e.clientX,e.clientY,performance.now()]:null});
document.addEventListener('pointercancel',()=>tap=null);
document.addEventListener('pointerup',e=>{
 if(!tap)return;
 const [x,y,t]=tap;tap=null;
 if(Math.hypot(e.clientX-x,e.clientY-y)>9||performance.now()-t>550)return;
 if(x<innerWidth*.22)turn(-1);
 else if(x>innerWidth*.78)turn(1);
 else controls(menu.hidden);
});
view.addEventListener('scroll',()=>{status();clearTimeout(saveTimer);saveTimer=setTimeout(remember,150)},{passive:true});
window.addEventListener('keydown',e=>{
 if(['ArrowRight','PageDown','ArrowLeft','PageUp'].includes(e.key)){
  e.preventDefault();turn(['ArrowRight','PageDown'].includes(e.key)?1:-1);
 }
 if(e.key==='Escape')controls(menu.hidden);
});
window.addEventListener('pagehide',remember);
let resizeTimer,anchor;
function resize(){
 if(!unit)return;
 if(anchor==null)anchor=position();
 clearTimeout(resizeTimer);
 resizeTimer=setTimeout(()=>{arrange(anchor);anchor=null},110);
}
window.addEventListener('resize',resize);
document.addEventListener('fullscreenchange',resize);
document.addEventListener('webkitfullscreenchange',resize);
function fail(){view.hidden=true;$('error').hidden=false}
async function load(){
 const url=new URL(file,location.href);
 if(!/^(entries|files)\/.+\.pdf$/i.test(file)||url.origin!==location.origin)throw Error('Invalid PDF');
 $('pdf').href=$('fallback').href=file==='files/scores/doctor-gradus.pdf'?'reader/doctor-gradus.pdf':file;

 let pdf;
 if(prepared){total=prepared.count;ratio=prepared.width/prepared.height;document.title=prepared.title}
 else{
  document.title=params.get('title')||'Piano';
  const lib=await import('./reader/pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc=new URL('reader/pdf.worker.min.mjs',location.href).href;
  pdf=await lib.getDocument(file).promise;total=pdf.numPages;
  const first=(await pdf.getPage(1)).getViewport({scale:1});ratio=first.width/first.height;
 }
 for(let n=1;n<=total;n++){
  const el=document.createElement('div');el.className='sheet';el.dataset.n=n;
  pages.append(el);
  if(prepared){
   const image=new Image();image.alt=prepared.title+' · '+n;
   image.style.cssText=`width:${100*prepared.w/prepared.width}%;left:${-100*prepared.x/prepared.width}%;top:${-100*prepared.y/prepared.height}%`;
   image.onerror=fail;image.src='reader/'+prepared.prefix+'-'+n+'.png';el.append(image);
  }
 }
 arrange(saved);
 if(pdf){
  observer=new IntersectionObserver(entries=>{
   for(const {target:el,isIntersecting} of entries){
    if(!isIntersecting){el.replaceChildren();continue}
    if(el.firstChild)continue;
    const canvas=document.createElement('canvas');el.append(canvas);
    pdf.getPage(+el.dataset.n).then(page=>{
     if(!canvas.isConnected)return;
     const v=page.getViewport({scale:1700/page.getViewport({scale:1}).width});
     canvas.width=v.width;canvas.height=v.height;
     canvas.style.cssText='width:100%;height:100%;object-fit:contain';
     return page.render({canvasContext:canvas.getContext('2d'),viewport:v}).promise;
    }).catch(fail);
   }
  },{root:view,rootMargin:'100%'});
  for(const el of pages.children)observer.observe(el);
 }
}
load().catch(fail);

// A deliberate wink turns one sheet, after the eye reopens.

let sensitive=false;
function winkDetector(){
 let side=0,start=0,last=0,rest=0,hits=0,openAt=null,armed=false;
 function reset(){side=hits=0;openAt=null;armed=false}
 return (l,r,now)=>{
  if(now-last>350||!Number.isFinite(l+r))reset();
  last=now;
  if(now<rest||!Number.isFinite(l+r))return false;
  const high=Math.max(l,r),low=Math.min(l,r);
  if(high<(sensitive?.14:.18)){
   const direction=side===1?-1:1;
   const turnPage=side&&hits>=3&&now-start>=200&&now-start<1800;
   side=hits=0;
   if(turnPage){reset();rest=now+550;return direction}
   if(openAt===null)openAt=now;
   if(now-openAt>=200)armed=true;
   return false;
  }
  openAt=null;
  if(low>.46||(side&&now-start>1800)){reset();return false}
  if(!armed||high<(sensitive?.23:.33)||high-low<(sensitive?.12:.17))return false;
  const eye=l>r?1:2;
  if(side&&side!==eye){reset();return false}
  if(!side){side=eye;start=now}
  hits++;
  return false;
 };
}
function eyeReader(){
 let base=[],samples=[],last=0;
 return (result,now,w,h)=>{
  const mesh=result.faceLandmarks?.[0],scores=result.faceBlendshapes?.[0]?.categories;
  if(!mesh||!w||!h)return null;
  const distance=(i,j)=>Math.hypot((mesh[i].x-mesh[j].x)*w,(mesh[i].y-mesh[j].y)*h);
  const values=[[362,263,385,380,386,374,387,373],[33,133,160,144,159,145,158,153]].map(([a,b,c,d,e,f,g,k],i)=>{
   const gap=(distance(c,d)+distance(e,f)+distance(g,k))/(3*distance(a,b));
   const score=scores?.find(v=>v.categoryName===(i?'eyeBlinkRight':'eyeBlinkLeft'))?.score||0;
   return {gap,score};
  });
  if(values.some(v=>!Number.isFinite(v.gap)))return null;
  if(now-last>1000){samples=[];base=[]}
  last=now;
  if(!base.length){
   samples.push(values);
   if(samples.length<10)return [];
   const median=arr=>arr.sort((a,b)=>a-b)[5];
   base=values.map((_,i)=>({gap:median(samples.map(a=>a[i].gap)),score:median(samples.map(a=>a[i].score))}));
  }
  return values.map(({gap,score},i)=>{
   const ref=base[i];
   const geometric=1-gap/Math.max(.01,ref.gap);
   const model=(score-ref.score)/Math.max(.25,1-ref.score);
   const closure=Math.min(1,Math.max(0,geometric,model));
   if(closure<.12){ref.gap+=.035*(gap-ref.gap);ref.score+=.035*(score-ref.score)}
   return closure;
  });
 };
}
$('sensitive').onclick=()=>{
 sensitive=!sensitive;
 $('sensitive').setAttribute('aria-pressed',String(sensitive));
 controls(true);
};
let swapEyes=false;
try{swapEyes=localStorage.getItem('awg-swap-eyes')==='1'}catch{}
$('swap').setAttribute('aria-pressed',String(swapEyes));
$('swap').onclick=()=>{
 swapEyes=!swapEyes;
 $('swap').setAttribute('aria-pressed',String(swapEyes));
 try{localStorage.setItem('awg-swap-eyes',swapEyes?'1':'0')}catch{}
 controls(true);
};
const video=$('video'),wink=$('wink');
let generation=0,stream,detector,timer,active=false;
function stopCamera(){
 $('eyes').hidden=true;generation++;active=false;clearTimeout(timer);
 stream?.getTracks().forEach(track=>track.stop());
 stream=null;video.srcObject=null;detector?.close();detector=null;
 wink.textContent='Wink';wink.setAttribute('aria-pressed','false');
 $('info').textContent='Camera off. Tap the centre to hide controls.';
}
async function startCamera(){
 const token=++generation;
 active=true;wink.setAttribute('aria-pressed','true');wink.textContent='Stop camera';
 message('Loading wink control… Video stays on this device.');
 try{
  const input=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
  if(token!==generation){input.getTracks().forEach(t=>t.stop());return}
  stream=input;video.srcObject=input;await video.play();
  const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304';
  const {FaceLandmarker,FilesetResolver}=await import(base+'/vision_bundle.mjs');
  if(token!==generation)return;
  const engine=await FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{
   baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},
   outputFaceBlendshapes:true,runningMode:'VIDEO',numFaces:1
  });
  if(token!==generation){engine.close();return}
  detector=engine;
  let detect=winkDetector(),last=-1;
  const readEyes=eyeReader();$('eyes').hidden=false;
  message('Look straight ahead with both eyes open for a second. Hold a wink for half a second, then reopen. Left goes back, right goes forward.');
  function scan(){
   if(token!==generation)return;
   try{
    if(video.readyState>=2&&video.currentTime!==last){
     last=video.currentTime;
     const now=performance.now();
     const values=readEyes(engine.detectForVideo(video,now),now,video.videoWidth,video.videoHeight);
     if(!values?.length){
      $('levels').textContent=values?'Keep both eyes open…':'No face detected';
      detect(NaN,NaN,now);
     }else{
      const [l,r]=swapEyes?[values[1],values[0]]:values;
      $('levels').textContent='Left '+Math.round(100*l)+'% · Right '+Math.round(100*r)+'% closed';
      const direction=detect(l,r,now);
      if(direction)turn(direction);
     }
    }
    timer=setTimeout(scan,35);
   }catch{stopCamera();message('Wink detection stopped. Use the screen edges to turn pages.')}
  }
  scan();
 }catch{
  if(token===generation){stopCamera();message('Camera unavailable. Open the published HTTPS site, allow camera access and check your connection.')}
 }
}
wink.onclick=()=>active?stopCamera():startCamera();
window.addEventListener('pagehide',stopCamera);
document.addEventListener('visibilitychange',()=>{if(document.hidden){remember();stopCamera()}});
