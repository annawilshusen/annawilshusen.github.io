// The CV's text and mathematical ribbon are assembled from small particles.
(()=>{
 const T=2*Math.PI,rand=(a,b)=>a+Math.random()*(b-a),clamp=x=>Math.max(0,Math.min(1,x));
 let current=null,frame=0,resizeObserver=null,points=[],W=0,H=0,start=0,ctx=null,canvas=null,ready=false;
 function add(x,y,a=.8,r=.65,kind='art'){
  if(x<0||x>W||y<0||y>H)return;
  points.push({x,y,a,r,kind,sx:Math.random()<.5?-14:W+14,sy:rand(0,H),lag:rand(0,.64),phase:rand(0,T),travel:rand(.9,1.56)});
 }
 function trace(fn,N=500,step=1.5,a=.6,r=.65){
  let old;for(let i=0;i<=N;i++){const [x,y]=fn(i/N);if(old&&Math.hypot(x-old[0],y-old[1])<step)continue;old=[x,y];add(x,y,a,r)}
 }
 function artwork(){
  const actual=current.querySelector('.cv-ribbon-space').getBoundingClientRect(),base=current.getBoundingClientRect();
  const narrow=W<570,top=narrow?actual.top-base.top:0,depth=narrow?actual.height:H;
  const X=x=>x*W,Y=y=>top+y*depth;
  // A projected Möbius band: the cross-section rotates by half a turn around its centreline.
  function mobius(u,v){const t=T*u,R=.143,d=.034*v*Math.cos(t/2),z=.031*v*Math.sin(t/2);return [X(.213+(R+d)*Math.cos(t)),Y((narrow?.51:.43)+.115*Math.sin(t)+z+.025*v*Math.cos(t/2))]}
  for(let k=0;k<8;k++){const v=-1+2*k/7;trace(t=>mobius(t,v),800,k===0||k===7?1.5:2.7,k===0||k===7?.85:.22,k===0||k===7?.62:.44)}
  for(let i=0;i<850;i++){const p=mobius(Math.random(),rand(-1,1));add(p[0],p[1],rand(.10,.36),rand(.37,.58))}
  // An open ribbon flows from the loop into a logarithmic spiral.
  const cubic=(t,a,b,c,d)=>(1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d;
  function ribbon(t,v){const x=cubic(t,.335,.47,.58,.735),y=cubic(t,narrow?.54:.45,narrow?.84:.68,narrow?.15:.19,narrow?.43:.37);const width=.043*Math.sin(Math.PI*t)*v;return [X(x),Y(y+width)]}
  for(let k=0;k<7;k++){const v=-1+k/3;trace(t=>ribbon(t,v),650,k===0||k===6?1.7:3,k===0||k===6?.78:.24,k===0||k===6?.61:.44)}
  for(let i=0;i<940;i++){const p=ribbon(Math.random(),rand(-1,1));add(p[0],p[1],rand(.1,.34),rand(.34,.55))}
  function spiral(t){const a=Math.PI*.81+T*2.35*t,r=.175*Math.exp(-2.8*t);return [X(.80+r*Math.cos(a)),Y((narrow?.41:.28)+r*Math.sin(a)*W/depth*.71)]}
  trace(spiral,1300,1.45,.83,.62);trace(t=>{const [x,y]=spiral(t);return [x+2.2*Math.sin(T*t),y+2.4*Math.cos(T*t)]},1000,2.2,.36,.46);
  for(let i=0;i<340;i++){let p=spiral(Math.random());add(p[0]+rand(-4,4),p[1]+rand(-4,4),rand(.1,.34),rand(.35,.52))}
  // Distant curved track and a few independent star-like dots.
  trace(t=>[X(.08+.85*t),Y((narrow?.69:.58)+.11*Math.sin(T*t+.6))],600,5,.35,.55);
  for(let i=0;i<34;i++){const x=rand(.04,.96),y=rand(.08,.84),p=[X(x),Y(y)];if(i%7===0){add(p[0],p[1],.85,.95);for(let j=0;j<4;j++)add(p[0]+3*Math.cos(j*T/4),p[1]+3*Math.sin(j*T/4),.46,.43)}else add(p[0],p[1],rand(.13,.41),rand(.35,.63))}
 }
 function textPoints(){
  const mask=document.createElement('canvas');mask.width=Math.ceil(W);mask.height=Math.ceil(H);
  const c=mask.getContext('2d',{willReadFrequently:true});if(!c)return;
  const base=current.getBoundingClientRect();c.fillStyle='#fff';c.textBaseline='top';
  for(const p of current.querySelectorAll('p')){
   const b=p.getBoundingClientRect(),s=getComputedStyle(p),fs=parseFloat(s.fontSize),lh=parseFloat(s.lineHeight)||fs*1.52;
   c.font=s.fontStyle+' '+s.fontWeight+' '+s.fontSize+' '+s.fontFamily;
   const content=p.textContent.trim().split(/\s+/);let line='',y=b.top-base.top;
   for(const word of content){const next=line?line+' '+word:word;if(line&&c.measureText(next).width>b.width){c.fillText(line,b.left-base.left,y);y+=lh;line=word}else line=next}
   if(line)c.fillText(line,b.left-base.left,y);
  }
  const pixels=c.getImageData(0,0,mask.width,mask.height).data;
  for(let y=0;y<mask.height;y+=2)for(let x=0;x<mask.width;x+=2){const a=pixels[(y*mask.width+x)*4+3]/255;if(a>.30)add(x,y,.58+.35*a,.55,'text')}
 }
 function build(animate=true){
  if(!current?.isConnected)return;
  cancelAnimationFrame(frame);frame=0;
  const b=current.getBoundingClientRect(),w=b.width,h=b.height;
  if(!w||!h)return;if(Math.abs(w-W)<.5&&Math.abs(h-H)<.5&&!animate)return;
  W=w;H=h;const d=Math.min(2,devicePixelRatio||1);canvas.width=Math.ceil(W*d);canvas.height=Math.ceil(H*d);ctx.setTransform(d,0,0,d,0,0);
  points=[];artwork();if(animate&&!reduced.matches){try{textPoints()}catch{}}
  ready=!animate||reduced.matches;current.classList.toggle('assembling',!ready);start=performance.now()-(ready?3000:0);wake();
 }
 function wake(){if(current&&!frame&&!document.hidden)frame=requestAnimationFrame(paint)}
 function paint(now){
  frame=0;if(!current?.isConnected)return;
  const t=reduced.matches?4:(now-start)/1000;
  if(t>2.32&&!ready){ready=true;current.classList.remove('assembling')}
  ctx.clearRect(0,0,W,H);ctx.fillStyle=getComputedStyle(root).getPropertyValue('--hi').trim()||'#e1beb3';
  for(const p of points){
   const u=clamp((t-p.lag)/p.travel),e=1-(1-u)**3;
   const x=p.sx+(p.x-p.sx)*e,y=p.sy+(p.y-p.sy)*e+Math.sin(Math.PI*u)*22*Math.sin(p.phase);
   const fade=p.kind==='text'?1-clamp((t-2.32)/.72):1;
   if(fade<=0)continue;
   ctx.globalAlpha=clamp(p.a*u*fade*(.8+.2*Math.sin(p.phase)));ctx.beginPath();ctx.arc(x,y,p.r,0,T);ctx.fill();
  }
  ctx.globalAlpha=1;if(t<3.1)wake();
 }
 function stop(){cancelAnimationFrame(frame);frame=0;resizeObserver?.disconnect();resizeObserver=null;current=null;points=[];W=H=0}
 function sync(){
  const node=document.querySelector('.cv-particle-story');if(node===current)return;stop();if(!node)return;
  current=node;canvas=node.querySelector('canvas');ctx=canvas?.getContext('2d');if(!ctx){current=null;return}
  build(true);
  if(window.ResizeObserver){resizeObserver=new ResizeObserver(()=>build(false));resizeObserver.observe(node)}
 }
 new MutationObserver(sync).observe($('page'),{childList:true});
 new MutationObserver(()=>{if(current)wake()}).observe(root,{attributes:true,attributeFilter:['class']});
 window.addEventListener('resize',()=>{if(current)build(false)});
 document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',()=>{if(current){if(reduced.matches){current.classList.remove('assembling');ready=true}wake()}});
 sync();
})();
