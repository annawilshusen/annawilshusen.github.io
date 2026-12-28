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
  const [title,short='',...body]=(await getText(urlFor(path))).trim().split(/\r?\n/);
  const folder=path.slice(0,-9);
  const links=urls.filter(p=>p.startsWith(folder)&&!p.slice(folder.length).includes('/')&&/\.(pdf|html|zip|ipynb|csv|mp3|mp4)$/i.test(p))
   .map(p=>({url:urlFor(p),label:p.endsWith('/index.html')?'Open simulation':p.slice(folder.length)}));
  return {id,webText:body.join('\n').trim(),section:section[1],category,title,short,description:body.join('\n').trim(),links};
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
   if(sections.some(s=>location.hash.split(/[/?]/)[0]==='#'+s[0]))route();
  }
 }catch(error){console.warn('Could not read the extra entries',error)}
}
loadFolders();
