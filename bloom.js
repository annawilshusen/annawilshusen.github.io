// Two spiral rosettes. Each successive contour contracts and turns.
(()=>{
 const canvas=$('bloom'),ctx=canvas.getContext('2d'),tau=2*Math.PI;
 let frame,flowers=[],exit=null,started=0,cover;
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function clear(){
  cancelAnimationFrame(frame);canvas.style.opacity="0";flowers=[];exit=null;
 }
 function layout(){
  if(!cover?.isConnected)return;
  const box=cover.getBoundingClientRect(),note=cover.querySelector('.note').getBoundingClientRect();
  const narrow=innerWidth<900;
  const left=narrow?box.left:Math.max(note.right+12,cover.querySelector("h1").getBoundingClientRect().right-30);
  const width=narrow?box.width:Math.min(innerWidth-left-12,innerHeight*.55,390);
  const height=width*.76;
  const top=narrow?box.top-height-8:Math.max(box.top,note.top-height*.56);
  Object.assign(canvas.style,{position:'absolute',inset:'auto',left:left+'px',top:top+scrollY+'px',width:width+'px',height:height+'px'});
  const scale=Math.min(3,devicePixelRatio||1);
  canvas.width=width*scale;canvas.height=height*scale;
  ctx.setTransform(scale,0,0,scale,0,0);
  flowers=[[.258,.478,.203,-1],[.683,.29,.26,1]].map(([x,y,r,d],index)=>{
   const points=[];
   function add(a,b,delay,size,color){
    const phase=points.length*2.39996;
    points.push({x:a*r*width,y:b*r*width,delay,size,phase,color});
   }
   for(let layer=0;layer<10;layer++){
    const radius=.765**layer;
    const steps=Math.max(38,Math.round(2.85*radius*r*width));
    for(let i=0;i<steps;i++){
     const u=i/steps,t=u*tau;
     const length=radius*(.785+.205*Math.cos(5*t)+.026*Math.cos(10*t+.8));
     const angle=d*(t+.36*layer+.21*Math.sin(5*t+.65))-.98;
     add(length*Math.cos(angle),length*Math.sin(angle),.27*(9-layer)+u*.8+index*.47,
       .48+.38*radius+.22*Math.cos(i*2.4),layer%3===1?1:0);
    }
   }
   for(let i=0;i<130;i++){
    const u=i/130,a=d*(u*7.9+1.6),q=1.16*Math.exp(-.32*u*7.9);
    add(d*1.04+q*Math.cos(a),-.46+q*Math.sin(a),3.1+u*1.7,.52,2);
   }
   return {x:x*width,y:y*width,r:r*width,points};
  });
 }
 function bloom(){
  clear();cover=document.querySelector('.identity');
  if(!cover||!ctx)return;
  canvas.hidden=false;canvas.style.opacity="1";layout();started=performance.now();
  function paint(now){
   if(!cover.isConnected){clear();return}
   const still=reduced.matches,t=still?8:(now-started)/1000;
   const out=exit===null?0:still?1:ease((now-exit)/950);
   if(out>=1){clear();return}
   const colors=root.classList.contains('light')?['#a63555','#874724','#955a28']:['#ffa8bb','#ffe5be','#edc68d'];
   ctx.clearRect(0,0,canvas.width,canvas.height);
   for(const f of flowers){
    ctx.save();ctx.translate(f.x,f.y);
    ctx.rotate(.045*Math.sin(t*.58+f.x));
    for(const p of f.points){
     const u=ease((t-p.delay)/2.45);
     if(!u)continue;
     const a=p.phase+(1-u)*2.8,drift=f.r*((1-u)*1.32+out*.8);
     const x=p.x+drift*Math.cos(a),y=p.y+drift*Math.sin(a);
     const pulse=.81+.19*Math.cos(t*2+p.phase);
     ctx.fillStyle=colors[p.color];
     ctx.globalAlpha=u*(1-out)*pulse*(p.color===2?.66:1);
     ctx.beginPath();ctx.arc(x,y,p.size,0,tau);ctx.fill();
    }
    ctx.restore();
   }
   if(!still)frame=requestAnimationFrame(paint);
  }
  frame=requestAnimationFrame(paint);
 }
 function dismiss(e){
  if(!flowers.length||exit!==null)return;
  const b=canvas.getBoundingClientRect();
  if(flowers.some(f=>Math.hypot(e.clientX-b.left-f.x,e.clientY-b.top-f.y)<f.r)){
   if(reduced.matches)clear();else exit=performance.now();
  }
 }
 document.addEventListener('pointermove',dismiss,{passive:true});
 document.addEventListener('pointerdown',dismiss,{passive:true});
 window.addEventListener('resize',()=>{if(flowers.length)reduced.matches?bloom():layout()});
 reduced.addEventListener('change',()=>{if(flowers.length)bloom()});
 document.addEventListener('click',event=>{
  const a=event.target.closest('a[href="#home"],a[href="#browse"]');
  if(!a||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
  event.preventDefault();
  const hash=a.getAttribute('href');
  if(location.hash!==hash)history.pushState(null,'',hash);
  route();
  if(hash==='#home'){ $('page').focus({preventScroll:true});bloom() }
  else clear();
 });
 window.addEventListener('hashchange',()=>{if(location.hash==='#home'||!location.hash)bloom();else clear()});
 if(!location.hash||location.hash==='#home')bloom();else clear();
})();
