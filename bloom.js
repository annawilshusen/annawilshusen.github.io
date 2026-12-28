// Polar rose r = cos(5θ). A second, smaller orbit winds between its petals.
(()=>{
 const canvas=$('bloom'),ctx=canvas.getContext('2d');
 let frame=0;
 const tau=2*Math.PI;
 const clamp=x=>Math.min(1,Math.max(0,x));
 const ease=t=>t*t*(3-2*t);
 function clear(){
  cancelAnimationFrame(frame);
  canvas.hidden=true;
  canvas.width=canvas.height=1;
  document.body.classList.remove('gather');
 }
 function bloom(){
  clear();
  const cover=document.querySelector('.identity');
  if(!cover||reduced.matches||!ctx)return;
  const w=innerWidth,h=innerHeight,mobile=w<750;
  const ratio=Math.min(2,devicePixelRatio||1);
  canvas.width=w*ratio;canvas.height=h*ratio;
  canvas.hidden=false;
  ctx.scale(ratio,ratio);
  const css=getComputedStyle(document.body);
  const ink=css.getPropertyValue('--hi').trim(),light=css.getPropertyValue('--fg').trim();
  const radius=mobile?Math.min(w*.205,h*.103):Math.min(w*.145,h*.225);
  const cx=mobile?w*.77:Math.min(w-radius-12,w*.80);
  const cy=mobile?Math.max(146,h*.262):h*.46;
  const seeds=[...document.querySelectorAll('#sky span')].filter(s=>!s.hidden).map(s=>s.getBoundingClientRect());
  const count=mobile?255:455;
  const stars=Array.from({length:count},(_,i)=>{
   const source=seeds[i%seeds.length],u=i*.61803398875%1,inner=i%4===0;
   const theta=u*Math.PI,rad=Math.cos(5*theta)*(inner?.58:1);
   return {x:source?.x??w*u,y:source?.y??h*(i*.372%1),a:theta+(inner?Math.PI/5:0),r:rad,
    size:(mobile?.52:.64)+(i*47%97)/114,lag:(i*17%103)/103,phase:u*tau};
  });
  document.body.classList.add('gather');
  cover.animate?.([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:540,easing:'ease-out'});
  const start=performance.now();
  function paint(now){
   const t=(now-start)/1000;
   if(t>1.82||reduced.matches||!cover.isConnected){clear();return}
   ctx.clearRect(0,0,w,h);
   for(const p of stars){
    const into=ease(clamp((t-.18*p.lag)/.65)),out=ease(clamp((t-1.03-.22*p.lag)/.55));
    const a=p.a-1.55+t*.33+(1-into)*1.1+out*.6;
    const r=p.r*radius*(1+.035*Math.sin(t*5)+out*1.7);
    const x=p.x+(cx+r*Math.cos(a)-p.x)*into+out*radius*.42;
    const y=p.y+(cy+r*Math.sin(a)-p.y)*into-out*radius*.55;
    ctx.globalAlpha=clamp(t*6)*(.32+.57*into)*(1-out)*(.78+.22*Math.cos(p.phase+t*4));
    ctx.fillStyle=p.lag>.73?light:ink;
    ctx.beginPath();ctx.arc(x,y,p.size,0,tau);ctx.fill();
   }
   frame=requestAnimationFrame(paint);
  }
  frame=requestAnimationFrame(paint);
 }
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
