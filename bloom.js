// Two harmonics with a 1:6 frequency ratio give five interlaced loops.
(()=>{
 const canvas=$('bloom'),ctx=canvas.getContext('2d'),tau=2*Math.PI;
 let cover,frame,started,last,points=[],width,cursor=null,ink;
 function clear(){
  cancelAnimationFrame(frame);canvas.style.opacity='0';points=[];cursor=null;
 }
 function layout(){
  width=canvas.getBoundingClientRect().width;
  if(!width)return;
  const scale=Math.min(3,Math.max(2,devicePixelRatio||1));
  canvas.width=Math.round(width*scale);canvas.height=Math.round(width*.76*scale);
  ctx.setTransform(scale,0,0,scale,0,0);
 }
 function bloom(){
  clear();cover=document.querySelector('.identity');
  if(!cover||!ctx)return;
  cover.prepend(canvas);canvas.hidden=false;canvas.style.opacity='1';layout();
  started=last=performance.now();
  for(const [x,y,r,rot,delay,spin] of [[.244,.477,.194,-1.34,.14,-1],[.683,.303,.268,-1.67,0,1]]){
   for(let layer=0;layer<5;layer++){
    const a=.53+.036*layer,b=1-a,scale=r*(1-.067*layer);
    let prev=null;
    for(let i=0;i<3200;i++){
     const u=i/3200,t=tau*u,angle=rot+spin*(t+layer*.061);
     const px=x+scale*(a*Math.cos(angle)+b*Math.cos(angle+spin*5*t));
     const py=y+scale*(a*Math.sin(angle)+b*Math.sin(angle+spin*5*t));
     if(prev&&Math.hypot(px-prev.x,py-prev.y)<.0076)continue;
     prev={x:px,y:py,at:delay+.081*layer+u*.88,dx:0,dy:0,vx:0,vy:0};
     points.push(prev);
    }
   }
  }
  refresh();
 }
 function refresh(){
  ink=getComputedStyle(root).getPropertyValue('--hi').trim()||'#e1beb3';
  if(points.length)paint();
 }
 function paint(){
  cancelAnimationFrame(frame);
  if(!cover?.isConnected){clear();return}
  const now=performance.now(),dt=Math.min(.032,(now-last)/1000);
  last=now;
  const t=reduced.matches?3:(now-started)/1000;
  let moving=false;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle=ink;
  const radius=Math.min(.64,width*.00205);
  for(const p of points){
   if(t<p.at)continue;
   const x=p.x*width,y=p.y*width;
   let tx=0,ty=0;
   if(cursor&&!reduced.matches){
    const a=x-cursor.x,b=y-cursor.y,q=(a*a+b*b)/2304;
    if(q<5){
     const f=Math.exp(-q);
     tx=f*(.48*a-.73*b+cursor.dx);
     ty=f*(.48*b+.73*a+cursor.dy);
    }
   }
   // Damped spring with a tangential current and a short pointer wake.
   p.vx+=(185*(tx-p.dx)-20*p.vx)*dt;
   p.vy+=(185*(ty-p.dy)-20*p.vy)*dt;
   p.dx+=p.vx*dt;p.dy+=p.vy*dt;
   if(Math.abs(tx-p.dx)+Math.abs(ty-p.dy)+Math.abs(p.vx)+Math.abs(p.vy)>.025)moving=true;
   else {p.dx=tx;p.dy=ty;p.vx=p.vy=0}
   const size=radius*Math.min(1,(t-p.at)*11);
   ctx.beginPath();
   ctx.arc(x+p.dx,y+p.dy,size,0,tau);ctx.fill();
  }
  if(cursor){cursor.dx*=Math.exp(-dt*9);cursor.dy*=Math.exp(-dt*9)}
  if(t<1.5||moving)frame=requestAnimationFrame(paint);
 }
 function wake(){
  cancelAnimationFrame(frame);frame=requestAnimationFrame(paint);
 }
 function release(){if(cursor){cursor=null;wake()}}
 function flow(e){
  if(!points.length||reduced.matches)return;
  const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
  if(x<0||y<0||x>width||y>width*.76){release();return}
  const limit=v=>Math.max(-18,Math.min(18,v));
  cursor={x,y,dx:cursor?limit(x-cursor.x):0,dy:cursor?limit(y-cursor.y):0};
  wake();
 }
 for(const type of ['pointermove','pointerdown'])document.addEventListener(type,flow,{passive:true});
 for(const type of ['pointerleave','pointerup','pointercancel'])document.addEventListener(type,release);
 window.addEventListener('scroll',release,{passive:true});
 window.addEventListener('resize',()=>{if(points.length){cursor=null;layout();paint()}});
 new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['class']});
 reduced.addEventListener('change',()=>{cursor=null;refresh()});
 function sync(){
  const identity=document.querySelector('.identity');
  if(!identity){clear();cover=null;return}
  if(identity!==cover||!canvas.isConnected)bloom();
 }
 new MutationObserver(sync).observe($('page'),{childList:true});
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href="#home"],a[href="#browse"]');
  if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();
  const hash=link.getAttribute('href');
  if(location.hash!==hash)history.pushState(null,'',hash);
  route();
  if(hash==='#home'){ $('page').focus({preventScroll:true});bloom() }
  else sync();
 });
 window.addEventListener('hashchange',()=>{if(!location.hash||location.hash==='#home')bloom();else sync()});
 window.addEventListener('pageshow',e=>{if(e.persisted)bloom()});
 sync();
})();
