import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

const host = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#c7cec9');
scene.fog = new THREE.Fog('#c7cec9', 28, 72);
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, .1, 130);
camera.position.set(-7.2, 1.68, 3.1);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
host.appendChild(renderer.domElement);
const controls = new PointerLockControls(camera, renderer.domElement);
scene.add(new THREE.HemisphereLight('#f5f4e9', '#777568', 2.0));
const sun = new THREE.DirectionalLight('#fff7df', 3.0); sun.position.set(-7, 16, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0002;sun.shadow.normalBias=.035;sun.shadow.radius=4;sun.shadow.camera.left=-28;sun.shadow.camera.right=28;sun.shadow.camera.top=24;sun.shadow.camera.bottom=-24;scene.add(sun);

const mats = {};
const mat = (name, color, roughness=.78, metalness=0) => mats[name] = new THREE.MeshStandardMaterial({color,roughness,metalness});
mat('storeFloor','#d9d5cc');mat('factoryFloor','#b7b9ae');mat('wall','#e6e1d8');mat('factoryWall','#d1d3cb');mat('dark','#373c39');mat('road','#454944');mat('roadMark','#e2bf58');mat('wood','#9d8261');mat('red','#d9142c');mat('green','#657856');mat('yellow','#e5b957');mat('blue','#59839a');mat('pink','#bf7080');mat('ivory','#eee8dc');mat('metal','#77807c',.42,.5);mat('belt','#343b38');mat('glass','#b4c6bf',.25,.05);mat('purple','#886c98');mat('gray','#787c78');
const textileTexture=(()=>{const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#faf9f5';ctx.fillRect(0,0,128,128);for(let y=0;y<128;y+=4){ctx.strokeStyle=y%8===0?'rgba(58,62,54,.10)':'rgba(255,255,255,.24)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,y+.5);ctx.lineTo(128,y+.5);ctx.stroke();}for(let x=0;x<128;x+=4){ctx.strokeStyle=x%8===0?'rgba(58,62,54,.075)':'rgba(255,255,255,.2)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+.5,0);ctx.lineTo(x+.5,128);ctx.stroke();}const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;})();
const boxGeo = new THREE.BoxGeometry(1,1,1);
function cube(name,x,y,z,w,h,d,material, opts={}){const o=new THREE.Mesh(boxGeo,typeof material==='string'?mats[material]:material);o.name=name;o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=opts.cast!==false;o.receiveShadow=true;scene.add(o);return o;}
function floor(name,x,z,w,d,material){const road=material==='road';return cube(name,x,road?-.145:-.16,z,w,road?.29:.3,d,material,{cast:false});}
function label(text,x,y,z,width=4,height=.8,bg='#f7f5ef',fg='#29302b',size=74,facing='positive'){const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=fg;g.font=`700 ${size}px Arial`;g.textAlign='center';g.textBaseline='middle';const lines=String(text).split('\n');const lineHeight=size*1.05;lines.forEach((line,i)=>g.fillText(line,c.width/2,c.height/2+(i-(lines.length-1)/2)*lineHeight,960));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();const m=new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.FrontSide});const o=new THREE.Mesh(new THREE.PlaneGeometry(width,height),m);o.position.set(x,y,z);if(facing==='negative')o.rotation.y=Math.PI;scene.add(o);return o;}
function garment(x,y,z,color,scale=1,variant='wearable'){
  const group=new THREE.Group(),fabric=mats[color].clone();fabric.map=textileTexture;fabric.side=THREE.DoubleSide;fabric.roughness=.94;fabric.needsUpdate=true;
  const shape=new THREE.Shape();shape.moveTo(-.3,-.42);shape.lineTo(.3,-.42);shape.lineTo(.3,.18);shape.lineTo(.5,.34);shape.lineTo(.39,.54);shape.lineTo(.22,.44);shape.lineTo(.15,.54);shape.lineTo(-.15,.54);shape.lineTo(-.22,.44);shape.lineTo(-.39,.54);shape.lineTo(-.5,.34);shape.lineTo(-.3,.18);shape.closePath();
  const front=new THREE.Mesh(new THREE.ShapeGeometry(shape,12),fabric);front.position.z=.055;front.castShadow=true;group.add(front);
  const backMat=fabric.clone();backMat.color.multiplyScalar(.72);const back=new THREE.Mesh(new THREE.ShapeGeometry(shape,12),backMat);back.position.z=-.055;group.add(back);
  const collarShape=new THREE.Shape();collarShape.moveTo(-.15,.52);collarShape.lineTo(0,.36);collarShape.lineTo(.15,.52);collarShape.lineTo(.10,.56);collarShape.lineTo(0,.46);collarShape.lineTo(-.10,.56);collarShape.closePath();
  const collar=new THREE.Mesh(new THREE.ShapeGeometry(collarShape),mats.ivory);collar.position.z=.063;group.add(collar);
  const seamMat=new THREE.LineBasicMaterial({color:'#eee8dc'});const seamGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,.28,.065),new THREE.Vector3(0,-.32,.065)]);group.add(new THREE.Line(seamGeo,seamMat));
  for(const by of [.18,.02,-.14]){const button=new THREE.Mesh(new THREE.CircleGeometry(.018,8),mats.dark);button.position.set(.035,by,.067);group.add(button);}
  if(variant==='patched'){const patch=new THREE.Mesh(new THREE.PlaneGeometry(.16,.14),new THREE.MeshStandardMaterial({color:'#d6c7a3',side:THREE.DoubleSide,roughness:1}));patch.position.set(-.15,-.08,.068);group.add(patch);for(let i=0;i<4;i++){const stitch=new THREE.Mesh(new THREE.BoxGeometry(.012,.012,.008),mats.dark);stitch.position.set(-.21+i*.04,-.08,.075);group.add(stitch);}}
  if(variant==='worn'||variant==='scrap'){const faded=new THREE.Mesh(new THREE.PlaneGeometry(.16,.10),new THREE.MeshStandardMaterial({color:variant==='scrap'?'#786f67':'#c9b99b',side:THREE.DoubleSide,transparent:true,opacity:.72}));faded.position.set(.13,-.19,.069);faded.rotation.z=-.18;group.add(faded);if(variant==='scrap'){const tear=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.27,-.38,.07),new THREE.Vector3(-.13,-.32,.07),new THREE.Vector3(0,-.41,.07),new THREE.Vector3(.12,-.34,.07),new THREE.Vector3(.27,-.4,.07)]),new THREE.LineBasicMaterial({color:'#534d47'}));group.add(tear);}}
  group.scale.setScalar(scale);group.position.set(x,y,z);scene.add(group);return group;
}
function sign(text,x,y,z,width,color='#f6f3ea'){cube('sign backing',x,y,z,width,.7,.1,'dark',{cast:false});label(text,x,y+.01,z+.056,width-.15,.58,'#373c39',color,64);}
function shelf(x,z,colors=['green','blue','pink','yellow']){cube('clothing rail',x,1.23,z,2.4,.08,.12,'metal');for(let i=0;i<6;i++){cube('folded garment',x-1+i*.39,.62,z,.34,.22,.52,colors[i%colors.length]);cube('folded garment',x-1+i*.39,.85,z,.34,.17,.52,colors[(i+1)%colors.length]);}for(let i=0;i<4;i++)garment(x-.72+i*.48,1.22,z-.22,colors[i],.7);cube('shelf base',x,.12,z,2.65,.18,.72,'wood');}
// Store zone.
floor('shop floor',-6,0,12,16,'storeFloor');
cube('store rear wall',-5,2.5,-8,14,5,.24,'wall');cube('store side wall',-12,2.5,0,.24,5,16,'wall');
// Leave a wide opening on the shop's right side for the return route.
cube('store side wall',2,2.5,-5.05,.24,5,5.9,'wall');cube('store side wall',2,2.5,3.05,.24,5,1.9,'wall');cube('store side wall',2,2.5,7.5,.24,5,1,'wall');cube('store doorway header',2,4.72,0,.28,.55,4.35,'wall');cube('store truck gate header',2,4.72,5.5,.28,.55,3,'wall');
cube('store window',-8,1.65,-7.84,4.2,2.5,.06,'glass',{cast:false});cube('store window',-2.2,1.65,-7.84,4.2,2.5,.06,'glass',{cast:false});
sign('H&M  ·  RECICLA',-5,3.15,-7.73,5,'#fff8ef');
// Entry portal and collection point.
cube('collection kiosk',-1.6,1.15,2.2,1.35,2.3,1.1,'green');cube('collection top',-1.6,2.32,2.2,1.47,.12,1.2,'dark');cube('deposit slot',-1.6,1.82,2.76,.82,.12,.035,'dark');cube('collection label',-1.6,1.25,2.78,.94,.62,.04,'ivory',{cast:false});label('DEPOSITA\nTU ROPA',-1.6,1.25,2.81,.86,.52,'#eee8dc','#354133',48);
const STORE_GARMENT_SCALE=.72;
const storeGarments=[
  {mesh:garment(-9.55,.9,4.82,'green',STORE_GARMENT_SCALE,'wearable'),name:'En buen estado · reventa',deposited:false,origin:new THREE.Vector3(-9.55,.9,4.82)},
  {mesh:garment(-7.65,.9,4.82,'yellow',STORE_GARMENT_SCALE,'patched'),name:'Reparable · segundo uso',deposited:false,origin:new THREE.Vector3(-7.65,.9,4.82)},
  {mesh:garment(-5.75,.9,4.82,'gray',STORE_GARMENT_SCALE,'scrap'),name:'Deteriorada · reciclaje',deposited:false,origin:new THREE.Vector3(-5.75,.9,4.82)}
];
storeGarments.forEach((entry,i)=>{cube('sample clothing pedestal',entry.origin.x,.18,entry.origin.z,.95,.36,.9,i===2?'gray':'wood');label(entry.name,entry.origin.x,1.62,entry.origin.z-.47,1.8,.34,'#f7f5ef','#343834',28,'negative');});
for(let i=0;i<4;i++){cube('store display plinth',-9.4+i*2.45,.25,3.7,1.45,.5,1.1,'wood');garment(-9.4+i*2.45,.82,3.67,['pink','blue','green','yellow'][i],.85);}
shelf(-9.1,-2,['blue','ivory','green','pink']);shelf(-4.9,-2,['yellow','blue','ivory','green']);shelf(-8.8,6,['green','yellow','pink','blue']);
cube('store checkout desk',-4.6,.62,6,2.4,1.2,.8,'wood');cube('checkout screen',-4.6,1.36,5.95,.5,.32,.08,'dark');
label('TIENDA H&M',-5,3.9,-3,4.2,.7,'#f7f5ef','#393b35',68);

// Covered route and entry into the warehouse.
floor('transition path',2.75,0,5.5,4,'factoryFloor');
for(const x of [1.5,5.5]){cube('route post',x,1.5,-1.75,.16,3,.16,'metal');cube('route post',x,1.5,1.75,.16,3,.16,'metal');}
cube('route header',3.5,3,-1.75,4.2,.16,.16,'metal');cube('route header',3.5,3,1.75,4.2,.16,.16,'metal');
for(let i=0;i<4;i++)cube('floor route marker',1.8+i*1.25,.015,0,.68,.035,.16,i%2?'green':'yellow',{cast:false});
label('TIENDA  →  PLANTA',3.5,3.7,-1.78,4.5,.55,'#f7f5ef','#5e7357',55);
label('RECEPCIÓN DE PRENDAS',6.5,3.45,-3.0,4.2,.48,'#373c39','#fff8ef',47);

// Sorting and processing plant zone.
floor('sorting hall',14,0,17,18,'factoryFloor');
cube('plant back wall',14,2.5,-9,17,5,.24,'factoryWall');
// The plant wall has a central doorway aligned with the return corridor.
cube('plant left wall',5.5,2.5,-5.65,.24,5,6.7,'factoryWall');cube('plant left wall',5.5,2.5,3.15,.24,5,1.7,'factoryWall');cube('plant left wall',5.5,2.5,8,.24,5,2,'factoryWall');cube('plant doorway header',5.5,4.72,0,.28,.55,4.35,'factoryWall');cube('plant truck gate header',5.5,4.72,5.5,.28,.55,3,'factoryWall');cube('plant right wall',22.5,2.5,0,.24,5,18,'factoryWall');
for(let x=7;x<=21;x+=3.5){cube('roof beam',x,5,-.5,.16,.16,16,'metal');for(let z of [-7,6])cube('support column',x,2.5,z,.18,5,.18,'metal');}
const roofPanelMaterial=new THREE.MeshStandardMaterial({color:'#e9eee8',roughness:.72,metalness:.08,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false});
for(const x of [8.75,12.25,15.75,19.25])for(const z of [-6,-2,2,6]){const panel=new THREE.Mesh(new THREE.PlaneGeometry(3.28,3.82),roofPanelMaterial);panel.name='translucent factory roof panel';panel.rotation.x=-Math.PI/2;panel.position.set(x,5.08,z);panel.receiveShadow=true;scene.add(panel);}
const ledMaterial=new THREE.MeshStandardMaterial({color:'#fff7df',emissive:'#ffe8a5',emissiveIntensity:2.2,roughness:.38});
for(const x of [9,13,17,20])for(const z of [-4,4]){cube('luminous ceiling fixture',x,4.76,z,1.9,.075,.3,ledMaterial,{cast:false});const lamp=new THREE.PointLight('#fff0cf',.75,8,2);lamp.position.set(x,4.65,z);scene.add(lamp);}
sign('CENTRO DE CLASIFICACIÓN',14,4.2,-8.84,7,'#f8f6ef');
// Truck collection point and a short marked roadway into the plant.
floor('truck approach road',4.65,4.9,5.5,1.8,'road');floor('truck turn road',7.55,3.7,2.2,4.2,'road');
for(let x=2.35;x<7.0;x+=1.15)cube('road center dash',x,.018,4.9,.55,.035,.07,'roadMark',{cast:false});
for(let z=4.2;z>2.9;z-=.7)cube('road turn dash',7.55,.018,z,.07,.035,.38,'roadMark',{cast:false});
cube('collection cage base',3.35,.28,6.45,2.25,.5,1.35,'metal');cube('collection cage back',3.35,1.02,7.08,2.25,1.25,.12,'metal');cube('collection cage side',2.22,1.02,6.45,.12,1.25,1.35,'metal');cube('collection cage side',4.48,1.02,6.45,.12,1.25,1.35,'metal');
for(let i=0;i<4;i++)cube('acopio textile bale',2.65+i*.46,.62,6.38,.4,.65,.75,['pink','blue','yellow','green'][i]);
label('PUNTO DE ACOPIO',3.35,2.05,7.18,3.2,.48,'#f7f5ef','#354133',43,'negative');
const truck=new THREE.Group();scene.add(truck);truck.position.set(2.25,0,4.9);
function truckBox(parent,x,y,z,w,h,d,material){const mesh=new THREE.Mesh(boxGeo,typeof material==='string'?mats[material]:material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
// Cab and cargo bed are separate volumes, with a visible gap to prevent texture overlap.
truckBox(truck,-.48,.82,0,1.62,.72,1.25,'blue');
truckBox(truck,.78,.88,0,.78,1.22,1.25,'red');
truckBox(truck,1.177,1.22,0,.035,.48,.78,'glass');
truckBox(truck,-.48,1.22,0,1.58,.09,1.20,'metal');
for(const z of [-.58,.58])truckBox(truck,-.48,1.46,z,1.58,.43,.08,'blue');
truckBox(truck,-1.28,1.40,0,.10,.36,1.24,'blue');
const truckCargo=new THREE.Group();truckCargo.position.set(-.48,1.28,0);truck.add(truckCargo);
const truckClothes=[
  garment(0,.16,-.34,'green',.38,'wearable'),
  garment(0,.16,0,'yellow',.38,'patched'),
  garment(0,.16,.34,'gray',.38,'scrap')
];
truckClothes.forEach((cloth,i)=>{scene.remove(cloth);cloth.position.set(-.48+i*.48,.145,0);cloth.rotation.x=-.1;truckCargo.add(cloth);});truckCargo.visible=false;
for(const x of [-.95,.78])for(const z of [-.74,.74]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.17,14),mats.dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.34,z);wheel.castShadow=true;truck.add(wheel);}
for(const z of [-.42,.42])truckBox(truck,1.22,.52,z,.08,.18,.18,'yellow');
const truckPath=new THREE.CatmullRomCurve3([new THREE.Vector3(2.25,.05,4.9),new THREE.Vector3(4.1,.05,4.9),new THREE.Vector3(5.7,.05,4.9),new THREE.Vector3(6.5,.05,4.9)]);
let truckDriving=false,truckProgress=0,cameraFollowingTruck=false,shirtPicked=false,carriedGarment=null,garmentsDeposited=0,depositComplete=false,shipmentStarted=false,truckArrived=false,truckDelivered=false,incomingStartTime=-1,sortStartTime=-1,sortedTotal=0,sortedInRound=0,roundNumber=1,simulationFinished=false;
const collectionBundle=new THREE.Group();collectionBundle.position.set(3.35,0,6.45);collectionBundle.visible=false;scene.add(collectionBundle);for(let i=0;i<3;i++){const folded=truckBox(collectionBundle,-.42+i*.42,.72,0,.36,.46,.55,['green','yellow','gray'][i]);folded.visible=false;}
// incoming sorting conveyor
cube('belt frame',11,1,0,7.2,.5,2.2,'dark');cube('moving belt',11,1.28,0,7,.1,1.95,'belt');
cube('receiving belt frame',8.05,1,1.62,1.65,.5,3.05,'dark');cube('receiving belt',8.05,1.28,1.62,1.42,.1,2.8,'belt');
label('RECEPCIÓN DE PRENDAS',8.05,3.2,2.7,3.8,.48,'#373c39','#fff8ef',43);
for(let x=7.8;x<=14.2;x+=.55){const roller=cube('belt roller',x,.96,0,.09,.5,2.05,'metal');roller.rotation.z=Math.PI/2;}
// La misma terna depositada recorre la cinta dos veces; no se crean prendas extra.
const processingGarments=storeGarments.map(entry=>entry.mesh);
storeGarments.forEach(entry=>entry.mesh.userData.round=1);
for(let x of [8.3,11,13.6]){cube('sorting scanner arch',x,2.35,-.02,.12,1.8,2.1,'metal');cube('scanner light',x,3.23,-.02,.6,.12,.16,'green');}
label('INSPECCIÓN Y CLASIFICACIÓN',11,4.15,-2.5,6,.65,'#373c39','#fff8ef',50);
label('OPERARIOS · REVISIÓN MANUAL',11,3.55,2.55,5.2,.42,'#f7f5ef','#39433a',38);
function makeWorker(x,z,shirt,phase){
  const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
  const skin=new THREE.MeshStandardMaterial({color:'#c99570',roughness:.9});
  const shirtMat=new THREE.MeshStandardMaterial({color:shirt,roughness:.8});
  const pantsMat=new THREE.MeshStandardMaterial({color:'#343a39',roughness:.9});
  const body=new THREE.Mesh(new THREE.BoxGeometry(.52,.68,.34),shirtMat);body.position.y=1.25;body.castShadow=true;root.add(body);
  const vest=new THREE.Mesh(new THREE.BoxGeometry(.28,.7,.355),mats.yellow);vest.position.set(0,1.25,.01);vest.castShadow=true;root.add(vest);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.23,12,10),skin);head.position.y=1.82;head.castShadow=true;root.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.235,12,8,0,Math.PI*2,0,Math.PI*.48),mats.dark);hair.position.y=1.91;root.add(hair);
  const legs=[];for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.2,.66,.23),pantsMat);leg.position.set(side*.14,.47,0);root.add(leg);legs.push(leg);}
  const arms=[];
  for(const side of [-1,1]){const pivot=new THREE.Group();pivot.position.set(side*.34,1.5,0);const arm=new THREE.Mesh(new THREE.BoxGeometry(.16,.62,.17),shirtMat);arm.position.y=-.25;arm.castShadow=true;pivot.add(arm);const hand=new THREE.Mesh(new THREE.SphereGeometry(.09,8,8),skin);hand.position.y=-.57;pivot.add(hand);root.add(pivot);arms.push(pivot);}
  return {root,arms,legs,phase,station:new THREE.Vector3(x,0,z),returning:null};
}
const workers=[makeWorker(9.2,2.8,'#526c5d',0),makeWorker(12.8,2.8,'#526c5d',Math.PI)];
const sortingTasks=workers.map((worker,i)=>{
  const x=worker.root.position.x;
  const piece=garment(x-1.1,1.42,.25,i===0?'pink':'blue',.42);piece.visible=false;
  return {worker,piece,source:new THREE.Vector3(x-1.1,1.42,.25),pickup:new THREE.Vector3(x-.12,1.46,1.3),drop:new THREE.Vector3(x,.98,2.05),phase:i*.48,manualStart:-1,busy:false,item:null,basket:null,workerStart:new THREE.Vector3()};
});
// The three percentage bins are the active sorting receptacles; filled lots move onward to acopio.
const sortRoutes=[
  {id:'resale',title:'REVENTA',color:'green',z:-5},
  {id:'reuse',title:'REUTILIZACIÓN',color:'yellow',z:0},
  {id:'recycle',title:'RECICLAJE TEXTIL',color:'blue',z:5}
];
const sortBaskets=sortRoutes.map((route,i)=>{
  const root=new THREE.Group();root.position.set(16,.86,route.z);scene.add(root);
  cube('classified holding pad',18.25,.9,route.z,2.35,.12,2.15,'ivory',{cast:false});label(`ACOPIO · ${route.title}`,18.25,1.3,route.z+1.1,2.65,.42,'#f7f5ef','#354133',30);
  return {route,root,count:0,moving:false,from:new THREE.Vector3(16,.86,route.z),to:new THREE.Vector3(18.25,.86,route.z),worker:workers[i%workers.length],start:0,stored:0,parked:[],pieces:[]};
});
const selectedSort={id:'resale'};
// destination areas and bins.
function bin(x,z,color,title,sub){const face=z>2?'negative':'positive';cube(`${title} bin`,x,.09,z,2.6,.18,2.25,color);cube('sorting bin wall',x-1.23,.68,z,.14,1.1,2.25,color);cube('sorting bin wall',x+1.23,.68,z,.14,1.1,2.25,color);cube('sorting bin wall',x,.68,z-1.055,2.6,1.1,.14,color);cube('sorting bin wall',x,.68,z+1.055,2.6,1.1,.14,color);cube('sorting bin rim',x,1.25,z,2.75,.12,2.4,'dark');const signZ=face==='negative'?z-1.205:z+1.205;cube('bin label',x,1.55,signZ,2.25,.6,.08,'ivory',{cast:false});label(title.toUpperCase(),x,1.55,signZ+(face==='negative'?-.046:.046),2.05,.48,'#eee8dc','#2f342e',43,face);label(sub,x,2.25,signZ+(face==='negative'?-.046:.046),2.65,.4,'#f7f5ef','#30352f',34,face);}
bin(16,-5,'green','Reventa','63% · segunda mano');bin(16,0,'yellow','Reutilización','24% · nuevos usos');bin(16,5,'blue','Reciclaje textil','3% · nuevas fibras');
// Visual examples in the destination boxes: intact clothing, reusable fabric, and recovered fibers.
garment(15.65,.86,-5.05,'green',.42,'wearable');
garment(16.05,.86,-.05,'yellow',.42,'patched');
for(let i=0;i<7;i++){const fiber=cube('recycled textile fiber',15.55+(i%4)*.28,1.15,4.72+Math.floor(i/4)*.28,.42,.045,.055,['blue','ivory','green'][i%3]);fiber.rotation.y=(i%2?-.3:.25);fiber.rotation.z=(i%3-1)*.08;}
// small residual/recovery station, with caution that this is a reported residual share.
cube('residual station',20.4,.7,5.2,1.8,1.4,2,'gray');cube('residual label',20.4,1.55,4.15,1.55,.5,.08,'ivory',{cast:false});label('RESTO',20.4,1.55,4.105,1.4,.36,'#eee8dc','#343834',46,'negative');label('≈10% · gestionar',20.4,2.2,4.105,2.3,.35,'#f7f5ef','#343834',34,'negative');
for(let i=0;i<5;i++){const scrap=cube('textile remnant',20.0+(i%3)*.28,1.45,4.8+Math.floor(i/3)*.28,.44,.06,.32,['gray','pink','ivory'][i%3]);scrap.rotation.y=(i%2?-.22:.3);scrap.rotation.z=(i%3-1)*.08;}
garment(20.4,1.58,4.65,'gray',.32,'scrap');
// loading bay and textile bales.
cube('loading dock door',21.85,2.15,-5.3,.12,3.6,4,'dark');for(let i=0;i<3;i++){cube('textile bale',20.3+i*.75,.62,-5.6, .62,1.1,.9,['ivory','green','blue'][i]);}
cube('floor arrow',6.3,.02,0,.7,.04,.18,'red',{cast:false});

const stages={
 store:{loc:'TIENDA H&M',step:'01 · ENTREGA',kicker:'PUNTO DE RECOGIDA',title:'Entrega tres tipos de ropa',text:'Toma las tres prendas de muestra: una en buen estado, una reparable y otra deteriorada. Lleva cada una al contenedor verde y deposítala con E.',metric:'El camión se habilita cuando las tres prendas estén en el punto de acopio.'},
 acopio:{loc:'PUNTO DE ACOPIO',step:'02 · ACOPIO',kicker:'CONSOLIDACIÓN DE PRENDAS',title:'Prepara el lote para el camión',text:'La ropa depositada en la tienda se reúne aquí. Acércate al camión y pulsa E para cargarla y conducir hasta la planta.',metric:'Durante el trayecto, mantén W para avanzar y S para retroceder.'},
 transport:{loc:'RUTA A LA PLANTA',step:'03 · TRASLADO',kicker:'TRANSPORTE DE RETORNO',title:'Conduce el camión',text:'Sigue la vía amarilla hasta la planta. Al llegar, baja del camión, acércate a recepción y descarga el lote.',metric:'W avanza · S retrocede. Después, pulsa E en la zona de recepción.'},
  sort:{loc:'PLANTA · RECEPCIÓN Y CLASIFICACIÓN',step:'04 · CLASIFICACIÓN',kicker:'CINTA TRANSPORTADORA',title:'Clasifica las prendas',text:'Las mismas tres prendas que depositaste pasan por la cinta en dos rondas. Elige reventa, reutilización o reciclaje; un operario recoge cada prenda visible y la lleva a su caja bajo el porcentaje correspondiente.',metric:'Al concluir cada ronda, los operarios llevan los lotes y remanentes a sus acopios. La simulación termina tras la segunda ronda.'},
 routes:{loc:'PLANTA · DESTINOS',step:'05 · NUEVO DESTINO',kicker:'SEGUNDA VIDA TEXTIL',title:'Cada lote sigue una ruta',text:'Selecciona una zona para conocer el destino de las prendas: reventa, reutilización o reciclaje textil.',metric:'Pulsa los contenedores de la planta o usa la cámara para acercarte.'},
 resale:{loc:'PLANTA · REVENTA',step:'05 · DESTINOS',kicker:'ROPA EN BUEN ESTADO',title:'Vuelve a usarse',text:'Las prendas que pueden comercializarse como ropa de segunda mano se preparan para llegar a otro cliente.',metric:'63% · ropa y textiles recogidos clasificados para reventa en 2025, según H&M.'},
 recycle:{loc:'PLANTA · RECUPERACIÓN',step:'05 · DESTINOS',kicker:'MATERIALES Y NUEVOS USOS',title:'Se recupera lo aprovechable',text:'Los artículos no aptos para reventa pueden convertirse en productos como paños o material aislante. Una fracción menor se recicla de textil a textil.',metric:'2025: 24% reutilización/reciclaje · 3% reciclaje textil a textil. Cerca del 10% no encajó en esas rutas.'}
};
const destinations={store:new THREE.Vector3(-7.2,1.68,3.1),acopio:new THREE.Vector3(1.0,1.68,4.2),transport:new THREE.Vector3(1.6,3.8,7.5),sort:new THREE.Vector3(10.6,1.68,3.1),routes:new THREE.Vector3(13.8,1.68,2.6),resale:new THREE.Vector3(13.8,1.68,-2.6),recycle:new THREE.Vector3(13.8,1.68,2.6)};
// Solid wall boundaries. Door gaps remain open between the store and the return corridor,
// and between the corridor and the sorting hall.
const PLAYER_RADIUS=.34;
const wallColliders=[
  {minX:-12.18,maxX:-11.82,minZ:-8,maxZ:8},
  {minX:-12,maxX:2,minZ:-8.18,maxZ:-7.82},
  {minX:1.82,maxX:2.18,minZ:-8,maxZ:-2.10},
  {minX:1.82,maxX:2.18,minZ:2.10,maxZ:4.0},
  {minX:1.82,maxX:2.18,minZ:7.0,maxZ:8},
  {minX:5.32,maxX:5.68,minZ:-9,maxZ:-2.30},
  {minX:5.32,maxX:5.68,minZ:2.30,maxZ:4.0},
  {minX:5.32,maxX:5.68,minZ:7.0,maxZ:9},
  {minX:5.5,maxX:22.5,minZ:-9.18,maxZ:-8.82},
  {minX:22.32,maxX:22.68,minZ:-9,maxZ:9}
];
const equipmentColliders=[
  {minX:7.25,maxX:14.75,minZ:-1.18,maxZ:1.18},
  {minX:7.05,maxX:9.05,minZ:.05,maxZ:3.22},
  {minX:14.62,maxX:17.38,minZ:-6.2,maxZ:-3.8},
  {minX:14.62,maxX:17.38,minZ:-1.25,maxZ:1.25},
  {minX:14.62,maxX:17.38,minZ:3.8,maxZ:6.2},
  {minX:-2.35,maxX:-.85,minZ:1.52,maxZ:2.88},
  {minX:19.38,maxX:21.42,minZ:4.05,maxZ:6.35}
];
function hitsWall(x,z){
  if(x < -11.45 || x > 21.45 || z < -8.15 || z > 8.15)return true;
  return [...wallColliders,...equipmentColliders].some(b=>{const px=Math.max(b.minX,Math.min(x,b.maxX));const pz=Math.max(b.minZ,Math.min(z,b.maxZ));const dx=x-px,dz=z-pz;return dx*dx+dz*dz<PLAYER_RADIUS*PLAYER_RADIUS;});
}
function movePlayer(dx,dz){const x=camera.position.x,z=camera.position.z;const nx=x+dx;if(!hitsWall(nx,z))camera.position.x=nx;const nz=camera.position.z+dz;if(!hitsWall(camera.position.x,nz))camera.position.z=nz;}
const el={location:document.querySelector('#locationName'),step:document.querySelector('#stepName'),kicker:document.querySelector('#cardKicker'),title:document.querySelector('#cardTitle'),text:document.querySelector('#cardText'),metric:document.querySelector('#cardMetric'),card:document.querySelector('#infoCard'),action:document.querySelector('#flowAction'),choices:document.querySelector('#sortChoices'),enter:document.querySelector('#enterButton'),toast:document.querySelector('#toast')};
let current='store', keys={};
const viewTargets={acopio:new THREE.Vector3(3.35,1.1,6.45),transport:new THREE.Vector3(5.4,.7,4.9),sort:new THREE.Vector3(11,1.7,0),routes:new THREE.Vector3(16,1.4,0),resale:new THREE.Vector3(16,1.4,-5),recycle:new THREE.Vector3(16,1.4,5)};
function setStage(id,teleport=true){const s=stages[id]||stages.store;current=id;el.location.textContent=s.loc;el.step.textContent=s.step;el.kicker.textContent=s.kicker;el.title.textContent=s.title;el.text.textContent=s.text;el.metric.textContent=s.metric;const navId=['resale','recycle'].includes(id)?'routes':id;document.querySelectorAll('.stage').forEach(b=>b.classList.toggle('active',b.dataset.stage===navId));if(teleport){camera.position.set(destinations[id].x,destinations[id].y,destinations[id].z);if(id==='store')camera.rotation.set(0,0,0);else camera.lookAt(viewTargets[id]||new THREE.Vector3(12,1.7,0));}updateInteraction();}
document.querySelectorAll('.stage').forEach(b=>b.addEventListener('click',()=>{setStage(b.dataset.stage);showToast('Te moviste a esta etapa. Puedes seguir explorando con WASD.');}));
el.action.addEventListener('click',interact);
document.querySelectorAll('[data-sort]').forEach(button=>button.addEventListener('click',()=>classifyGarment(button.dataset.sort)));
document.querySelector('#closeInfo').addEventListener('click',()=>el.card.classList.add('closed'));
document.querySelector('#soundlessHelp').addEventListener('click',()=>{el.card.classList.toggle('closed');showToast('WASD para caminar · mouse para mirar · ESC para soltar el cursor.');});
document.querySelector('#enterButton').addEventListener('click',()=>controls.lock());
controls.addEventListener('lock',()=>el.enter.classList.add('hidden'));
controls.addEventListener('unlock',()=>el.enter.classList.remove('hidden'));
document.querySelector('#resetButton').addEventListener('click',()=>{
  controls.unlock();truckDriving=false;cameraFollowingTruck=false;shirtPicked=false;carriedGarment=null;garmentsDeposited=0;depositComplete=false;shipmentStarted=false;truckArrived=false;truckDelivered=false;truckProgress=0;incomingStartTime=-1;sortStartTime=-1;sortedTotal=0;sortedInRound=0;roundNumber=1;simulationFinished=false;
  sortingTasks.forEach(task=>{if(task.item){scene.add(task.item);task.item.visible=false;task.item.scale.setScalar(task.item.userData.originalScale||.5);task.item.userData.onBelt=false;task.item.userData.respawnAt=0;}});
  storeGarments.forEach(entry=>{entry.deposited=false;entry.mesh.position.copy(entry.origin);entry.mesh.scale.setScalar(STORE_GARMENT_SCALE);entry.mesh.visible=true;entry.mesh.userData.onBelt=false;entry.mesh.userData.feedStart=-1;entry.mesh.userData.respawnAt=0;});
  truck.position.set(2.25,0,4.9);truck.rotation.y=0;truckCargo.visible=false;truck.visible=true;collectionBundle.visible=false;collectionBundle.children.forEach(item=>item.visible=false);
  sortingTasks.forEach((task,i)=>{task.piece.visible=false;task.manualStart=-1;task.busy=false;task.item=null;task.basket=null;task.worker.returning=null;task.worker.root.position.copy(task.worker.station);});
  processingGarments.forEach(item=>{item.userData.onBelt=false;item.userData.feedStart=-1;item.userData.respawnAt=0;item.userData.beltSince=0;});
  sortBaskets.forEach(b=>{b.pieces.forEach(item=>{scene.add(item);item.visible=false;item.scale.setScalar(item.userData.originalScale||.55);item.userData.onBelt=false;item.userData.feedStart=-1;item.userData.respawnAt=0;});b.root.position.copy(b.from);b.count=0;b.moving=false;b.stored=0;b.root.clear();b.pieces=[];b.parked.forEach(mesh=>scene.remove(mesh));b.parked=[];});
  storeGarments.forEach(entry=>{entry.deposited=false;entry.mesh.position.copy(entry.origin);entry.mesh.rotation.set(0,0,0);entry.mesh.scale.setScalar(STORE_GARMENT_SCALE);entry.mesh.visible=true;entry.mesh.userData.round=1;});
  el.enter.classList.remove('hidden');setStage('store');el.card.classList.remove('closed');
});
document.querySelector('#sourceButton').addEventListener('click',()=>document.querySelector('#sourcesModal').classList.remove('hidden'));
document.querySelector('#closeSources').addEventListener('click',()=>document.querySelector('#sourcesModal').classList.add('hidden'));
document.querySelector('#sourcesModal').addEventListener('click',e=>{if(e.target.id==='sourcesModal')e.currentTarget.classList.add('hidden')});
function showToast(t){el.toast.textContent=t;el.toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.toast.classList.remove('show'),2600)}
const playerXZ=()=>new THREE.Vector2(camera.position.x,camera.position.z);
const distanceTo=(x,z)=>playerXZ().distanceTo(new THREE.Vector2(x,z));
function updateInteraction(){
  el.action.classList.add('hidden');el.choices.classList.add('hidden');
  const nearestClothing=storeGarments.filter(entry=>!entry.deposited).sort((a,b)=>distanceTo(a.origin.x,a.origin.z)-distanceTo(b.origin.x,b.origin.z))[0];
  if(current==='store'&&!shirtPicked&&!depositComplete&&nearestClothing&&distanceTo(nearestClothing.origin.x,nearestClothing.origin.z)<2.8){el.action.textContent=`Tomar: ${nearestClothing.name} · E`;el.action.classList.remove('hidden');}
  else if(current==='store'&&shirtPicked&&!depositComplete&&distanceTo(-1.6,2.2)<2.7){el.action.textContent='Depositar prenda · E';el.action.classList.remove('hidden');}
  else if(current==='acopio'&&depositComplete&&!shipmentStarted&&distanceTo(3.35,6.45)<4.8){el.action.textContent='Cargar camión · E';el.action.classList.remove('hidden');}
  else if(truckArrived&&!truckDelivered&&distanceTo(8.05,1.62)<4.4){el.action.textContent='Descargar en recepción · E';el.action.classList.remove('hidden');}
  if(truckDelivered&&distanceTo(11,0)<4.5&&!simulationFinished&&sortedInRound<3){el.choices.classList.remove('hidden');el.metric.textContent=`Ronda ${roundNumber} de 2 · prendas de esta ronda: ${sortedInRound}/3. Cajas: reventa ${sortBaskets[0].count} · reutilización ${sortBaskets[1].count} · reciclaje ${sortBaskets[2].count}.`;}else if(simulationFinished){el.choices.classList.add('hidden');el.metric.textContent='Simulación finalizada: la terna recorrió dos rondas y llegó a sus acopios clasificados.';}else if(truckDelivered&&sortedInRound>=3){el.choices.classList.add('hidden');el.metric.textContent=`Ronda ${roundNumber} completada. Los operarios están trasladando las prendas a sus acopios.`;}
}
function interact(){
  if(current==='store'&&!shirtPicked&&!depositComplete){const nearby=storeGarments.filter(entry=>!entry.deposited).sort((a,b)=>distanceTo(a.origin.x,a.origin.z)-distanceTo(b.origin.x,b.origin.z))[0];if(nearby&&distanceTo(nearby.origin.x,nearby.origin.z)<2.8){carriedGarment=nearby;shirtPicked=true;nearby.mesh.scale.setScalar(.3);showToast(`Tomaste la prenda: ${nearby.name}. Llévala al contenedor verde.`);updateInteraction();return;}}
  if(current==='store'&&shirtPicked&&!depositComplete&&distanceTo(-1.6,2.2)<2.7){shirtPicked=false;carriedGarment.deposited=true;carriedGarment.mesh.scale.setScalar(STORE_GARMENT_SCALE);carriedGarment.mesh.visible=false;garmentsDeposited++;collectionBundle.children[garmentsDeposited-1].visible=true;collectionBundle.visible=true;const dropped=carriedGarment.name;carriedGarment=null;if(garmentsDeposited>=3){depositComplete=true;setStage('acopio',true);showToast('Entregaste los tres tipos de prenda. El lote está listo para cargar en el camión.');}else{showToast(`Depositaste ${dropped} (${garmentsDeposited}/3). Regresa por otra prenda.`);updateInteraction();}return;}
  if(current==='acopio'&&depositComplete&&!shipmentStarted&&distanceTo(3.35,6.45)<4.8){shipmentStarted=true;collectionBundle.visible=false;truckCargo.visible=true;truck.position.set(2.25,0,4.9);truck.rotation.y=0;truck.visible=true;truckProgress=0;truckDriving=true;cameraFollowingTruck=true;camera.position.set(-.2,3.8,6.8);camera.lookAt(truck.position.x,.8,truck.position.z);el.enter.classList.add('hidden');if(!controls.isLocked)controls.lock();setStage('transport',false);showToast('Conduce con W; usa S para retroceder. Sigue la ruta marcada hasta la planta.');return;}
  if(truckArrived&&!truckDelivered&&distanceTo(8.05,1.62)<4.4){truckDelivered=true;truckCargo.visible=false;incomingStartTime=clock.elapsedTime;sortStartTime=clock.elapsedTime;roundNumber=1;sortedInRound=0;processingGarments.forEach((item,i)=>{item.position.set(8.05,1.43,2.55);item.scale.setScalar(.55);item.userData.originalScale=.55;item.userData.feedStart=clock.elapsedTime+i*2.0;item.userData.onBelt=false;item.userData.respawnAt=0;item.userData.round=1;item.visible=true;});controls.unlock();camera.position.set(10.6,1.68,3.1);camera.lookAt(11,1.7,0);el.enter.classList.remove('hidden');setStage('sort',false);showToast('Descargaste las tres prendas. Avanzarán separadas y pasarán por la cinta en dos rondas.');updateInteraction();return;}
  if(truckDelivered&&distanceTo(11,0)<4.5){classifyGarment(selectedSort.id);return;}
  showToast('Acércate al punto de interacción y pulsa E.');
}
function classifyGarment(routeId){
  if(!truckDelivered||distanceTo(11,0)>=4.5){showToast('Acércate a la cinta para clasificar.');return;}
  if(simulationFinished||sortedTotal>=6||sortedInRound>=3){showToast('Espera a que los operarios terminen esta ronda.');return;}
  const candidates=processingGarments.filter(item=>item.visible&&item.userData.onBelt===true&&item.position.x>=9.15&&item.position.x<=13.5);
  if(!candidates.length){showToast('Espera a que llegue otra prenda por la cinta.');return;}
  const basket=sortBaskets.find(entry=>entry.route.id===routeId)||sortBaskets[0];if(basket.moving){showToast('Esa caja está rumbo al acopio; espera a que el operario regrese.');return;}
  const operatorTask=sortingTasks[sortBaskets.indexOf(basket)%sortingTasks.length];if(operatorTask.busy||sortBaskets.some(entry=>entry.worker===operatorTask.worker&&entry.moving)){showToast('El operario está llevando otra prenda. Espera un momento.');return;}
  const item=candidates.sort((a,b)=>Math.abs(a.position.x-10.8)-Math.abs(b.position.x-10.8))[0];basket.count++;sortedTotal++;sortedInRound++;
  const localDrop=new THREE.Vector3(-.52+(basket.count-1)*.52,.31,0);operatorTask.source.copy(item.position);operatorTask.drop.copy(basket.root.position).add(localDrop);operatorTask.workerStart.copy(operatorTask.worker.root.position);operatorTask.worker.returning=null;operatorTask.basket=basket;operatorTask.item=item;operatorTask.busy=true;operatorTask.manualStart=clock.elapsedTime;
  item.userData.originalScale=item.scale.x;item.userData.onBelt=false;item.userData.feedStart=-1;item.userData.respawnAt=0;item.scale.setScalar(.62);basket.pieces.push(item);
  showToast(`Ronda ${roundNumber}: el operario lleva una de las prendas depositadas a la caja de ${basket.route.title.toLowerCase()} (${sortedInRound}/3).`);
  updateInteraction();
}
let interactionRefresh=0;
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='KeyE'&&!e.repeat)interact();});
addEventListener('keyup',e=>{keys[e.code]=false});
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
const touchTargets=scene.children.filter(o=>['collection kiosk','collection cage base','belt frame','receiving belt frame','Reventa bin','Reutilización bin','Reciclaje textil bin'].includes(o.name));
renderer.domElement.addEventListener('click',e=>{if(controls.isLocked)return;const r=renderer.domElement.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(touchTargets,false)[0];if(!hit)return;const n=hit.object.name;if(n==='collection kiosk')setStage('store',false);else if(n==='collection cage base')setStage('acopio',false);else if(n==='belt frame'||n==='receiving belt frame')setStage('sort',false);else if(n==='Reventa bin')setStage('resale',false);else setStage('recycle',false);el.card.classList.remove('closed');});
const clock=new THREE.Clock(),walkForward=new THREE.Vector3(),walkRight=new THREE.Vector3(),worldUp=new THREE.Vector3(0,1,0);
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05),elapsed=clock.elapsedTime;
  if(controls.isLocked&&!truckDriving){
    let forward=0,side=0;
    if(keys.KeyW||keys.ArrowUp)forward+=1;if(keys.KeyS||keys.ArrowDown)forward-=1;
    if(keys.KeyA||keys.ArrowLeft)side-=1;if(keys.KeyD||keys.ArrowRight)side+=1;
    const length=Math.hypot(forward,side)||1,speed=5.2*dt*(keys.ShiftLeft||keys.ShiftRight?1.65:1)/length;
    camera.getWorldDirection(walkForward);walkForward.y=0;walkForward.normalize();walkRight.crossVectors(walkForward,worldUp).normalize();
    movePlayer(walkForward.x*forward*speed+walkRight.x*side*speed,walkForward.z*forward*speed+walkRight.z*side*speed);
    camera.position.y=1.68;
    const x=camera.position.x,z=camera.position.z;if(x<.2)setStage('store',false);else if(x<1.3&&z>3.8)setStage('acopio',false);else if(x<7.2&&z>3.8)setStage('transport',false);else if(x<15)setStage('sort',false);else if(z>2)setStage('recycle',false);else if(z<-2)setStage('resale',false);else setStage('routes',false);
  }
  if(truckDriving){
    if(keys.KeyW||keys.ArrowUp)truckProgress=Math.min(1,truckProgress+dt/7.5);
    if(keys.KeyS||keys.ArrowDown)truckProgress=Math.max(0,truckProgress-dt/7.5);
    const point=truckPath.getPointAt(truckProgress),tangent=truckPath.getTangentAt(truckProgress);
    truck.position.copy(point);truck.rotation.y=Math.atan2(-tangent.z,tangent.x);
    if(cameraFollowingTruck){const desired=new THREE.Vector3(truck.position.x-2.8,3.8,truck.position.z+1.7);camera.position.lerp(desired,Math.min(1,dt*2.1));camera.lookAt(truck.position.x,.8,truck.position.z);}
    if(truckProgress>=1){
      truckDriving=false;cameraFollowingTruck=false;truckArrived=true;controls.unlock();camera.position.set(8,1.68,4.35);camera.lookAt(8.05,1.45,1.62);el.enter.classList.remove('hidden');setStage('transport',false);
      showToast('Llegaste a la planta. Acércate a recepción y pulsa E para descargar.');updateInteraction();
    }
  }
  const garmentPool=processingGarments;
  if(truckDelivered)garmentPool.forEach((item,i)=>{
    if(item.userData.respawnAt){if(elapsed<item.userData.respawnAt)return;item.userData.respawnAt=0;item.userData.feedStart=elapsed;item.userData.onBelt=false;item.visible=true;}
    if(item.userData.feedStart!==undefined&&item.userData.feedStart>=0){if(elapsed<item.userData.feedStart){item.visible=false;return;}item.visible=true;const t=Math.min(1,(elapsed-item.userData.feedStart)/2.2);if(t<.66)item.position.set(8.05,1.43,2.55-t/.66*2.35);else item.position.set(8.05+(t-.66)/.34*1.15,1.43,.2+(i%3-.9)*.18);if(t>=1){item.userData.feedStart=-1;item.userData.onBelt=true;item.userData.beltSince=elapsed;item.userData.beltOffset=i*.24;}return;}
    if(item.userData.onBelt)item.position.x=9.2+((elapsed-item.userData.beltSince+item.userData.beltOffset)*.9%5.8);
  });
  if(shirtPicked&&carriedGarment){const direction=camera.getWorldDirection(walkForward);carriedGarment.mesh.position.set(camera.position.x+direction.x*.82,camera.position.y-.62,camera.position.z+direction.z*.82);carriedGarment.mesh.rotation.y=Math.atan2(direction.x,direction.z);carriedGarment.mesh.visible=true;}
  sortingTasks.forEach(task=>{
    const worker=task.worker;
    if(task.busy&&task.item){const t=Math.min(1,(elapsed-task.manualStart)/2.35),pickup=task.source.clone();pickup.y=0;pickup.z+=.9;const carry=task.drop.clone();carry.y=0;carry.x-=.72;carry.z+=1.0;if(t<.32)worker.root.position.lerpVectors(task.workerStart,pickup,t/.32);else worker.root.position.lerpVectors(pickup,carry,(t-.32)/.68);if(t<.32)task.item.position.copy(task.source);else{const q=Math.min(1,(t-.32)/.68);task.item.position.set(worker.root.position.x,1.78,worker.root.position.z+.32);task.item.rotation.y=0;if(q>.88)task.item.position.lerp(task.drop,(q-.88)/.12);}task.item.visible=true;worker.arms.forEach(arm=>{arm.rotation.x=t>.24?.95:.12;});worker.legs.forEach((leg,index)=>{leg.rotation.x=Math.sin(elapsed*10+index*Math.PI)*.35;});if(t>=1){const worldPos=task.drop.clone();task.item.position.copy(worldPos);task.item.scale.setScalar(.43);task.basket.root.add(task.item);task.item.position.copy(worldPos.sub(task.basket.root.position));task.busy=false;task.manualStart=-1;task.item=null;worker.legs.forEach(leg=>leg.rotation.x=0);if(task.basket.count>=3){const basket=task.basket;basket.moving=true;basket.start=elapsed;basket.from.copy(basket.root.position);showToast(`Caja completa: el operario traslada las prendas a ${basket.route.title.toLowerCase()}.`);}task.basket=null;}}
    else{worker.arms.forEach((arm,index)=>{arm.rotation.x=.09+Math.sin(elapsed*1.7+worker.phase+index)*.07;});worker.legs.forEach(leg=>leg.rotation.x=0);if(worker.returning){const t=Math.min(1,(elapsed-worker.returning.start)/2.2),ease=t*t*(3-2*t);worker.root.position.lerpVectors(worker.returning.from,worker.returning.to,ease);if(t>=1)worker.returning=null;}}
    worker.root.position.y=Math.sin(elapsed*1.8+worker.phase)*.018;
  });
  sortBaskets.forEach(basket=>{if(!basket.moving)return;const t=Math.min(1,(elapsed-basket.start)/3.4),ease=t*t*(3-2*t);basket.root.position.lerpVectors(basket.from,basket.to,ease);const worker=basket.worker;worker.root.position.x+=((basket.root.position.x-.85)-worker.root.position.x)*Math.min(1,dt*1.5);worker.root.position.z+=(basket.root.position.z+1.15-worker.root.position.z)*Math.min(1,dt*1.5);worker.arms.forEach(arm=>{arm.rotation.x=t>.08&&t<.96?.95:.12;});worker.legs.forEach((leg,index)=>{leg.rotation.x=Math.sin(elapsed*9+index*Math.PI)*.34;});if(t>=1){const parked=basket.root.clone(true);parked.position.z+=(basket.stored===0?-.46:.46);parked.rotation.y=-Math.PI/2;scene.add(parked);basket.parked.push(parked);basket.stored++;basket.pieces.forEach(item=>{scene.add(item);item.scale.setScalar(item.userData.originalScale||.55);item.visible=false;item.userData.onBelt=false;item.userData.feedStart=-1;item.userData.respawnAt=0;});basket.root.clear();basket.pieces=[];basket.root.position.copy(basket.from);basket.count=0;basket.moving=false;worker.legs.forEach(leg=>leg.rotation.x=0);worker.returning={from:worker.root.position.clone(),to:worker.station.clone(),start:elapsed};showToast(`Lote trasladado al acopio clasificado de ${basket.route.title.toLowerCase()}.`);updateInteraction();}});
  if(sortedInRound>=3&&!simulationFinished&&!sortBaskets.some(b=>b.moving)&&!sortingTasks.some(t=>t.busy)){
    const pending=sortBaskets.find(b=>b.count>0&&!b.worker.returning);
    if(pending){pending.moving=true;pending.start=elapsed;pending.from.copy(pending.root.position);showToast(`El operario lleva el remanente de ${pending.route.title.toLowerCase()} al acopio final.`);}
    else if(!sortBaskets.some(b=>b.count>0)){
      if(roundNumber===1){roundNumber=2;sortedInRound=0;processingGarments.forEach((item,i)=>{item.position.set(8.05,1.43,2.55);item.scale.setScalar(.55);item.userData.originalScale=.55;item.userData.feedStart=elapsed+i*2.0;item.userData.onBelt=false;item.userData.respawnAt=0;item.userData.round=2;item.visible=true;});showToast('Primera ronda completada. La misma ropa vuelve a la cinta para la segunda y última ronda.');updateInteraction();}
      else{simulationFinished=true;showToast('Segunda y última ronda finalizada: la ropa está en sus acopios clasificados.');updateInteraction();}
    }
  }
  interactionRefresh+=dt;if(interactionRefresh>.2){interactionRefresh=0;updateInteraction();}
  renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
