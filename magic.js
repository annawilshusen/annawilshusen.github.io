(()=>{
const by=id=>document.getElementById(id)
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function element(tag,cls,text,parent=document.body){
 const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el
}
window.addEventListener('message',e=>{
 if(!Number.isFinite(e.data?.archiveHeight))return
 for(const f of document.querySelectorAll('.awg-sim iframe[title="2027 · Be a photon"]'))if(f.contentWindow===e.source)f.style.height=Math.min(12000,Math.max(300,e.data.archiveHeight))+'px'
})
function stars(el,away=false){
 if(reduced()||!el.animate)return
 const b=el.getBoundingClientRect()
 for(let n=0;n<94;n++){
  const p=element('i','m-star',''),x=n%2?Math.random()*b.width:n%4?1:b.width-2,y=n%2?n%4===1?1:b.height-2:Math.random()*b.height
  const dx=n%2?innerWidth-b.left-x:-b.left-x,dy=Math.random()*150-75
  Object.assign(p.style,{left:b.left+x+'px',top:b.top+y+'px',width:'2px',height:'2px'})
  p.animate([{opacity:0,transform:'translate('+dx+'px,'+dy+'px)'},{opacity:1,offset:.75},{opacity:0,transform:'none'}],{duration:900+Math.random()*450,direction:away?'reverse':'normal',easing:'ease-out'}).onfinish=()=>p.remove()
 }
}
function transmission(n){
 if(!n?.enabled||n.until&&Date.now()>Date.parse(n.until+'T23:59:59')||location.hash.includes('passage='))return
 const id='awg:transmission:'+JSON.stringify(n)
 try{const store=n.frequency==='once'?localStorage:sessionStorage;if(store.getItem(id))return;store.setItem(id,'1')}catch{}
 const el=element('aside','transmission','');el.setAttribute('aria-label','Incoming transmission')
 element('small','','✧  INCOMING TRANSMISSION',el)
 const close=element('button','','×',el);close.setAttribute('aria-label','Dismiss transmission')
 element('h3','',n.title,el);if(n.text)element('p','',n.text,el)
 for(const l of n.links||[])if(/^https?:\/\//i.test(l.url)){
  const a=element('a','',l.label+' ↗',el);a.href=l.url;a.target='_blank';a.rel='noopener'
 }
 stars(el);if(!reduced())el.animate?.([{opacity:0,transform:'translateY(8px)'},{opacity:1}],{duration:700,delay:480,fill:'backwards'})
 let timer
 function hide(){clearTimeout(timer);if(!el.isConnected)return;stars(el,true);if(reduced()||!el.animate)el.remove();else el.animate([{opacity:1},{opacity:0}],{duration:430,fill:'forwards'}).onfinish=()=>el.remove()}
 function schedule(){clearTimeout(timer);timer=setTimeout(()=>{if(!el.matches(':hover,:focus-within'))hide()},14000)}
 close.onclick=hide;el.onmouseenter=el.onfocusin=()=>clearTimeout(timer);el.onmouseleave=el.onfocusout=schedule;schedule()
}
function secrets(){
 const ship=by('ship'),lore=by('lore'),panel=by('panel'),heading=by('heading')
 if(!ship||!lore||!panel||!heading)return
 let buffer='',idle,bubble,clicks=0,fruit,expiry
 function speak(text,seconds=8){
  bubble?.remove();const b=bubble=element('div','m-speech',text)
  function follow(){
   if(!b.isConnected)return
   const r=ship.getBoundingClientRect()
   b.style.left=Math.max(8,Math.min(innerWidth-b.offsetWidth-8,r.left+20))+'px'
   b.style.top=(r.top<60?r.bottom+4:r.top-b.offsetHeight-3)+'px'
   requestAnimationFrame(follow)
  }
  follow();setTimeout(()=>b.remove(),seconds*1000)
 }
 function reset(){clearTimeout(idle);idle=setTimeout(()=>{if(!document.hidden&&!document.querySelector('dialog[open]'))speak('is anyone reading this?',12)},75000)}
 for(const k of ['pointermove','pointerdown','keydown','scroll','visibilitychange'])document.addEventListener(k,reset,{passive:true})
 reset()
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('input,textarea,select,[contenteditable]')||!by('page').querySelector('.home'))return
  if(e.key.length!==1)return
  buffer=(buffer+e.key.toLowerCase()).slice(-11)
  if(buffer!=='shakespeare')return
  const tape=by('output').parentElement,quote=element('span','m-hamlet','',tape),line='To be, or not to b—'
  let n=0;const t=setInterval(()=>{quote.textContent=line.slice(0,++n);if(n>=line.length){clearInterval(t);setTimeout(()=>quote.remove(),1900)}},85)
 })
 const original=lore.onclick
 let pending
 lore.onclick=()=>{
  clearTimeout(pending);if(++clicks<7){pending=setTimeout(()=>{clicks=0;if(!panel.open)original()},550);return}
  clicks=0
  const log=element('dialog','secret-log','');element('small','','LOG 000001',log)
  element('p','','I have been given a typewriter.\nI have not been told why.',log)
  element('button','','×',log).onclick=()=>log.close();log.onclose=()=>log.remove();log.showModal();stars(log)
 }
 heading.textContent='Subject ';const name=element('button','m-name','M',heading);name.title='Feed M'
 name.onclick=()=>{
  panel.close();fruit?.remove();clearTimeout(expiry)
  const f=fruit=element('div','m-fruit','🍌');const start=performance.now()
  function drift(now){
   if(!f.isConnected)return
   const t=reduced()?0:(now-start)/2800
   f.style.left=innerWidth*(.46+.28*Math.sin(t))+'px';f.style.top=innerHeight*(.48+.18*Math.sin(t))+'px'
   const a=ship.getBoundingClientRect(),b=f.getBoundingClientRect()
   if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top){f.remove();speak('thank you.');return}
   requestAnimationFrame(drift)
  }
  requestAnimationFrame(drift);expiry=setTimeout(()=>f.remove(),60000)
 }
 function cv(){
  const target=document.querySelector('.cv-finite')
  if(!target||target.dataset.secret)return
  target.dataset.secret='1'
  const trigger=()=>speak('M is still trying to calculate the probability of you.',10)
  target.tabIndex=0;target.onclick=trigger;target.onkeydown=e=>{if(e.key==='Enter')trigger()}
  target.onmouseenter=()=>{target.wait=setTimeout(trigger,1300)};target.onmouseleave=()=>clearTimeout(target.wait)
 }
 document.addEventListener('archive:route',cv);cv()
}
secrets()
if(window.archiveSettings)setTimeout(()=>transmission(window.archiveSettings.notice),1100)
})()
