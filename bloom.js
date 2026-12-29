(()=>{
const TAU=2*Math.PI,phi=(1+Math.sqrt(5))/2,golden=TAU/(phi*phi);
function build(kind){
 const pts=[];let starId=0;const add=(x,y,t,weight=.8,extra={})=>{if(x>.025&&x<.975&&y>.025&&y<.735)pts.push({x,y,at:t,weight,phase:pts.length*2.399963,...extra})};
 function trace(f,delay=0,dur=.85,step=.006,weight=.8){
  let prev;
  for(let i=0;i<=2000;i++){
   const u=i/2000,[x,y]=f(u);
   if(prev&&Math.hypot(x-prev[0],y-prev[1])<step)continue;
   prev=[x,y];add(x,y,delay+dur*u,weight);
  }
 }
 const circ=(x,y,r,delay=0,w=.52,step=.009)=>trace(u=>[x+r*Math.cos(TAU*u),y+r*Math.sin(TAU*u)],delay,.74,step,w);
 function ellipse(x,y,a,b,rot,delay=0,w=.55,step=.008){
  trace(u=>{const t=TAU*u,X=a*Math.cos(t),Y=b*Math.sin(t);return [x+X*Math.cos(rot)-Y*Math.sin(rot),y+X*Math.sin(rot)+Y*Math.cos(rot)]},delay,.92,step,w);
 }
 function segment(x,y,X,Y,delay=0,w=.5,step=.011){trace(u=>[x+(X-x)*u,y+(Y-y)*u],delay,.52,step,w)}
 function petal(x,y,r,angle,width,delay,scale=1,w=1){
  trace(u=>{const t=TAU*u,a=.04+.96*(1-Math.cos(t))/2,b=width*Math.sin(t)*(.68+.32*Math.sin(t/2));return [x+r*scale*(a*Math.cos(angle)-b*Math.sin(angle)),y+r*scale*(a*Math.sin(angle)+b*Math.cos(angle))]},delay,.55,.0058,w);
 }
 function star(x,y,r,t,w=.85){
  // Five separate points, not little strokes. All five shimmer as one star.
  const spark=++starId,phase=spark*2.399963;
  add(x,y,t,w,{spark,core:true,sparkPhase:phase});
  for(let i=0;i<4;i++){const a=i*TAU/4;add(x+r*Math.cos(a),y+r*Math.sin(a),t+.09,w*.84,{spark,core:false,sparkPhase:phase})}
 }
 function rosette(x,y,r,n,angle,delay,inner=.74){
  for(let j=0;j<n;j++){
   const a=angle+j*TAU/n;
   petal(x,y,r,a,.25,delay+j*.06,1,1);
   petal(x,y,r,a+.045,.18,delay+j*.06+.08,inner,.72);
   segment(x+r*.18*Math.cos(a),y+r*.18*Math.sin(a),x+r*.86*Math.cos(a),y+r*.86*Math.sin(a),delay+.24+j*.04,.49,.010);
  }
  circ(x,y,r*.16,delay,.72,.006);
 }
 function dial(x,y,r,n,delay){
  circ(x,y,r,delay,.69,.008);
  for(let j=0;j<n;j++){
   const a=TAU*j/n,L=j%5===0?.077:.027;
   segment(x+(1-L)*r*Math.cos(a),y+(1-L)*r*Math.sin(a),x+r*Math.cos(a),y+r*Math.sin(a),delay+j/n*.6,j%5===0?.88:.52,.005);
  }
 }
 function orbitalDot(x,y,r,a,delay){star(x+r*Math.cos(a),y+r*Math.sin(a),.009,delay,.9)}
 if(kind===0){
  for(const [x,y,r,d] of [[.25,.475,.178,.1],[.681,.302,.232,0]]){
   rosette(x,y,r,7,-Math.PI/2,d,.67);
   circ(x,y,r*1.10,d+.12,.57,.010);
   circ(x,y,r*.32,d+.20,.42,.009);
   for(let j=0;j<7;j++)orbitalDot(x,y,r*1.10,-Math.PI/2+j*TAU/7,1);
  }
  ellipse(.48,.385,.44,.155,-.38,.2,.62,.008);
  ellipse(.48,.385,.43,.115,.31,.32,.43,.012);
  star(.11,.18,.015,.7);star(.88,.59,.012,.7);
 }
 return pts;
}
(()=>{
 const canvas=$('bloom'),ctx=canvas.getContext('2d');
 let points=[],anchor=null,cover=null,start=0,lastBrush=null,lastShip=null,frame=0,w=0,h=0,box=null,cleaned=false,lastPaint=-Infinity;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>x*x*(3-2*x);
 function resize(){
  w=innerWidth;h=innerHeight;const d=Math.min(3,Math.max(1,devicePixelRatio||1));
  updateBox();
  const surface=Math.ceil(Math.max(h,(box?.bottom||0)+window.scrollY+65));
  canvas.style.height=surface+'px';
  canvas.width=Math.round(w*d);canvas.height=Math.round(surface*d);ctx.setTransform(d,0,0,d,0,0);
  updateBox();
 }
 function updateBox(){if(anchor?.isConnected)box=anchor.getBoundingClientRect()}
 function place(p){return {x:box.left+p.x*box.width,y:box.top+p.y*box.width}}
 function clear(){
  cancelAnimationFrame(frame);frame=0;points=[];canvas.hidden=true;
  anchor?.remove();anchor=null;cover=null;lastBrush=lastShip=null;
 }
 function bloom(){
  clear();cover=document.querySelector('.identity');if(!cover||!ctx)return;
  anchor=document.createElement('span');anchor.className='bouquet-space';anchor.setAttribute('aria-hidden','true');cover.prepend(anchor);
  canvas.hidden=false;resize();start=performance.now();cleaned=false;lastPaint=-Infinity;
  points=build(0).map((p,i)=>{
   // Both page edges feed the drawing, with a lightly staggered departure.
   const side=p.x<.49?-1:1;
   const sourceY=(.12+(i*.61803398875%1)*.76);
   return {...p,side,sourceY,depart:p.at*.37+(i*.381966%1)*.22,travel:.74+(i*.754877%1)*.43,hit:null};
  });
  wake();
 }
 function wake(){if(points.length&&!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
 function position(p,t){
  const dest=place(p),u=clamp((t-p.depart)/p.travel),e=smooth(u);
  const sx=p.side<0?-12:w+12,sy=p.sourceY*h;
  // A flowing inward arc, tapering to zero exactly at the mathematical point.
  const wave=Math.sin(Math.PI*u),bend=(Math.sin(p.phase)*.055+.045*p.side)*h;
  return {x:sx+(dest.x-sx)*e,y:sy+(dest.y-sy)*e+bend*wave,alpha:clamp(u*5),done:u>=1};
 }
 function draw(now){
  frame=0;if(!cover?.isConnected||!anchor?.isConnected){clear();return}
  // The bouquet stays fixed; only light changes. A modest frame rate is enough for the subtle effect.
  if(!reduced.matches&&now-lastPaint<32){wake();return}
  lastPaint=now;
  updateBox();if(!box?.width)return;
  const t=reduced.matches?5:(now-start)/1000;
  ctx.clearRect(0,0,w,canvas.height);ctx.fillStyle=getComputedStyle(root).getPropertyValue('--hi').trim()||'#e1beb3';
  const base=Math.min(.92,Math.max(.34,box.width*.0020));let active=false,alive=0;
  for(const p of points){
   const q=position(p,t);if(!q.done)active=true;
   let {x,y,alpha}=q,r=base*(.66+.34*Math.min(1.7,p.weight));
   // All dots share the site's accent colour. Contrast creates a quiet, varied glow.
   const shimmer=.5+.5*Math.sin(p.phase*2.713+p.x*29+p.y*17);
   const accent=.5+.5*Math.cos(p.phase*1.193);
   const light=.58+.44*Math.pow(shimmer,.72)+(accent>.94?.13:0);
   alpha*=Math.min(1,(.45+.47*Math.min(1,p.weight))*light);
   r*=.88+.12*shimmer;
   const clock=reduced.matches?0:now/1000;
   if(p.spark){
    const pulse=.5+.5*Math.sin(clock*(.71+.035*(p.spark%5))+p.sparkPhase);
    alpha*=.12+.88*Math.pow(pulse,1.45);r*=p.core?1.14:.67;
   }else if(!reduced.matches&&Math.sin(p.phase*1.793)>.80){
    // Isolated highlights and little fades, with slow, non-synchronised peaks.
    const pulse=Math.sin(clock*(.48+.38*shimmer)+p.phase);
    alpha*=1+.34*Math.pow(Math.max(0,pulse),10)-.46*Math.pow(Math.max(0,-pulse),12);
   }
   alpha=clamp(alpha);
   if(p.hit){
    const age=(now-p.hit.time)/1000,dur=p.hit.duration;
    if(age>=dur)continue;
    active=true;const u=clamp(age/dur),d=1-Math.exp(-u*2.8);
    x+=p.hit.vx*d;y+=p.hit.vy*d;alpha*=Math.pow(1-u,1.65);r*=1-.32*u;
   }else alive++;
   if(alpha<.005)continue;
   ctx.globalAlpha=alpha;ctx.beginPath();ctx.arc(x,y+window.scrollY,r,0,TAU);ctx.fill();
  }
  ctx.globalAlpha=1;
  if(!cleaned&&t>=2&&alive<=Math.max(18,Math.floor(points.length*.026))&&alive>0){
   cleaned=true;
   for(const p of points)if(!p.hit)disperse(p,now,p.phase,24+16*Math.sin(p.phase*.3));
   active=true;
  }
  if(active||(!reduced.matches&&alive>0))wake();
 }
 function disperse(p,now,a,speed){
  p.hit={time:now,duration:reduced.matches?0:.58+.42*(.5+.5*Math.cos(p.phase)),vx:speed*Math.cos(a),vy:speed*Math.sin(a)};
 }
 function scatter(x,y,now,radius,previous){
  if(!points.length||!anchor?.isConnected)return;
  updateBox();
  const t=reduced.matches?5:(now-start)/1000;
  if(!box?.width)return;
  const old=previous||{x,y};
  // Reject distant events quickly once the opening has finished.
  if(t>2&&(Math.max(x,old.x)<box.left-radius||Math.min(x,old.x)>box.right+radius||Math.max(y,old.y)<box.top-radius||Math.min(y,old.y)>box.bottom+radius))return;
  const dx=x-old.x,dy=y-old.y,den=dx*dx+dy*dy||1;let changed=false;
  for(const p of points){
   if(p.hit)continue;
   const q=position(p,t);
   // Let arriving particles finish their path before they can be dispersed.
   if(!q.done)continue;
   const ax=q.x-old.x,ay=q.y-old.y,s=clamp((ax*dx+ay*dy)/den);
   const vx=ax-s*dx,vy=ay-s*dy,d=Math.hypot(vx,vy);
   if(d>radius*(.86+.14*Math.sin(p.phase)))continue;
   const angle=(d<.5?p.phase:Math.atan2(vy,vx))+Math.sin(p.phase*2)*.36;
   const speed=radius*(.65+.6*(1-d/radius)+.42*(.5+.5*Math.cos(p.phase)));
   disperse(p,now,angle,speed);changed=true;
  }
  if(changed)wake();
 }
 function pointer(e){
  if(!points.length||e.target?.closest?.('#ship,header,dialog')){lastBrush=null;return}
  const x=e.clientX,y=e.clientY,now=performance.now();
  const old=lastBrush&&now-lastBrush.time<140&&lastBrush.id===e.pointerId?lastBrush:null;
  lastBrush={x,y,time:now,id:e.pointerId};
  scatter(x,y,now,Math.max(13,Math.min(49,(box?.width||330)*.13)),old);
 }
 for(const evt of ['pointermove','pointerdown'])document.addEventListener(evt,pointer,{passive:true});
 for(const evt of ['pointerleave','pointerup','pointercancel'])document.addEventListener(evt,()=>lastBrush=null);
 document.addEventListener('ship-position',e=>{
  const {x,y}=e.detail,now=performance.now();
  if(lastShip&&Math.hypot(x-lastShip.x,y-lastShip.y)<.2)return;
  const old=lastShip&&now-lastShip.time<180?lastShip:null;
  lastShip={x,y,time:now};scatter(x,y,now,Math.max(11,(box?.width||330)*.065),old);
 });
 function sync(){const identity=document.querySelector('.identity');if(!identity){clear();return}if(identity!==cover||!anchor?.isConnected)bloom()}
 new MutationObserver(sync).observe($('page'),{childList:true});
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href="#home"],a[href="#browse"]');
  if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();const hash=link.getAttribute('href');
  if(location.hash!==hash)history.pushState(null,'',hash);
  route();if(hash==='#home'){$('page').focus({preventScroll:true});bloom()}else sync();
 });
 window.addEventListener('hashchange',()=>{if(!location.hash||location.hash==='#home')bloom();else sync()});
 window.addEventListener('resize',()=>{if(points.length){resize();wake()}});
 window.addEventListener('scroll',()=>{lastBrush=lastShip=null},{passive:true});
 new MutationObserver(wake).observe(root,{attributes:true,attributeFilter:['class']});
 reduced.addEventListener('change',wake);
 window.addEventListener('pageshow',e=>{if(e.persisted)bloom()});
 document.addEventListener('visibilitychange',wake);
 if(window.ResizeObserver)new ResizeObserver(()=>{if(points.length){resize();wake()}}).observe($('page'));
 sync();
})();
})();
