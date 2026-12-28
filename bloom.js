// Each petal traces one lobe of r = cos(5θ), sampled by arc length.
(()=>{
 const canvas=$('bloom'),ctx=canvas.getContext('2d'),tau=2*Math.PI;
 let cover,frame,started,previous,points=[],width;
 function clear(){
  cancelAnimationFrame(frame);canvas.style.opacity='0';points=[];previous=null;
 }
 function layout(){
  width=canvas.getBoundingClientRect().width;
  if(!width)return;
  const scale=Math.min(3,devicePixelRatio||1);
  canvas.width=Math.round(width*scale);canvas.height=Math.round(width*.76*scale);
  ctx.setTransform(scale,0,0,scale,0,0);
 }
 function bloom(){
  clear();cover=document.querySelector('.identity');
  if(!cover||!ctx)return;
  cover.prepend(canvas);canvas.hidden=false;canvas.style.opacity='1';layout();
  started=performance.now();
  for(const [x,y,r,rotation,delay] of [[.244,.477,.194,-1.34,.19],[.683,.303,.268,-1.67,0]]){
   for(let i=0;i<5;i++){
    const angle=rotation+i*tau/5;
    let last=null;
    for(let j=0;j<=640;j++){
     const a=(j/640-.5)*Math.PI/5,d=r*Math.cos(5*a);
     if(d<.024)continue;
     const px=x+d*Math.cos(angle+a),py=y+d*Math.sin(angle+a);
     if(last&&Math.hypot(px-last.x,py-last.y)<.011)continue;
     last={x:px,y:py,at:delay+i*.145+j/640*.67};
     points.push(last);
    }
   }
   points.push({x,y,at:delay});
  }
  paint();
 }
 function paint(){
  cancelAnimationFrame(frame);
  if(!cover?.isConnected){clear();return}
  const t=reduced.matches?3:(performance.now()-started)/1000;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle=getComputedStyle(root).getPropertyValue('--hi').trim()||'#e1beb3';
  ctx.beginPath();
  for(const p of points){
   if(p.gone||t<p.at)continue;
   const size=Math.min(1.05,width*.0032)*Math.min(1,(t-p.at)*14);
   ctx.moveTo(p.x*width+size,p.y*width);
   ctx.arc(p.x*width,p.y*width,size,0,tau);
  }
  ctx.fill();
  if(t<1.75)frame=requestAnimationFrame(paint);
 }
 function erase(e){
  if(!points.length||!width||!cover?.isConnected)return;
  const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  const radius=e.pointerType==='touch'?22:14;
  const now=performance.now(),t=reduced.matches?3:(now-started)/1000;
  const prev=previous&&previous.id===e.pointerId&&now-previous.time<120?previous:{x,y};
  previous={x,y,id:e.pointerId,time:now};
  const dx=x-prev.x,dy=y-prev.y;
  let changed=false;
  for(const p of points){
   if(p.gone||p.at>t)continue;
   const a=p.x*width-prev.x,c=p.y*width-prev.y;
   const u=Math.max(0,Math.min(1,(a*dx+c*dy)/(dx*dx+dy*dy||1)));
   if(Math.hypot(a-u*dx,c-u*dy)<radius){p.gone=true;changed=true}
  }
  if(changed)paint();
 }
 for(const type of ['pointermove','pointerdown'])document.addEventListener(type,erase,{passive:true});
 for(const type of ['pointerleave','pointerup','pointercancel'])document.addEventListener(type,()=>previous=null);
 window.addEventListener('resize',()=>{if(points.length){layout();paint()}});
 new MutationObserver(()=>{if(points.length)paint()}).observe(root,{attributes:true,attributeFilter:['class']});
 reduced.addEventListener('change',()=>{if(points.length)paint()});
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
