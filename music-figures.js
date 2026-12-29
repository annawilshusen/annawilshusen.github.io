// Abstract visualisations of mathematical relationships in music; no musical excerpt is used.
window.MusicFigures=(()=>{
 const T=2*Math.PI;
 const descriptions=[
  ['Musical notation','Notes and clefs','The treble and bass clefs place notes on different registers; beamed notes show rhythmic grouping.'],
  ['Major third','5 : 4','A 5:4 Lissajous curve lifted onto a cylinder.'],
  ['Circle of fifths','12 pitch classes','Starting at any note and moving by seven semitones successively visits all twelve pitch classes before returning to the start. The connecting star traces that modular cycle.'],
  ['Harmonic series','1 : 2 : 3 : 4','A vibrating string supports standing waves. Its first four modes have one, two, three and four half-wavelengths along the string, with corresponding integer frequency ratios.'],
  ['Chladni figure','Nodal lines','On a vibrating plate, particles accumulate along the lines where the displacement is zero. This idealised square-plate pattern traces the nodes of a combination of modes.'],
  ['Equal-tempered spiral','2^(n/12)','In twelve-tone equal temperament, each semitone multiplies the frequency by the same factor, 2^(1/12). The spiral doubles its radius after each octave.']
 ];
 const paths={
  clef:'M -2 17 C -28 15 -31 -7 -12 -19 C 3 -30 16 -42 7 -57 C -10 -46 -10 -23 -5 -5 L 7 30 C 12 47 -10 54 -16 39 C -20 30 -9 25 -5 33 C -2 41 -13 44 -16 38 M -2 15 C 20 24 30 1 17 -10 C 6 -21 -13 -10 -5 3 C -2 8 3 8 5 5',
  pair:'M -17 22 C -18 13 -30 14 -35 21 C -41 31 -27 36 -20 29 C -18 27 -17 25 -17 22 L -17 -25 L 24 -35 L 24 13 C 23 5 11 5 5 13 C -1 24 13 29 21 21 C 23 19 24 16 24 13 M -17 -16 L 24 -26',
  bass:'M -19 -10 C -29 -9 -30 -23 -20 -27 C -8 -34 9 -26 15 -13 C 23 7 8 25 -24 38 M -17 -28 C 1 -31 17 -17 13 1 C 9 18 -6 29 -24 38'
 };
 function build(kind){
  const pts=[],add=(x,y,w=1,r=.75)=>pts.push({x,y,w,r});
  function trace(fn,N=500,step=1.6,w=1){let old;for(let i=0;i<=N;i++){const [x,y]=fn(i/N);if(old&&Math.hypot(x-old[0],y-old[1])<step)continue;old=[x,y];add(x,y,w)}}
  function glyph(name,x,y,s){
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',paths[name]);
   const len=path.getTotalLength();for(let i=0;i<len;i+=2/s){const p=path.getPointAtLength(i);add(x+p.x*s,y+p.y*s)}
   if(name==='bass')for(const [a,b,r] of [[-21,-16,7],[28,-24,3.8],[28,-8,3.8]]){add(x+a*s,y+b*s,1,1);for(let n=0;n<8;n++)add(x+(a+r*Math.cos(n*T/8))*s,y+(b+r*Math.sin(n*T/8))*s)}
  }
  if(kind===0){glyph('clef',-42,-8,.43);glyph('pair',0,17,.42);glyph('bass',41,-5,.43)}
  if(kind===1){
   // Spatial harmonic curve: x oscillates five times while the radial pair
   // completes four cycles around the cylinder. Orthographic projection is 5:4.
   let old=null;
   for(let i=0;i<2400;i++){
    const t=i/2400*T,x=47*Math.sin(5*t),y=32*Math.sin(4*t+Math.PI/7),z=32*Math.cos(4*t+Math.PI/7);
    if(old&&Math.hypot(x-old.x,y-old.y,z-old.z)<2.35)continue;
    old={x,y,z};pts.push({x,y,z,w:1,r:.75});
   }
  }
  if(kind===2){
   const v=n=>[35*Math.cos(T*n/12-Math.PI/2),35*Math.sin(T*n/12-Math.PI/2)];
   trace(t=>[35*Math.cos(T*t),35*Math.sin(T*t)],500,2,.48);
   for(let i=0;i<12;i++){let [x,y]=v(i*7%12),[a,b]=v((i+1)*7%12);trace(t=>[x+(a-x)*t,y+(b-y)*t],100,2.4,.70);add(x,y,1,1.5)}
  }
  if(kind===3)for(let n=1;n<=4;n++){const y=(n-2.5)*17;trace(t=>[-50+100*t,y+6.6*Math.sin(n*Math.PI*t)],400,1.7);trace(t=>[-50+100*t,y-6.6*Math.sin(n*Math.PI*t)],400,2.2,.53);for(let j=0;j<=n;j++)add(-50+100*j/n,y,1,1.15)}
  if(kind===4){
   // Marching squares: contour of cos(3πx)cos(2πy)-cos(2πx)cos(3πy)=0.
   const N=64,F=(x,y)=>Math.cos(3*Math.PI*x)*Math.cos(2*Math.PI*y)-Math.cos(2*Math.PI*x)*Math.cos(3*Math.PI*y)+.00003;
   const unique=new Set();
   for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    const coords=[[i/N,j/N],[(i+1)/N,j/N],[(i+1)/N,(j+1)/N],[i/N,(j+1)/N]];
    for(let k=0;k<4;k++){const a=coords[k],b=coords[(k+1)%4],fa=F(...a),fb=F(...b);if(fa*fb>0)continue;const t=fa/(fa-fb),x=(a[0]+(b[0]-a[0])*t-.5)*68,y=(a[1]+(b[1]-a[1])*t-.5)*68,key=Math.round(x/1.65)+':'+Math.round(y/1.65);if(!unique.has(key)){unique.add(key);add(x,y,.86)}}
   }
   for(let k=0;k<4;k++)trace(t=>{const a=[[-35,-35],[35,-35],[35,35],[-35,35]][k],b=[[-35,-35],[35,-35],[35,35],[-35,35]][(k+1)%4];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]},80,3,.42);
  }
  if(kind===5){const pt=t=>{const a=T*t*2.7-Math.PI/2,r=6*Math.pow(2,2.7*t);return [r*Math.cos(a),r*Math.sin(a)]};trace(pt,1200,1.65,.90);for(let n=0;n<=32;n++){const [x,y]=pt(n/(2.7*12));add(x,y,1,1.25)}}
  return pts;
 }
 return {descriptions,build,selected:1};
})();
