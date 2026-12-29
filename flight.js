// The ship coasts without thrust. A pull turns the nose and the tail follows with inertia.
function fly(){
 const ship=$('ship'), icon=ship.querySelector('svg');
 const radius=16, threshold=6;
 let x=innerWidth*.89, y=innerHeight*.38, angle=35;
 let vx=-2.6, vy=3.6; // CSS pixels per second
 let last=null, frame, press=null, suppressClick=false;
 let heading=null, spin=0;
 function aim(dx,dy){
  heading=90+Math.atan2(dy,dx)*180/Math.PI;
 }
 function turn(dt){
  if(heading===null){angle=(angle+2.2*dt)%360;return}
  if(press?.dragging){
   const dx=press.tx-x,dy=press.ty-y;
   if(Math.hypot(dx,dy)>1.5)aim(dx,dy);
  }else if(vx||vy)aim(vx,vy);
  // Damped angular spring on the shortest arc, including across 0 degrees.
  const error=((angle-heading)%360+540)%360-180;
  const rate=press?.dragging?22:14;
  const decay=Math.exp(-rate*dt);
  const a=spin+rate*error;
  angle+=(error+a*dt)*decay-error;
  spin=(spin-rate*a*dt)*decay;
 }
 function draw(){
  const right=Math.max(radius,innerWidth-radius);
  const bottom=Math.max(radius,innerHeight-radius);
  x=Math.max(radius,Math.min(right,x));
  y=Math.max(radius,Math.min(bottom,y));
  if(x===radius)vx=Math.abs(vx);
  if(x===right)vx=-Math.abs(vx);
  if(y===radius)vy=Math.abs(vy);
  if(y===bottom)vy=-Math.abs(vy);
  ship.style.transform='translate3d('+(x-radius)+'px,'+(y-radius)+'px,0)';
  icon.style.transform='rotate('+angle+'deg)';
  ship.dataset.side=x<innerWidth/2?'left':'right';
  document.dispatchEvent(new CustomEvent('ship-position',{detail:{x,y}}));
 }
 function step(now){
  const dt=last===null?0:Math.min(.08,(now-last)/1000);
  last=now;
  if(!reduced.matches){
   if(press?.dragging){
    // Exact critically damped spring. Keep the grab offset, without snapping.
    const omega=23, decay=Math.exp(-omega*dt);
    const dx=x-press.tx, dy=y-press.ty;
    const ax=vx+omega*dx, ay=vy+omega*dy;
    x=press.tx+(dx+ax*dt)*decay;
    y=press.ty+(dy+ay*dt)*decay;
    vx=(vx-omega*ax*dt)*decay;
    vy=(vy-omega*ay*dt)*decay;
   }else{x+=vx*dt;y+=vy*dt}
   turn(dt);
  }
  draw();
  if(!reduced.matches&&!document.hidden)frame=requestAnimationFrame(step);
 }
 function restart(){
  cancelAnimationFrame(frame);
  last=null;
  step(performance.now());
 }
 ship.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||press)return;
  suppressClick=false;
  press={id:e.pointerId,x:e.clientX,y:e.clientY,dx:x-e.clientX,dy:y-e.clientY,dragging:false,trail:[{x:e.clientX,y:e.clientY,t:e.timeStamp}]};
  ship.setPointerCapture(e.pointerId);
 });
 function move(e){
  if(!press||e.pointerId!==press.id)return;
  if(!press.dragging){
   if(Math.hypot(e.clientX-press.x,e.clientY-press.y)<threshold)return;
   aim(e.clientX-press.x,e.clientY-press.y);
   press.dragging=true;
   suppressClick=true;
   ship.dataset.dragging='true';
  }
  press.tx=Math.max(radius,Math.min(innerWidth-radius,e.clientX+press.dx));
  press.ty=Math.max(radius,Math.min(innerHeight-radius,e.clientY+press.dy));
  const trail=press.trail;
  trail.push({x:e.clientX,y:e.clientY,t:e.timeStamp});
  while(trail.length>2 && trail[1].t<e.timeStamp-90)trail.shift();
  if(reduced.matches){
   if(Math.hypot(press.tx-x,press.ty-y)>1.5)aim(press.tx-x,press.ty-y);
   angle=heading;spin=0;x=press.tx;y=press.ty;draw();
  }
 }
 function finish(e){
  if(!press||e.pointerId!==press.id)return;
  if(e.type==='pointerup')move(e);
  if(press.dragging){
   // Recent movement determines the push, even for flicks shorter than one frame.
   const trail=press.trail, end=trail[trail.length-1];
   const start=trail.find(p=>p.t>=end.t-90) || end;
   const dt=Math.max(.016,(end.t-start.t)/1000);
   const ux=(end.x-start.x)/dt, uy=(end.y-start.y)/dt;
   const moving=Math.hypot(ux,uy)>5;
   const blend=moving ? .76 : .12;
   const px=blend*ux+(1-blend)*vx, py=blend*uy+(1-blend)*vy;
   const speed=Math.hypot(px,py);
   // Compress fast gestures to a gentle coast, preserving the release direction.
   const scale=speed<3 ? 0 : 35*Math.tanh(speed/350)/speed;
   vx=px*scale;vy=py*scale;
   if(scale)aim(vx,vy);
  }
  press=null;
  delete ship.dataset.dragging;
 }
 ship.addEventListener('pointermove',move);
 for(const event of ['pointerup','pointercancel','lostpointercapture'])ship.addEventListener(event,finish);
 // A browser can emit a click after a drag. Keep keyboard activation intact.
 ship.addEventListener('click',e=>{
  if(suppressClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}
  suppressClick=false;
 },true);
 document.addEventListener('visibilitychange',restart);
 reduced.addEventListener('change',restart);
 window.addEventListener('resize',draw);
 restart();
}
fly();
