(()=>{
const aliases={'O-FC1DBF':'O-002','P-44F87E':'P-014'}
function go(el){el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});el.tabIndex=-1;el.focus({preventScroll:true})}
function jump(label,el){const b=document.createElement('button');b.textContent=label;b.onclick=()=>go(el);return b}
function sim(key){
 const box=document.createElement('figure'),frame=document.createElement('iframe'),full=document.createElement('button')
 box.className='awg-sim';if(key==='frog'){box.classList.add('pond-box');frame.title='Frog homothety'}frame.sandbox='allow-scripts';frame.title=key==='frog'?'Frog homothety':'Interactive figure';frame.allowFullscreen=key!=='frog'
 full.textContent='Full screen ↗';full.onclick=()=>box.requestFullscreen?.();box.append(frame);if(key!=='frog')box.append(full)
 const theme=()=>frame.contentWindow?.postMessage(document.documentElement.classList.contains('light')?'light':'dark','*')
 frame.onload=theme
 if(/^[a-f0-9]{32}$|^frog$/.test(key))fetch('interactive/'+key+'.json?v=35').then(r=>r.json()).then(data=>{frame.srcdoc=data.html;frame.style.height=(data.height||480)+'px'}).catch(()=>box.textContent='Unable to load figure')
 return box
}
new MutationObserver(()=>document.querySelectorAll('.awg-sim iframe').forEach(f=>f.contentWindow.postMessage(document.documentElement.classList.contains('light')?'light':'dark','*'))).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
window.addEventListener('message',e=>{
 if(!Number.isFinite(e.data?.pondHeight))return
 for(const f of document.querySelectorAll('.pond-box iframe'))if(f.contentWindow===e.source)f.style.height=Math.max(280,Math.min(1800,e.data.pondHeight+2))+'px'
})
let io
function init(){
 io?.disconnect()
 const [group,id]=location.hash.slice(1).split('?')[0].split('/')
 if(aliases[id]){location.replace('#'+group+'/'+aliases[id]);return}
 const item=archive.find(x=>x.id===id),body=document.querySelector('.awg-body')
 if(!item)return
 if(item.interactive){
 const article=document.querySelector('article')
 if(item.interactive==='frog'&&article){article.classList.add('pond-page');if(item.title==='Frog homothety'){article.querySelector('h1')?.remove();article.querySelector('.abstract')?.remove()}}
 article?.append(sim(item.interactive))
}
 if(!body)return
 const headings=[...body.querySelectorAll('h1,h2,h3,h4')]
 if(headings.length&&item.toc!==false){
 const toc=document.createElement('details');toc.className='awg-toc';toc.innerHTML='<summary>Table of contents</summary>';toc.open=innerWidth>=1170
 const buttons=headings.map(h=>{const b=jump(h.textContent,h);b.style.paddingLeft=Math.max(0,+h.tagName[1]-2)*12+'px';toc.append(b);return b})
 body.before(toc);io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)buttons.forEach((b,i)=>b.classList.toggle('here',headings[i]===e.target))}),{rootMargin:'-10% 0px -65%'});headings.forEach(h=>io.observe(h))
 }
 const refs=[],notes=new Map(),walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT)
 let nodes=[];while(walker.nextNode())nodes.push(walker.currentNode)
 for(const node of nodes){
 if(node.parentElement.closest('code,pre,.katex'))continue
 const parts=node.data.split(/(\[\d+\]|\[\[sim:(?:frog|[a-f0-9]{32})\]\])/g)
 if(parts.length<2)continue
 const frag=document.createDocumentFragment()
 parts.forEach((p,i)=>{
 if(!(i%2)){frag.append(p);return}
 if(p.startsWith('[[sim:')){frag.append(sim(p.slice(6,-2)));return}
 const row=node.parentElement.closest('p'),num=p.slice(1,-1)
 if(row&&row.textContent.trimStart().startsWith(p)&&!notes.has(num)&&refs.some(r=>r.num===num)){
 notes.set(num,row);const span=document.createElement('span');span.className='note-number';span.textContent=num+'.';frag.append(span);row.classList.add('awg-footnote')
 }else{const sup=document.createElement('sup');sup.textContent=p;refs.push({num,sup});frag.append(sup)}
 })
 node.replaceWith(frag)
 }
 for(const {num,sup} of refs)if(notes.has(num)){let note=notes.get(num);const b=jump(num,note);b.setAttribute('aria-label','Footnote '+num);sup.replaceChildren(b);const back=jump('↩',sup);back.setAttribute('aria-label','Back to text');note.append(' ',back)}
}
document.addEventListener('archive:route',init);init()
})()
