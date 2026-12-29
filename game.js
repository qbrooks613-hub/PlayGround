import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
const scene=new THREE.Scene();scene.background=new THREE.Color('#a8b7b2');scene.fog=new THREE.Fog('#a8b7b2',115,310);
const camera=new THREE.PerspectiveCamera(54,1,.1,450);scene.add(new THREE.HemisphereLight('#e8f3e8','#636b62',2.05));
const sun=new THREE.DirectionalLight('#fff0d7',3.1);sun.position.set(-65,110,55);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-80;sun.shadow.camera.right=80;sun.shadow.camera.top=80;sun.shadow.camera.bottom=-80;sun.shadow.bias=-.0003;scene.add(sun);
const mat=(color,roughness=.88)=>new THREE.MeshStandardMaterial({color,roughness});
const materials={ground:mat('#849b83'),road:mat('#424a4a'),sidewalk:mat('#bbc0b3'),lane:mat('#dfc78c'),concrete:mat('#979e94'),brick:['#c77e5b','#d0a078','#778b87','#d1c1a2','#8195a1','#b66b56','#c2a17b'].map(c=>mat(c)),window:mat('#a9c5bd',.44),windowLit:mat('#f1d598',.5),roof:mat('#656b63'),tree:mat('#587660'),tree2:mat('#7f9c70'),trunk:mat('#72543d')};
const boxGeo=new THREE.BoxGeometry(1,1,1);
function box(parent,x,y,z,sx,sy,sz,material,shadow=false){const mesh=new THREE.Mesh(boxGeo,material);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=shadow;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
function cylinder(parent,x,y,z,r1,r2,h,material,segments=8){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
const world=new THREE.Group();scene.add(world);box(world,0,-.55,0,440,.7,440,materials.ground);
for(let k=-5;k<=5;k++){const p=k*40;box(world,p,-.15,0,12,.15,440,materials.road);box(world,0,-.15,p,440,.15,12,materials.road);box(world,p-7,-.10,0,2,.1,440,materials.sidewalk);box(world,p+7,-.10,0,2,.1,440,materials.sidewalk);box(world,0,-.10,p-7,440,.1,2,materials.sidewalk);box(world,0,-.10,p+7,440,.1,2,materials.sidewalk);
 for(let q=-10;q<=10;q++){const d=q*20;box(world,p,-.064,d,.16,.025,5.2,materials.lane);box(world,d,-.064,p,5.2,.025,.16,materials.lane);}
 for(let off=-5;off<=5;off+=2.5){box(world,p+off,-.055,p-8.5,1.05,.035,2.4,materials.lane);box(world,p-8.5,-.055,p+off,2.4,.035,1.05,materials.lane);}}
const colliders=[];let seed=19841;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
for(let bx=-5;bx<5;bx++)for(let bz=-5;bz<5;bz++){const cx=bx*40,cz=bz*40,slots=[[-13,-13],[13,-13],[-13,13],[13,13]];slots.forEach(([ox,oz],i)=>{if(rand()<.12)return;const w=7.2+rand()*3.8,d=7.2+rand()*3.8,floors=2+Math.floor(rand()*5),h=floors*3.4,x=cx+ox,z=cz+oz,body=materials.brick[Math.floor(rand()*materials.brick.length)];box(world,x,h/2,z,w,h,d,body,true);box(world,x,h+.12,z,w+.45,.3,d+.45,materials.roof,true);const cols=Math.max(2,Math.floor(w/2.3));
 for(let floor=0;floor<floors;floor++)for(let col=0;col<cols;col++){const wy=1.35+floor*3.4,wx=x-w/2+1.15+col*(w-2.3)/Math.max(1,cols-1),wm=rand()<.28?materials.windowLit:materials.window;box(world,wx,wy,z-d/2-.018,.8,1.15,.045,wm);box(world,wx,wy,z+d/2+.018,.8,1.15,.045,wm);}
 const rows=Math.max(2,Math.floor(d/2.4));for(let floor=0;floor<floors;floor++)for(let col=0;col<rows;col++){const wz=z-d/2+1.2+col*(d-2.4)/Math.max(1,rows-1),wy=1.35+floor*3.4;box(world,x-w/2-.018,wy,wz,.045,1.15,.8,materials.window);box(world,x+w/2+.018,wy,wz,.045,1.15,.8,rand()<.2?materials.windowLit:materials.window);}
 if(rand()>.45)box(world,x+w*.18,h+.62,z,.95,.85,1.3,materials.concrete,true);if(bx===0&&bz===0&&i===0)box(world,x,h+1,z-d/2-.1,4,.75,.18,mat('#e85b3f'),true);colliders.push({x,z,hx:w/2+.9,hz:d/2+.9});});}
const shop=new THREE.Group();shop.position.set(4,0,4);world.add(shop);box(shop,0,2.4,0,7.4,4.8,5.8,mat('#bd7454'),true);box(shop,0,4.95,0,7.8,.35,6.1,mat('#343b38'),true);box(shop,0,3,2.94,4.7,1.55,.12,mat('#b9d1bd'));box(shop,0,4.05,2.98,6.8,.52,.22,mat('#e85b3f'),true);
const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;const sg=signCanvas.getContext('2d');sg.fillStyle='#e85b3f';sg.fillRect(0,0,512,128);sg.fillStyle='#fff5dd';sg.font='bold 64px sans-serif';sg.textAlign='center';sg.fillText('PIAZZA  PIZZERIA',256,85);const signTex=new THREE.CanvasTexture(signCanvas);const sign=new THREE.Mesh(new THREE.PlaneGeometry(6.3,.62),new THREE.MeshBasicMaterial({map:signTex}));sign.position.set(0,4.08,3.12);shop.add(sign);
for(let x=-180;x<=180;x+=40)for(let z=-180;z<=180;z+=40)for(const [ox,oz] of [[-8,-16],[8,16]])if(rand()>.33){const px=x+ox,pz=z+oz;cylinder(world,px,.8,pz,.22,.3,1.6,materials.trunk,6);cylinder(world,px,2.25,pz,1.45,.22,2.8,rand()>.5?materials.tree:materials.tree2,7);}
const parkedColors=['#d2d4ca','#b65f4f','#567b7c','#d2b66d','#424e59'];
for(let i=0;i<34;i++){const road=Math.floor(rand()*9-4)*40,along=Math.floor(rand()*9-4)*40+(rand()-.5)*20,vertical=rand()>.5,x=vertical?road+(rand()>.5?4.7:-4.7):along,z=vertical?along:road+(rand()>.5?4.7:-4.7),car=new THREE.Group();car.position.set(x,0,z);car.rotation.y=vertical?0:Math.PI/2;world.add(car);box(car,0,.6,0,1.7,.8,3.4,mat(parkedColors[i%parkedColors.length]),true);box(car,0,1.05,-.1,1.28,.48,1.65,mat('#a9bfba'));}
const cars=[{name:'THE CLASSIC',type:'Delivery coupe',price:0,color:'#e85b3f',max:31,accel:17,turn:1.75,icon:'🚗'},{name:'NIGHT SHIFT',type:'Street racer · faster',price:250,color:'#48b6a0',max:42,accel:21,turn:1.9,icon:'🏎️'},{name:'GOLDEN HOUR',type:'Retro GT · balanced',price:600,color:'#e5b451',max:50,accel:24,turn:1.65,icon:'🚕'},{name:'THE ROCKET',type:'Supercar · ultimate',price:1200,color:'#8b89db',max:63,accel:27,turn:1.8,icon:'🏁'}];
const player=new THREE.Group();scene.add(player);let activeCar=0,cash=120,order=1,mode='outbound',target={x:80,z:-40,name:'MASON STREET LOFTS',reward:45},velocity=0,heading=0,toastTimer=0;
const carBody=box(player,0,.66,0,1.72,.78,3.25,mat(cars[0].color),true);box(player,0,1.16,-.12,1.32,.48,1.58,mat('#a7c7c0'));box(player,0,1.42,.82,.32,.18,.55,mat('#fff0c8'));box(player,-.72,1.42,.82,.25,.18,.55,mat('#fff0c8'));for(const x of [-.91,.91])for(const z of [-1,1]){const w=cylinder(player,x,.43,z,.34,.34,.18,mat('#202427'),12);w.rotation.z=Math.PI/2;}box(player,0,1.48,-.25,.56,.08,.56,mat('#e7ba4e'));
const marker=new THREE.Group();scene.add(marker);const ring=new THREE.Mesh(new THREE.TorusGeometry(3.1,.2,8,36),new THREE.MeshBasicMaterial({color:'#ff7958'}));ring.rotation.x=-Math.PI/2;ring.position.y=.18;marker.add(ring);const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.12,.65,8,10,1,true),new THREE.MeshBasicMaterial({color:'#ff7958',transparent:true,opacity:.18,side:THREE.DoubleSide}));beacon.position.y=4;marker.add(beacon);const pin=new THREE.Mesh(new THREE.OctahedronGeometry(.75,0),new THREE.MeshBasicMaterial({color:'#fff1d4'}));pin.position.y=8.5;marker.add(pin);
const destinations=[{x:80,z:-40,name:'MASON STREET LOFTS',reward:45},{x:-80,z:80,name:'LITTLE ITALY · 8TH AVE',reward:55},{x:120,z:40,name:'THE COPPER BUILDING',reward:65},{x:-120,z:-80,name:'RIVERSIDE MARKET',reward:75},{x:40,z:120,name:'NORTH PARK TOWERS',reward:85},{x:-40,z:-120,name:'GRAND CENTRAL FLATS',reward:95}];
function setTarget(pos){target=pos;marker.position.set(pos.x,0,pos.z);}setTarget(target);player.position.set(0,0,0);

const $=s=>document.querySelector(s);
const ui={cash:$('#cash'),title:$('#mission-title'),copy:$('#mission-copy'),kicker:$('#mission-kicker'),order:$('#order-tag'),dest:$('#destination-name'),distance:$('#distance'),status:$('#mission-status'),time:$('#time-status'),progress:$('#route-progress'),speed:$('#speed'),meter:$('#speed-meter'),banner:$('#delivery-banner'),toast:$('#toast'),minimap:$('#minimap')};
const keys=new Set(),touch=new Set();
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();keys.add(k);if(k==='escape')closeGarage();});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
for(const b of document.querySelectorAll('.touch-btn')){const control=b.dataset.control;const down=e=>{e.preventDefault();touch.add(control);b.classList.add('pressed');};const up=e=>{e.preventDefault();touch.delete(control);b.classList.remove('pressed');};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);}
function input(name,...aliases){return touch.has(name)||aliases.some(k=>keys.has(k));}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<700?59:54;camera.updateProjectionMatrix();}window.addEventListener('resize',resize);resize();
function showToast(text){ui.toast.textContent=text;ui.toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>ui.toast.classList.remove('show'),2300);}
function setMission(){ui.order.textContent=`ORDER #${String(order).padStart(3,'0')}`;if(mode==='outbound'){ui.kicker.textContent=order===1?'YOUR FIRST RUN':'NEW ORDER · PIZZA READY';ui.title.innerHTML='Hot out<br>the oven.';ui.copy.textContent=`A fresh pie is waiting. Follow the route to ${target.name.toLowerCase()}.`;ui.dest.textContent=target.name;ui.status.textContent='PIZZA IS READY';ui.time.textContent=`PAY +$${target.reward}`;ui.banner.classList.remove('show');}else{ui.kicker.textContent='DELIVERY COMPLETE';ui.title.innerHTML='One happy<br>customer.';ui.copy.textContent=`Pizza delivered! Head back to Piazza Pizzeria to collect your $${target.reward} pay.`;ui.dest.textContent='PIAZZA PIZZERIA';ui.status.textContent='RETURN TO THE SHOP';ui.time.textContent=`COLLECT $${target.reward}`;}}
function distanceTo(pos){return Math.hypot(pos.x-player.position.x,pos.z-player.position.z);}
function selectCar(index){const c=cars[index];activeCar=index;carBody.material.color.set(c.color);ui.cash.textContent=`$${cash}`;$('#garage-count').textContent=`${cars.filter(v=>v.unlocked).length}/4`;renderGarage();showToast(`${c.name} ready to roll`);}
function renderGarage(){const list=$('#car-list');list.innerHTML='';cars.forEach((c,i)=>{const row=document.createElement('div');row.className='car-option'+(i===activeCar?' selected':'');row.innerHTML=`<div class="car-swatch" style="color:${c.color}">${c.icon}</div><div><h3>${c.name}</h3><p>${c.type} · ${c.max} MPH</p></div><button>${i===activeCar?'SELECTED':c.unlocked?'DRIVE':`$${c.price}`}</button>`;const button=row.querySelector('button');button.disabled=i===activeCar||(!c.unlocked&&cash<c.price);button.addEventListener('click',()=>{if(c.unlocked)selectCar(i);else if(cash>=c.price){cash-=c.price;c.unlocked=true;selectCar(i);showToast(`${c.name} unlocked — enjoy the new ride!`);}else showToast(`You need $${c.price-cash} more to unlock this car.`);});list.append(row);});$('#garage-count').textContent=`${cars.filter(v=>v.unlocked).length}/4`;}
cars[0].unlocked=true;renderGarage();const panel=$('#garage-panel');function openGarage(){panel.classList.add('open');panel.setAttribute('aria-hidden','false');renderGarage();}function closeGarage(){panel.classList.remove('open');panel.setAttribute('aria-hidden','true');}$('#garage-button').addEventListener('click',()=>panel.classList.contains('open')?closeGarage():openGarage());$('#garage-close').addEventListener('click',closeGarage);

function drawMap(){const ctx=ui.minimap.getContext('2d'),w=ui.minimap.width,h=ui.minimap.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#26332f';ctx.fillRect(0,0,w,h);const rangeX=112,rangeZ=84,scaleX=w/(rangeX*2),scaleZ=h/(rangeZ*2),px=w/2,pz=h/2,x0=player.position.x-rangeX,x1=player.position.x+rangeX,z0=player.position.z-rangeZ,z1=player.position.z+rangeZ;ctx.fillStyle='#414b49';for(let x=Math.floor(x0/40)*40;x<=x1;x+=40){const xx=px+(x-player.position.x)*scaleX;ctx.fillRect(xx-3,0,6,h);}for(let z=Math.floor(z0/40)*40;z<=z1;z+=40){const zz=pz+(z-player.position.z)*scaleZ;ctx.fillRect(0,zz-3,w,6);}ctx.strokeStyle='#718277';ctx.lineWidth=1;for(let x=Math.floor(x0/40)*40-20;x<=x1;x+=40)for(let z=Math.floor(z0/40)*40-20;z<=z1;z+=40){const xx=px+(x-player.position.x)*scaleX,zz=pz+(z-player.position.z)*scaleZ;ctx.strokeRect(xx-5,zz-5,10,10);}const goal=mode==='outbound'?target:{x:0,z:0},tx=px+(goal.x-player.position.x)*scaleX,tz=pz+(goal.z-player.position.z)*scaleZ;ctx.save();ctx.beginPath();ctx.rect(4,4,w-8,h-8);ctx.clip();ctx.setLineDash([4,4]);ctx.strokeStyle='#f37c5d';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px,pz);ctx.lineTo(tx,tz);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(tx,tz,4.6,0,Math.PI*2);ctx.fillStyle='#ff8060';ctx.fill();ctx.strokeStyle='#ffe0bc';ctx.lineWidth=1.3;ctx.stroke();ctx.restore();ctx.save();ctx.translate(px,pz);ctx.rotate(heading);ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(0,3);ctx.lineTo(-5,5);ctx.closePath();ctx.fillStyle='#79dcc0';ctx.fill();ctx.restore();}
function updateHUD(){const goal=mode==='outbound'?target:{x:0,z:0},d=distanceTo(goal);ui.distance=`${Math.round(d)} M`;const total=mode==='outbound'?Math.hypot(target.x,target.z):Math.hypot(player.position.x,player.position.z);ui.progress.style.width=`${Math.max(3,Math.min(96,(1-d/Math.max(1,total))*100))}%`;const mph=Math.round(Math.abs(velocity)*2.25);ui.speed.textContent=String(mph).padStart(2,'0');ui.meter.style.width=`${Math.min(100,mph/cars[activeCar].max*100)}%`;drawMap();}
let last=performance.now(),mapClock=0;
setMission();

function isBlocked(x,z){
  // Stay on the drivable streets and keep the car from entering buildings.
  for(const c of colliders){
    if(Math.abs(x-c.x)<c.hx && Math.abs(z-c.z)<c.hz) return true;
  }
  const roadLimit=204;
  if(Math.abs(x)>roadLimit || Math.abs(z)>roadLimit) return true;
  return false;
}

function completeDelivery(){
  if(mode==='outbound' && distanceTo(target)<7){
    mode='return';
    ui.banner.classList.add('show');
    showToast(`Delivered to ${target.name}`);
    setMission();
  }
}

function collectPayout(){
  if(mode==='return' && distanceTo({x:0,z:0})<8){
    cash+=target.reward;
    ui.cash.textContent=`$${cash}`;
    mode='outbound';
    order++;
    target=destinations[(order-1)%destinations.length];
    setTarget(target);
    ui.banner.classList.remove('show');
    showToast(`+$${target.reward-0} · pay collected`);
    setMission();
    renderGarage();
  }
}

function animate(now=performance.now()){
  requestAnimationFrame(animate);
  const dt=Math.min((now-last)/1000,.05);
  last=now;

  const car=cars[activeCar];
  const gas=input('gas','w','arrowup');
  const brake=input('brake','s','arrowdown',' ');
  const left=input('left','a','arrowleft');
  const right=input('right','d','arrowright');

  if(gas) velocity+=car.accel*dt;
  else if(brake) velocity-=car.accel*1.45*dt;
  else velocity*=Math.pow(.985,dt*60);

  if(brake && Math.abs(velocity)<2) velocity=0;
  velocity=THREE.MathUtils.clamp(velocity,-car.max*.36,car.max);

  const steer=(left?-1:0)+(right?1:0);
  if(Math.abs(velocity)>.5 && steer!==0){
    const steeringScale=THREE.MathUtils.clamp(Math.abs(velocity)/12,.35,1);
    heading+=steer*car.turn*steeringScale*dt*(velocity>=0?1:-1);
  }

  const dx=-Math.sin(heading)*velocity*dt;
  const dz=-Math.cos(heading)*velocity*dt;
  const nx=player.position.x+dx,nz=player.position.z+dz;
  if(!isBlocked(nx,nz)){
    player.position.x=nx;
    player.position.z=nz;
  }else{
    velocity*=-.15;
  }
  player.rotation.y=heading;

  completeDelivery();
  collectPayout();

  // Chase camera with a gentle road-level perspective.
  const cameraDistance=innerWidth<700?10.5:13;
  const desired=new THREE.Vector3(
    player.position.x-Math.sin(heading)*cameraDistance,
    6.3,
    player.position.z-Math.cos(heading)*cameraDistance
  );
  camera.position.lerp(desired,1-Math.pow(.002,dt));
  const look=new THREE.Vector3(player.position.x,1.1,player.position.z);
  camera.lookAt(look);

  marker.rotation.y+=dt*.9;
  ring.rotation.z+=dt*.55;
  pin.position.y=8.5+Math.sin(now*.003)*.45;

  if(now-mapClock>100){
    updateHUD();
    mapClock=now;
  }
  renderer.render(scene,camera);
}

setMission();
updateHUD();
animate();
