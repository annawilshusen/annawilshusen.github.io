(()=>{
 const receiver=document.getElementById('receiver')
 if(!receiver)return
 const path=location.pathname.split('/').filter(Boolean).pop()?.slice(0,54)
 if(!path)return
 const output=document.createElement('p');output.style.cssText='font:14px monospace;color:var(--hi);overflow-wrap:anywhere'
 receiver.append(output)
 let step=0
 const tick=()=>{if(receiver.hidden||document.hidden)return
 const n=step++%(path.length+14)
 output.textContent=path.slice(0,n)+path.slice(n).replace(/./g,()=>String.fromCharCode(65+Math.random()*26))}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)output.textContent=path
 else setInterval(tick,160)
})()
