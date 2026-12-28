// Each entry.txt supplies a title, a short introduction, then the full text.
async function readFolders(paths, getText) {
 const urls=paths.filter(Boolean);
 const entries=urls.filter(p=>p.endsWith('/entry.txt')&&!/^\/entries\/(library|cv)\//.test(p)).sort().reverse();
 const urlFor=p=>p.slice(1).split('/').map(encodeURIComponent).join('/');
 return Promise.all(entries.map(async path=>{
  const [,root,slug,...parts]=path.split('/');
  const section=sections.find(s=>s[0]===slug);
  const id=parts.at(-2);
  if(root!=='entries'||!section||!id||!/^[a-z0-9_-]+$/i.test(id)) throw Error('Invalid entry path: '+path);
  const category=parts.length===3?parts[0]:'';
  if(category&&!/^[a-z0-9_-]+$/i.test(category))throw Error('Invalid category: '+path);
  const lines=(await getText(urlFor(path))).trim().split(/\r?\n/);
  const uploaded=/^\d{4}-\d{2}-\d{2}$/.test(lines[0])?lines.shift():read('posted:'+path);
  const [title,short='',...body]=lines;
  const folder=path.slice(0,-9);
  const links=urls.filter(p=>p.startsWith(folder)&&!p.slice(folder.length).includes('/')&&/\.(pdf|html|zip|ipynb|csv|mp3|mp4)$/i.test(p))
   .map(p=>({url:urlFor(p),label:p.endsWith('/index.html')?'Open simulation':p.slice(folder.length)}));
  return {id,uploaded,path,webText:body.join('\n').trim(),section:section[1],category,title,short,description:body.join('\n').trim(),links};
 }));
}
async function loadFolders(){
 if(!/^https?:$/.test(location.protocol))return;
 try{
  const catalog=await fetch('catalog.json',{cache:'no-cache'});
  if(!catalog.ok)throw Error('Missing catalog');
  const paths=await catalog.json();

  const extra=await readFolders(paths,async url=>{
   const response=await fetch(url,{cache:'no-cache'});
   if(!response.ok)throw Error(url);
   return response.text();
  });
  const fresh=extra.filter(o=>!archive.some(old=>old.id===o.id&&old.section===o.section));
  if(fresh.length){
   archive.unshift(...fresh);
   lookupDates(fresh.filter(o=>!o.uploaded));
   if(sections.some(s=>location.hash.split(/[/?]/)[0]==='#'+s[0]))route();
  }
 }catch(error){console.warn('Could not read the extra entries',error)}
}
loadFolders();

// Resolve the first commit of an entry only once per browser. Never use today's date as a guess.
async function lookupDates(items){
 for(const item of items){
  try{
   const url=new URL('https://api.github.com/repos/annawilshusen/annawilshusen.github.io/commits');
   url.searchParams.set('path',item.path.slice(1));
   url.searchParams.set('per_page','1');
   let response=await fetch(url);
   if(response.status===403||response.status===429)return;
   if(!response.ok)continue;
   const last=(response.headers.get('link')||'').match(/<([^>]+)>; rel="last"/);
   if(last)response=await fetch(last[1]);
   if(!response.ok)continue;
   const timestamp=(await response.json())[0]?.commit?.committer?.date;
   if(!timestamp)continue;
   const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',day:'2-digit',month:'2-digit',year:'numeric'}).formatToParts(new Date(timestamp));
   item.uploaded=['year','month','day'].map(k=>parts.find(p=>p.type===k).value).join('-');
   save('posted:'+item.path,item.uploaded);
   for(const node of document.querySelectorAll('[data-date]')){
    if(node.dataset.date===item.section+'/'+item.id)node.innerHTML=dateLabel(item);
   }
  }catch{ /* The entry remains readable even when GitHub is unavailable. */ }
 }
}
