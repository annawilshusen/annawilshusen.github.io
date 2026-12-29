// The selected 5:4 figure rolls slowly about a fixed horizontal cylinder axis.
// Its particles brighten under the cursor or the spacecraft, without disappearing.
(()=>{
 const sky=$('sky'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!sky||!ctx)return;
 canvas.className='music-points';canvas.setAttribute('aria-hidden','true');
 const T=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),rand=(a,b)=>a+Math.random()*(b-a);
 let active=false,frame=0,dots=[],start=0,W=0,H=0,pointer=null,ship=null,stars=[],labelNode=null,labelCanvas=null,labelCtx=null,labelCopy=null,letters=[],labelStart=0,labelWidth=0,labelHeight=0,labelOpen=false;
 const art=()=>document.querySelector('#page .piano-art');
 const color=()=>getComputedStyle(root).getPropertyValue('--hi').trim()||'#e1beb3';
 function size(){W=innerWidth;H=innerHeight;const d=Math.min(2,devicePixelRatio||1);canvas.width=Math.ceil(W*d);canvas.height=Math.ceil(H*d);ctx.setTransform(d,0,0,d,0,0)}
 function begin(){
  active=true;sky.append(canvas);size();start=performance.now();
  dots=MusicFigures.build(MusicFigures.selected).map((p,i)=>({...p,z:p.z||0,sx:i%2?-20:W+20,sy:rand(H*.1,H*.85),lag:rand(0,.52),phase:rand(0,T),brightness:rand(.46,.93),r:rand(.48,.83),light:0}));
  stars=[[-63,-24],[60,26],[14,-34],[-32,34],[66,-10]].map(([x,y])=>({x,y,phase:rand(0,T)}));wake();
 }
 function stop(){active=false;cancelAnimationFrame(frame);frame=0;canvas.remove();dots=[];pointer=null;ship=null;labelNode=null;labelCanvas=null;labelCtx=null;labelCopy=null;letters=[];labelOpen=false}
 function sync(){
  const wanted=/^#piano(?:\?|$)/.test(location.hash)&&!!art();
  if(wanted&&!active)begin();else if(!wanted&&active){stop();return}
  if(!wanted)return;
  const node=$('piano-explanation');
  if(node!==labelNode){
   const wasOpen=labelOpen;
   labelNode=node;labelCanvas=node?.querySelector('canvas');labelCtx=labelCanvas?.getContext('2d');labelCopy=node?.querySelector('.piano-label-copy');
   labelOpen=!!node&&!node.hidden;
   if(labelOpen)openLabel(!wasOpen);else letters=[];
  }
  wake();
 }
 function wake(){if(active&&!frame&&!document.hidden)frame=requestAnimationFrame(paint)}
 const glow=(x,y,p,r)=>p?Math.exp(-((x-p.x)**2+(y-p.y)**2)/(r*r)):0;
 function openLabel(animate=true){
  if(!labelNode||!labelCtx||!labelCopy)return;
  const b=labelNode.getBoundingClientRect(),width=Math.round(b.width||162),height=Math.round(b.height||92),d=Math.min(2,devicePixelRatio||1);
  labelWidth=width;labelHeight=height;labelCanvas.width=Math.ceil(width*d);labelCanvas.height=Math.ceil(height*d);labelCtx.setTransform(d,0,0,d,0,0);
  letters=[];labelStart=performance.now()-(animate&&!reduced.matches?0:3000);
  labelCopy.classList.toggle('ready',!animate||reduced.matches);
  if(!animate||reduced.matches){wake();return}
  try{
   const mask=document.createElement('canvas');mask.width=width;mask.height=height;
   const c=mask.getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.textAlign='left';c.textBaseline='top';
   c.font='11px "Courier New", monospace';c.fillText('5 : 4 · MAJOR THIRD',4,10);
   c.font=(width<140?'12':'13')+'px Georgia, serif';let line='',y=34;
   for(const word of MusicFigures.descriptions[MusicFigures.selected][2].split(' ')){
    const next=line?line+' '+word:word;if(line&&c.measureText(next).width>width-8){c.fillText(line,4,y);y+=17;line=word}else line=next;
   }if(line)c.fillText(line,4,y);
   const data=c.getImageData(0,0,width,height).data;
   const left=art().getBoundingClientRect().left>b.left;
   for(let y=0;y<height;y+=1.3)for(let x=0;x<width;x+=1.3){
    const a=data[(Math.floor(y)*width+Math.floor(x))*4+3]/255;
    if(a>.30)letters.push({x,y,a,r:rand(.46,.69),sx:left?width+rand(5,38):-rand(5,38),sy:rand(0,height),lag:rand(0,.28),phase:rand(0,T)});
   }
  }catch{labelCopy.classList.add('ready')}
  wake();
 }
 function infoChanged(e){
  labelOpen=!!e.detail.open;
  if(labelOpen)openLabel(true);else{labelCopy?.classList.remove('ready');labelCtx?.clearRect(0,0,labelWidth,labelHeight);letters=[]}
  wake();
 }
 function paint(now){
  frame=0;if(!active)return;const box=art()?.getBoundingClientRect();if(!box)return;
  const scale=Math.min(1,box.width/174,box.height/100),clock=reduced.matches?0:(now-start)/1000,t=reduced.matches?4:(now-start)/1000,cx=box.left+box.width/2,cy=box.top+box.height/2;
  ctx.clearRect(0,0,W,H);const col=color();ctx.fillStyle=col;
  const roll=clock*.15,camera=.16,perspective=150;
  const cR=Math.cos(roll),sR=Math.sin(roll),cC=Math.cos(camera),sC=Math.sin(camera);
  const projected=dots.map(p=>{
   const y=p.y*cR-p.z*sR,z=p.y*sR+p.z*cR,x3=p.x*cC+z*sC,z3=-p.x*sC+z*cC;
   return {p,x3,y3:y,z3,f:perspective/(perspective+z3)};
  }).sort((a,b)=>b.z3-a.z3);
  for(const s of stars){
   let x=cx+s.x*scale,y=cy+s.y*scale,p=.39+.39*Math.sin(clock*1.1+s.phase);
   for(let i=0;i<5;i++){let rr=i===4?0:3*scale;ctx.globalAlpha=clamp(p*(i===4?1:.6));ctx.beginPath();ctx.arc(x+rr*Math.cos(i*T/4),y+rr*Math.sin(i*T/4),i===4?.94:.43,0,T);ctx.fill()}
  }
  let moving=false;
  for(const {p,x3,y3,z3,f} of projected){
   const u=clamp((t-p.lag)/1.4),e=1-(1-u)**3,depth=clamp((38-z3)/76);
   const tx=cx+x3*f*scale,ty=cy+y3*f*scale+1.6*Math.sin(clock*.67),x=p.sx+(tx-p.sx)*e,y=p.sy+(ty-p.sy)*e;
   const l=Math.max(glow(x,y,pointer,21),glow(x,y,ship,22));p.light+=(l-p.light)*.14;if(Math.abs(l-p.light)>.006)moving=true;
   const twinkle=.74+.26*Math.sin(clock*1.05+p.phase),flash=Math.pow(Math.max(0,Math.sin(clock*.64+p.phase)),15)*.15;
   ctx.globalAlpha=clamp(p.brightness*twinkle*u*(.44+.66*depth)+flash*depth+.34*p.light);ctx.beginPath();ctx.arc(x,y,p.r*(.82+.18*scale)*f*(.77+.28*depth)+.4*p.light,0,T);ctx.fill();
   if(p.light>.13||flash>.125){ctx.globalAlpha=.11+Math.min(.2,p.light*.15);ctx.beginPath();ctx.arc(x,y,p.r+1.0,0,T);ctx.fill()}
  }
  ctx.globalAlpha=1;
  if(labelOpen&&labelCtx&&labelCopy){
   const age=reduced.matches?3:(now-labelStart)/1000;
   labelCtx.clearRect(0,0,labelWidth,labelHeight);labelCtx.fillStyle=col;
   const fade=1-clamp((age-1.10)/.60);if(age>1.10)labelCopy.classList.add('ready');
   for(const p of letters){
    const u=clamp((age-p.lag)/.85),e=1-(1-u)**3,x=p.sx+(p.x-p.sx)*e,y=p.sy+(p.y-p.sy)*e;
    if(fade<=0)break;
    labelCtx.globalAlpha=clamp(p.a*(.78+.22*Math.sin(clock*.85+p.phase))*u*fade);labelCtx.beginPath();labelCtx.arc(x,y,p.r,0,T);labelCtx.fill();
   }
   labelCtx.globalAlpha=1;if(age<1.8)moving=true;else letters=[];
  }
  if(!reduced.matches||moving)wake();
 }
 document.addEventListener('pointermove',e=>{pointer={x:e.clientX,y:e.clientY};wake()},{passive:true});
 document.addEventListener('pointerleave',()=>{pointer=null;wake()});
 document.addEventListener('ship-position',e=>{ship={x:e.detail.x,y:e.detail.y};wake()});
 document.addEventListener('archive:piano-info',infoChanged);
 document.addEventListener('archive:route',sync);
 window.addEventListener('resize',()=>{if(active){size();if(labelOpen)openLabel(false);wake()}});
 window.addEventListener('scroll',wake,{passive:true});window.addEventListener('hashchange',sync);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else wake()});
 new MutationObserver(sync).observe($('page'),{childList:true});
 new MutationObserver(wake).observe(root,{attributes:true,attributeFilter:['class']});
 reduced.addEventListener('change',()=>{if(labelOpen&&reduced.matches)openLabel(false);wake()});sync();
})();
