// A small constellation beside the Piano heading. The 3:2 Lissajous curve is a perfect fifth.
(()=>{
 const sky=$('sky'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!sky||!ctx)return;
 canvas.className='music-points';canvas.setAttribute('aria-hidden','true');
 const TAU=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 const shapes={
  clef:'M -2 17 C -28 15 -31 -7 -12 -19 C 3 -30 16 -42 7 -57 C -10 -46 -10 -23 -5 -5 L 7 30 C 12 47 -10 54 -16 39 C -20 30 -9 25 -5 33 C -2 41 -13 44 -16 38 M -2 15 C 20 24 30 1 17 -10 C 6 -21 -13 -10 -5 3 C -2 8 3 8 5 5',
  pair:'M -17 22 C -18 13 -30 14 -35 21 C -41 31 -27 36 -20 29 C -18 27 -17 25 -17 22 L -17 -25 L 24 -35 L 24 13 C 23 5 11 5 5 13 C -1 24 13 29 21 21 C 23 19 24 16 24 13 M -17 -16 L 24 -26',
  bass:'M -19 -10 C -29 -9 -30 -23 -20 -27 C -8 -34 9 -26 15 -13 C 23 7 8 25 -24 38 M -17 -28 C 1 -31 17 -17 13 1 C 9 18 -6 29 -24 38'
 };
 let groups=[],dots=[],stars=[],frame=0,active=false,start=0,last=0,remaining=0,prev=null,W=0,H=0,pressed=false;
 const art=()=>document.querySelector('#page .piano-art');
 function size(){
  W=innerWidth;H=innerHeight;const d=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0);
 }
 function group(x,y,scale,rot=0){const g={x,y,scale,rot,phase:rand(0,TAU)};groups.push(g);return g}
 function add(g,x,y){
  dots.push({g,x,y,sx:g.x<.5?-18:W+18,sy:rand(H*.12,H*.82),lag:rand(0,.52),phase:rand(0,TAU),r:rand(.50,.83),a:rand(.56,1),state:0,px:0,py:0,vx:0,vy:0,age:0,life:rand(.8,1.42)});
 }
 function glyph(g,name){
  path.setAttribute('d',shapes[name]);let length=path.getTotalLength(),step=4.2;
  for(let i=0;i<length;i+=step){const q=path.getPointAtLength(i);add(g,q.x,q.y)}
  if(name==='bass')for(const [x,y,r] of [[-21,-16,7],[28,-24,3.8],[28,-8,3.8]]){
   add(g,x,y);for(let n=0;n<8;n++){const a=n*TAU/8;add(g,x+r*Math.cos(a),y+r*Math.sin(a))}
   if(r>5)for(let n=0;n<4;n++){const a=n*TAU/4;add(g,x+r*.45*Math.cos(a),y+r*.45*Math.sin(a))}
  }
 }
 function lissajous(g){
  // Parametric plot of two perpendicular simple harmonic motions: x = A sin(3t), y = B sin(2t + π/6).
  let old=null;
  for(let i=0;i<=720;i++){let t=i/720*TAU,x=39*Math.sin(3*t),y=27*Math.sin(2*t+Math.PI/6);if(old&&Math.hypot(x-old.x,y-old.y)<5.4)continue;old={x,y};add(g,x,y)}
 }
 function begin(){
  active=true;groups=[];dots=[];stars=[];prev=null;pressed=false;
  sky.append(canvas);size();
  glyph(group(.16,.42,.33,-.03),'clef');
  glyph(group(.43,.75,.32,.11),'pair');
  glyph(group(.83,.63,.31,.05),'bass');
  lissajous(group(.68,.21,.38,0));
  for(const [x,y,r] of [[.33,.16,2.4],[.97,.25,2.5],[.09,.86,2],[.54,.48,2.5],[.88,.93,2]])stars.push({x,y,r,phase:rand(0,TAU)});
  remaining=dots.length;start=last=performance.now();wake();
 }
 function stop(){active=false;cancelAnimationFrame(frame);frame=0;canvas.remove();groups=[];dots=[];stars=[];prev=null}
 function sync(){
  const wanted=/^#piano(?:\?|$)/.test(location.hash)&&!!art();
  if(wanted&&!active)begin();else if(!wanted&&active)stop();else if(wanted)wake();
 }
 function wake(){if(active&&!frame&&!document.hidden)frame=requestAnimationFrame(paint)}
 function scatter(p,x,y,burst=false){
  if(p.state)return;p.state=1;remaining--;
  const a=Math.atan2(p.py-y,p.px-x)+rand(-.7,.7),speed=rand(28,66)*(burst?.82:1);
  p.vx=Math.cos(a)*speed;p.vy=Math.sin(a)*speed-8;p.age=0;
 }
 function erase(x,y){
  if(!active||performance.now()-start<550)return;
  const box=art()?.getBoundingClientRect();if(!box)return;
  if(x<box.left-30||x>box.right+30||y<box.top-30||y>box.bottom+30){prev=null;return}
  const now=performance.now(),old=prev&&now-prev.t<150?prev:null;prev={x,y,t:now};
  const radius=box.width<130?17:24;
  for(const p of dots){if(p.state)continue;
   let cx=x,cy=y;if(old){const dx=x-old.x,dy=y-old.y,u=clamp(((p.px-old.x)*dx+(p.py-old.y)*dy)/(dx*dx+dy*dy||1),0,1);cx=old.x+u*dx;cy=old.y+u*dy}
   if(Math.hypot(p.px-cx,p.py-cy)<radius)scatter(p,cx,cy);
  }
  if(remaining&&remaining<Math.max(8,dots.length*.035))for(const p of dots)if(!p.state)scatter(p,x,y,true);
  wake();
 }
 function paint(now){
  frame=0;if(!active)return;const box=art()?.getBoundingClientRect();if(!box)return;
  const dt=clamp((now-last)/1000,0,.045);last=now;
  const t=reduced.matches?3:(now-start)/1000,clock=reduced.matches?0:now/1000,scale=Math.min(1,box.width/155);
  ctx.clearRect(0,0,W,H);ctx.fillStyle=getComputedStyle(root).getPropertyValue('--hi').trim()||'#e1beb3';
  for(const star of stars){
   const x=box.left+star.x*box.width,y=box.top+star.y*box.height,pulse=.42+.42*Math.sin(clock*1.22+star.phase);
   for(let j=0;j<5;j++){const a=(j-1)*Math.PI/2,r=j?star.r:0;ctx.globalAlpha=clamp(pulse*(j?.65:1),0,1);ctx.beginPath();ctx.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,j?.47:.87,0,TAU);ctx.fill()}
  }
  let moving=false;
  for(const p of dots){if(p.state===2)continue;
   const g=p.g,s=g.scale*scale,rot=g.rot+.028*Math.sin(clock*.51+g.phase);
   const cx=box.left+g.x*box.width+2*Math.sin(clock*.61+g.phase),cy=box.top+g.y*box.height+3.1*Math.sin(clock*.68+g.phase);
   const u=clamp((t-p.lag)/1.31,0,1),ease=1-(1-u)**3;
   let alpha=p.a*(.78+.22*Math.sin(clock*1.4+p.phase));
   if(!p.state){const tx=cx+(p.x*Math.cos(rot)-p.y*Math.sin(rot))*s,ty=cy+(p.x*Math.sin(rot)+p.y*Math.cos(rot))*s;
    p.px=p.sx+(tx-p.sx)*ease;p.py=p.sy+(ty-p.sy)*ease;alpha*=u;if(u<1)moving=true;
   }else{p.age+=reduced.matches?p.life:dt;p.px+=p.vx*dt;p.py+=p.vy*dt;p.vx*=Math.exp(-dt*1.4);p.vy*=Math.exp(-dt*1.4);alpha*=Math.pow(Math.max(0,1-p.age/p.life),1.6);if(p.age>=p.life){p.state=2;continue}moving=true}
   ctx.globalAlpha=clamp(alpha,0,1);ctx.beginPath();ctx.arc(p.px,p.py,p.r*(.75+.25*scale),0,TAU);ctx.fill();
  }
  ctx.globalAlpha=1;
  if(!reduced.matches||moving)wake();
 }
 document.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'||pressed)erase(e.clientX,e.clientY)},{passive:true});
 document.addEventListener('pointerdown',e=>{pressed=true;prev=null;erase(e.clientX,e.clientY)},{passive:true});
 for(const type of ['pointerup','pointercancel','pointerleave'])document.addEventListener(type,()=>{prev=null;pressed=false});
 window.addEventListener('resize',()=>{if(active){size();prev=null;wake()}});
 window.addEventListener('scroll',()=>{prev=null;wake()},{passive:true});
 window.addEventListener('hashchange',sync);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else wake()});
 new MutationObserver(sync).observe($('page'),{childList:true});
 new MutationObserver(wake).observe(root,{attributes:true,attributeFilter:['class']});
 reduced.addEventListener('change',wake);sync();
})();
