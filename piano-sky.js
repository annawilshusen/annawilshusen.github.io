// Piano figure: gentle illumination under the cursor or the spacecraft. Never erased.
(()=>{
 const sky=$('sky'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!sky||!ctx)return;
 canvas.className='music-points';canvas.setAttribute('aria-hidden','true');
 const T=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),rand=(a,b)=>a+Math.random()*(b-a);
 const kind=MusicFigures.selected; // Change to 1–5 after choosing the mathematical figure.
 let active=false,frame=0,dots=[],start=0,W=0,H=0,pointer=null,ship=null,stars=[];
 const art=()=>document.querySelector('#page .piano-art');
 function size(){W=innerWidth;H=innerHeight;const d=Math.min(2,devicePixelRatio||1);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
 function begin(){
  active=true;sky.append(canvas);size();start=performance.now();
  dots=MusicFigures.build(kind).map((p,i)=>({...p,sx:i%2?-15:W+15,sy:rand(H*.1,H*.9),lag:rand(0,.45),phase:rand(0,T),light:0}));
  stars=[[-63,-24],[60,26],[14,-34],[-32,34],[66,-10]].map(([x,y])=>({x,y,phase:rand(0,T)}));wake();
 }
 function stop(){active=false;cancelAnimationFrame(frame);frame=0;canvas.remove();dots=[];pointer=null;ship=null}
 function sync(){
  const wanted=/^#piano(?:\?|$)/.test(location.hash)&&!!art();
  if(wanted&&!active)begin();else if(!wanted&&active)stop();else if(wanted)wake();
 }
 function wake(){if(active&&!frame&&!document.hidden)frame=requestAnimationFrame(paint)}
 const glow=(x,y,p,r)=>p?Math.exp(-((x-p.x)**2+(y-p.y)**2)/(r*r)):0;
 function paint(now){
  frame=0;if(!active)return;const box=art()?.getBoundingClientRect();if(!box)return;
  const scale=Math.min(1,box.width/155,box.height/88),clock=reduced.matches?0:now/1000,t=reduced.matches?4:(now-start)/1000,cx=box.left+box.width/2,cy=box.top+box.height/2;
  ctx.clearRect(0,0,W,H);const col=getComputedStyle(root).getPropertyValue('--hi').trim()||'#e1beb3';ctx.fillStyle=col;
  for(const s of stars){let x=cx+s.x*scale,y=cy+s.y*scale,p=.4+.37*Math.sin(clock*1.25+s.phase);for(let j=0;j<5;j++){let a=j*T/4,dist=j===4?0:2.6*scale;ctx.globalAlpha=clamp(p*(j===4?1:.65));ctx.beginPath();ctx.arc(x+Math.cos(a)*dist,y+Math.sin(a)*dist,j===4?.85:.43,0,T);ctx.fill()}}
  for(const p of dots){
   let u=clamp((t-p.lag)/1.3),e=1-(1-u)**3;
   const tx=cx+p.x*scale+1.7*Math.sin(clock*.53),ty=cy+p.y*scale+2.3*Math.sin(clock*.67),x=p.sx+(tx-p.sx)*e,y=p.sy+(ty-p.sy)*e;
   const l=Math.max(glow(x,y,pointer,24),glow(x,y,ship,22));p.light+=(l-p.light)*.19;
   const a=clamp((.36+.44*p.w+.12*Math.sin(p.phase+clock*1.1))*u+.28*p.light);
   ctx.globalAlpha=a;ctx.beginPath();ctx.arc(x,y,p.r*(.82+.18*scale)+.45*p.light,0,T);ctx.fill();
   if(p.light>.12){ctx.globalAlpha=p.light*.15;ctx.beginPath();ctx.arc(x,y,p.r+1.6*p.light,0,T);ctx.fill()}
  }
  ctx.globalAlpha=1;if(!reduced.matches||t<2||dots.some(p=>p.light>.015))wake();
 }
 document.addEventListener('pointermove',e=>{pointer={x:e.clientX,y:e.clientY};wake()},{passive:true});
 document.addEventListener('pointerleave',()=>{pointer=null;wake()});
 document.addEventListener('ship-position',e=>{ship={x:e.detail.x,y:e.detail.y};wake()});
 window.addEventListener('resize',()=>{if(active){size();wake()}});
 window.addEventListener('scroll',wake,{passive:true});window.addEventListener('hashchange',sync);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else wake()});
 new MutationObserver(sync).observe($('page'),{childList:true});
 new MutationObserver(wake).observe(root,{attributes:true,attributeFilter:['class']});
 reduced.addEventListener('change',wake);sync();
})();
