// The sky keeps its own stars. New points drift from their positions into musical signs.
(()=>{
 const sky=$('sky'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 canvas.className='music-points';canvas.setAttribute('aria-hidden','true');
 let frame=0;
 function render(){
  cancelAnimationFrame(frame);canvas.remove();
  if(!/^#piano(?:$|[/?])/.test(location.hash)||!ctx)return;
  sky.append(canvas);
  const W=innerWidth,H=innerHeight,D=Math.min(3,devicePixelRatio||1);
  canvas.width=W*D;canvas.height=H*D;ctx.scale(D,D);
  const margin=(W-$('page').getBoundingClientRect().width)/2;
  const shapes=[
   'M0 19 C-15 28 -21 12 -9 10 C3 8 3 19 -8 21 M0 16 V-23 Q19 -14 10 -3 Q12 -10 0 -12',
   'M-4 24 C-14 16 6 13 5 23 C3 32 -10 32 -9 20 M-3 28 C15 26 -18 -29 1 -40 C22 -14 -26 -7 -12 10 C-2 23 19 9 9 -3 C1 -13 -10 -4 -6 4 Q-4 7 -1 7',
   'M-11 13 C-15 7 -27 13 -23 19 C-19 24 -11 20 -11 14 V-16 L16 -23 V8 C15 2 2 6 4 12 C7 18 16 14 16 8 M-11 -10 L16 -17',
   'M-13 22 C17 9 13 -20 -3 -17 C-16 -15 -15 1 -5 -5 C0 -10 -11 -14 -12 -7 M15 -11 l1 1 M15 0 l1 1'
  ];
  const seeds=[...sky.querySelectorAll('span')].filter(s=>!s.hidden).map(s=>s.getBoundingClientRect());
  const dots=[],small=margin<65;
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  const scale=small?.52:Math.min(1.45,margin/110);
  const positions=small?[[.76*W,137,1],[.89*W,151,2]]:[[margin*.48,H*.33,1],[W-margin*.48,H*.24,0],[margin*.55,H*.73,2],[W-margin*.47,H*.64,3]];
  if(small){
   const h=$('page').querySelector('h1')?.getBoundingClientRect();
   if(h)for(const p of positions)p[1]=h.top+h.height*.5+scrollY;
   canvas.style.transform='translateY('+(-scrollY)+'px)';
  }else canvas.style.transform='';
  for(const [x,y,j] of positions){
   path.setAttribute('d',shapes[j]);const len=path.getTotalLength();
   for(let i=0;i<len;i+=2.8/scale){
    const p=path.getPointAtLength(i),seed=seeds[dots.length%seeds.length];
    dots.push({x:x+p.x*scale,y:y+p.y*scale,sx:seed?.x??x,sy:seed?.y??0,lag:i/len*.52});
   }
  }
  const start=performance.now();
  function paint(now){
   const t=reduced.matches?2:(now-start)/1000;
   ctx.clearRect(0,0,W,H);ctx.fillStyle=getComputedStyle(root).getPropertyValue('--hi');
   for(const p of dots){
    const u=Math.min(1,Math.max(0,(t-p.lag)/.87)),a=1-(1-u)**3;
    ctx.globalAlpha=u*.81;ctx.beginPath();ctx.arc(p.sx+(p.x-p.sx)*a,p.sy+(p.y-p.sy)*a,small?.8:1,0,Math.PI*2);ctx.fill();
   }
   if(t<1.45)frame=requestAnimationFrame(paint);
  }
  frame=requestAnimationFrame(paint);
 }
 window.addEventListener('scroll',()=>{if(canvas.isConnected&&canvas.style.transform)canvas.style.transform='translateY('+(-scrollY)+'px)'},{passive:true});
 new MutationObserver(render).observe($('page'),{childList:true});
 new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['class']});
 window.addEventListener('resize',render);reduced.addEventListener('change',render);render();
})();
