// Curriculum vitae: approved composition 01, animated when the section becomes visible.
(()=>{
const T=2*Math.PI,rand=(a,b)=>a+Math.random()*(b-a),clamp=x=>Math.max(0,Math.min(1,x));
let stage=null,canvas=null,ctx=null,W=0,H=0,points=[],s=0,raf=0,ready=false,textBoxes=[],narrow=false,artTop=0,artH=0,pointer=null,lastPaint=0,started=false,pausedAt=0,visibilityObserver=null,resizeObserver=null,resizeTimer=0;
function add(x,y,a=.8,r=.66,kind='art'){
 if(x<0||x>W||y<0||y>H)return;
 if(kind==='art'&&!narrow&&textBoxes.some(b=>x>b.x-6&&x<b.x+b.w+6&&y>b.y-4&&y<b.y+b.h+4))return;
 points.push({x,y,a,r,kind,sx:Math.random()<.5?-18:W+18,sy:rand(0,H),lag:rand(0,.64),phase:rand(0,T),travel:rand(.9,1.56),light:0});
}
const X=x=>x*W,Y=y=>artTop+y*artH;
function trace(fn,N=500,step=1.5,a=.6,r=.65){let old;for(let i=0;i<=N;i++){const [x,y]=fn(i/N);if(old&&Math.hypot(x-old[0],y-old[1])<step)continue;old=[x,y];add(x,y,a,r)}}
function mobius(cx,cy,rx,ry,width,tilt=0,density=1){
 const [x0,y0]=[X(cx),Y(cy)],R=rx*W,V=ry*artH,wd=width*W,co=Math.cos(tilt),si=Math.sin(tilt);
 function p(u,v){const t=T*u,d=wd*v*Math.cos(t/2),z=wd*v*Math.sin(t/2)*.57,x=(R+d)*Math.cos(t),y=(V+d*.42)*Math.sin(t)+z;return [x0+x*co-y*si,y0+x*si+y*co]}
 for(let k=0;k<8;k++){const v=-1+2*k/7;trace(t=>p(t,v),800,k===0||k===7?1.5:3.3,k===0||k===7?.89:.24,k===0||k===7?.65:.44)}
 for(let i=0;i<800*density;i++){const q=p(Math.random(),rand(-1,1));add(q[0],q[1],rand(.10,.39),rand(.36,.58))}
}
function spiral(cx,cy,r,turns=2.3,angle=0,ratio=.72,density=1){
 function p(t){const a=angle+T*turns*t,R=r*W*Math.exp(-2.7*t);return [X(cx)+R*Math.cos(a),Y(cy)+R*Math.sin(a)*ratio]}
 trace(p,1200,1.45,.88,.62);trace(t=>{const [x,y]=p(t);return [x+2.25*Math.sin(T*t),y+2.1*Math.cos(T*t)]},900,2.4,.39,.45);
 for(let i=0;i<360*density;i++){const t=Math.random(),q=p(t);add(q[0]+rand(-4,4),q[1]+rand(-4,4),rand(.1,.38),rand(.35,.52))}
}
function ribbon(a,b,c,d,thickness=.03,density=1){
 function p(t,v){let x=(1-t)**3*a[0]+3*(1-t)**2*t*b[0]+3*(1-t)*t*t*c[0]+t**3*d[0],y=(1-t)**3*a[1]+3*(1-t)**2*t*b[1]+3*(1-t)*t*t*c[1]+t**3*d[1];return [X(x),Y(y+thickness*v*Math.sin(Math.PI*t)*Math.cos(Math.PI*t*.83))]}
 for(let k=0;k<8;k++){const v=-1+2*k/7;trace(t=>p(t,v),800,k===0||k===7?1.6:3.3,k===0||k===7?.80:.22,k===0||k===7?.60:.43)}
 for(let i=0;i<900*density;i++){const q=p(Math.random(),rand(-1,1));add(q[0],q[1],rand(.10,.35),rand(.35,.56))}
}
function stars(){
 for(let i=0;i<44;i++){const x=X(rand(.04,.96)),y=Y(rand(.05,.95));if(i%8===0){add(x,y,.88,.93);for(let n=0;n<4;n++)add(x+3*Math.cos(n*T/4),y+3*Math.sin(n*T/4),.46,.42)}else add(x,y,rand(.14,.43),rand(.35,.63))}
}
function artwork(){
 if(narrow){
  mobius(.26,.55,.18,.17,.035,-.10,.65);
  ribbon([.39,.52],[.56,.75],[.56,.19],[.71,.44],.11,.65);
  spiral(.77,.37,.19,2.1,Math.PI*.82,.88,.7);
  trace(t=>[X(.08+.84*t),Y(.64+.14*Math.sin(T*t))],600,5,.36,.53);stars();return;
 }
 mobius(.23,.44,.155,.119,.039,-.12);
 ribbon([.35,.44],[.48,.67],[.62,.21],[.77,.35],.105);
 spiral(.80,.26,.164,2.35,Math.PI*.82,.71);
 trace(t=>[X(.07+.87*t),Y(.55+.16*Math.sin(T*t+.6))],600,5,.35,.55);
 stars();
}
function textPoints(){
 const mask=document.createElement('canvas');mask.width=Math.ceil(W);mask.height=Math.ceil(H);const c=mask.getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.textBaseline='top';
 for(const p of stage.querySelectorAll('p')){
  const b=p.getBoundingClientRect(),base=stage.getBoundingClientRect(),cs=getComputedStyle(p),fs=parseFloat(cs.fontSize),lh=parseFloat(cs.lineHeight)||fs*1.52,center=cs.textAlign==='center';
  c.font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;c.textAlign=center?'center':'left';
  const x=b.left-base.left+(center?b.width/2:0);let line='',y=b.top-base.top;
  for(const word of p.textContent.trim().split(/\s+/)){const next=line?line+' '+word:word;if(line&&c.measureText(next).width>b.width){c.fillText(line,x,y);y+=lh;line=word}else line=next}
  if(line)c.fillText(line,x,y)
 }
 const data=c.getImageData(0,0,mask.width,mask.height).data;
 for(let y=0;y<mask.height;y+=1.8)for(let x=0;x<mask.width;x+=1.8){const a=data[(Math.floor(y)*mask.width+Math.floor(x))*4+3]/255;if(a>.3)add(x,y,.56+.42*a,.58,'text')}
}
function wake(){if(stage?.isConnected&&!raf&&!document.hidden)raf=requestAnimationFrame(paint)}
function build(animate=true){
 if(!stage?.isConnected||!ctx)return;
 const box=stage.getBoundingClientRect();if(!box.width||!box.height)return;
 if(started&&!animate&&Math.abs(box.width-W)<.5&&Math.abs(box.height-H)<.5)return;
 cancelAnimationFrame(raf);raf=0;
 W=box.width;H=box.height;narrow=matchMedia('(max-width:640px)').matches;
 const d=Math.min(2,devicePixelRatio||1);canvas.width=Math.ceil(W*d);canvas.height=Math.ceil(H*d);ctx.setTransform(d,0,0,d,0,0);
 textBoxes=[...stage.querySelectorAll('p')].map(p=>{const b=p.getBoundingClientRect();return {x:b.left-box.left,y:b.top-box.top,w:b.width,h:b.height}});
 const ribbonBox=stage.querySelector('.cv-ribbon-space').getBoundingClientRect();
 artTop=narrow?ribbonBox.top-box.top:0;artH=narrow?Math.max(140,ribbonBox.height):H;
 points=[];artwork();
 let anim=animate&&!reduced.matches;
 if(anim){try{textPoints()}catch{anim=false}}
 ready=!anim;stage.classList.toggle('assembling',anim);s=performance.now()-(ready?3500:0);lastPaint=0;started=true;trackShip();wake();
}
function paint(now){
 raf=0;if(!stage?.isConnected||!started)return;
 const t=reduced.matches?4:(now-s)/1000;
 if(now-lastPaint<29&&!reduced.matches){wake();return}lastPaint=now;
 if(t>2.25&&!ready){ready=true;stage.classList.remove('assembling')}
 ctx.clearRect(0,0,W,H);ctx.fillStyle=getComputedStyle(root).getPropertyValue('--hi').trim()||'#e1beb3';let active=false;
 for(const p of points){
  const u=clamp((t-p.lag)/p.travel),e=1-(1-u)**3,x=p.sx+(p.x-p.sx)*e,y=p.sy+(p.y-p.sy)*e+Math.sin(Math.PI*u)*20*Math.sin(p.phase),fade=p.kind==='text'?1-clamp((t-2.25)/.72):1;if(fade<=0)continue;
  const glow=p.kind==='art'?.83+.17*Math.sin(p.phase):.89+.11*Math.sin(p.phase);
  const target=p.kind==='art'?Math.max(brightness(x,y,pointer),brightness(x,y,shipGlow)):0;
  p.light+=.20*(target-p.light);if(Math.abs(target-p.light)>.006)active=true;
  ctx.globalAlpha=clamp((p.a*u*fade*glow)+p.light*.43*u);ctx.beginPath();ctx.arc(x,y,p.r+p.light*.28,0,T);ctx.fill();
  if(p.light>.14){ctx.globalAlpha=p.light*.13;ctx.beginPath();ctx.arc(x,y,p.r+1.1*p.light,0,T);ctx.fill()}
 }
 ctx.globalAlpha=1;if(t<3.1||active)wake();
}
function startVisible(){
 if(!stage?.isConnected||started||document.hidden)return;
 visibilityObserver?.disconnect();visibilityObserver=null;
 // Wait for the newly inserted section to have its final layout.
 const target=stage;requestAnimationFrame(()=>{
  if(stage===target&&target.isConnected&&!started)build(true);
 });
}
function stop(){
 cancelAnimationFrame(raf);raf=0;clearTimeout(resizeTimer);
 visibilityObserver?.disconnect();resizeObserver?.disconnect();visibilityObserver=resizeObserver=null;
 if(stage){stage.removeEventListener('pointermove',hover);stage.removeEventListener('pointerleave',leave);stage.classList.remove('assembling')}
 stage=canvas=ctx=null;points=[];W=H=0;started=false;ready=false;pointer=shipGlow=null;pausedAt=0;
}
let shipPosition=null,shipGlow=null;
function trackShip(){
 if(!started||!stage||!shipPosition)return;
 const b=stage.getBoundingClientRect(),x=shipPosition.x-b.left,y=shipPosition.y-b.top;
 const inside=x>=0&&x<=b.width&&y>=0&&y<=b.height;
 if(!inside&&!shipGlow)return;
 if(inside&&shipGlow?.x===x&&shipGlow.y===y)return;
 shipGlow=inside?{x,y}:null;
 wake();
}
document.addEventListener('ship-position',e=>{shipPosition=e.detail;trackShip()});
window.addEventListener('scroll',trackShip,{passive:true});
function brightness(x,y,source){
 return source?Math.exp(-((x-source.x)**2+(y-source.y)**2)/1900):0;
}
function hover(e){if(!stage||!started)return;const b=stage.getBoundingClientRect();pointer={x:e.clientX-b.left,y:e.clientY-b.top};wake()}
function leave(){pointer=null;wake()}
function sync(){
 const node=document.querySelector('#page .cv-particle-story');
 if(node===stage)return;
 stop();if(!node)return;
 stage=node;canvas=node.querySelector('canvas');ctx=canvas?.getContext('2d');if(!ctx){stage=null;return}
 // Hide the finished copy before the first paint, even below the fold.
 stage.classList.toggle('assembling',!reduced.matches);
 stage.addEventListener('pointermove',hover,{passive:true});stage.addEventListener('pointerleave',leave);
 // A visible CV starts immediately. Off-screen artwork starts as the reader reaches it.
 const box=node.getBoundingClientRect();
 if(box.top<innerHeight+100&&box.bottom>0)startVisible();
 else if(window.IntersectionObserver){
  visibilityObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))startVisible()},{rootMargin:'0px 0px 100px 0px'});visibilityObserver.observe(node);
 }else startVisible();
 if(window.ResizeObserver){
  resizeObserver=new ResizeObserver(()=>{if(started){clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>build(false),80)}else if(stage?.getBoundingClientRect().top<innerHeight+100)startVisible()});resizeObserver.observe(node)
 }
}
document.addEventListener('archive:route',sync);
new MutationObserver(sync).observe($('page'),{childList:true});
new MutationObserver(()=>{if(started)wake()}).observe(root,{attributes:true,attributeFilter:['class']});
window.addEventListener('resize',()=>{if(started){clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>build(false),100)}else if(stage?.getBoundingClientRect().top<innerHeight+100)startVisible()});
document.addEventListener('visibilitychange',()=>{
 if(!stage)return;
 if(document.hidden){pausedAt=performance.now();cancelAnimationFrame(raf);raf=0}
 else if(started){if(pausedAt&&!ready)s+=performance.now()-pausedAt;pausedAt=0;lastPaint=0;wake()}
 else if(stage.getBoundingClientRect().top<innerHeight+100)startVisible();
});
reduced.addEventListener('change',()=>{if(started){if(reduced.matches){stage.classList.remove('assembling');ready=true}s=performance.now()-3500;wake()}});
sync();
})();
