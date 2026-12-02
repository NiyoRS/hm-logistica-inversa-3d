import * as THREE from 'three';
import { LogisticsRun, ROUTES } from './model.mjs';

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
function garment(x,y,z,color,scale=1,variant='wearable',type='shirt'){
  const group=new THREE.Group(),fabric=mats[color].clone();fabric.map=textileTexture;fabric.side=THREE.DoubleSide;fabric.roughness=.94;fabric.needsUpdate=true;
  const shape=new THREE.Shape();
  const outline=type==='pants'?[[-.38,.5],[.38,.5],[.33,-.55],[.07,-.55],[0,.05],[-.07,-.55],[-.33,-.55]]:type==='jacket'?[[-.33,-.47],[.33,-.47],[.34,.12],[.54,-.24],[.68,-.16],[.46,.45],[.18,.55],[-.18,.55],[-.46,.45],[-.68,-.16],[-.54,-.24],[-.34,.12]]:[[-.3,-.42],[.3,-.42],[.3,.18],[.5,.34],[.39,.54],[.22,.44],[.15,.54],[-.15,.54],[-.22,.44],[-.39,.54],[-.5,.34],[-.3,.18]];
  shape.moveTo(...outline[0]);outline.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();
  const front=new THREE.Mesh(new THREE.ShapeGeometry(shape,12),fabric);front.position.z=.055;front.castShadow=true;group.add(front);
  const backMat=fabric.clone();backMat.color.multiplyScalar(.72);const back=new THREE.Mesh(new THREE.ShapeGeometry(shape,12),backMat);back.position.z=-.055;group.add(back);
  const collarShape=new THREE.Shape();collarShape.moveTo(-.15,.52);collarShape.lineTo(0,.36);collarShape.lineTo(.15,.52);collarShape.lineTo(.10,.56);collarShape.lineTo(0,.46);collarShape.lineTo(-.10,.56);collarShape.closePath();
  const collar=new THREE.Mesh(new THREE.ShapeGeometry(collarShape),mats.ivory);collar.position.z=.063;if(type!=='pants')group.add(collar);
  const seamMat=new THREE.LineBasicMaterial({color:'#eee8dc'});const seamGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,.28,.065),new THREE.Vector3(0,-.32,.065)]);group.add(new THREE.Line(seamGeo,seamMat));
  for(const by of type==='pants'?[]:[.18,.02,-.14]){const button=new THREE.Mesh(new THREE.CircleGeometry(.018,8),mats.dark);button.position.set(.035,by,.067);group.add(button);}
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
cube('collection kiosk',-1.6,1.15,2.2,1.35,2.3,1.1,'green');cube('collection top',-1.6,2.32,2.2,1.47,.12,1.2,'dark');cube('deposit slot',-1.6,1.82,2.76,.82,.12,.035,'dark');cube('collection label',-1.6,1.25,2.78,.94,.62,.04,'ivory',{cast:false});label('RECEPCIÓN\nY REGISTRO',-1.6,1.25,2.81,.86,.52,'#eee8dc','#354133',48);
const STORE_GARMENT_SCALE=.72;
// 12 independent positions, only the configured lot is visible.
const slots=Array.from({length:12},(_,i)=>new THREE.Vector3(-10.2+(i%4)*2.05,.9,4.75-Math.floor(i/4)*2.0));
const pedestals=slots.map((p,i)=>cube('sample pedestal',p.x,.18,p.z,.88,.36,.76,'wood'));
const sampleSigns=slots.map((p,i)=>label(`MUESTRA ${String(i+1).padStart(2,'0')}`,p.x,1.55,p.z-.40,1.28,.28,'#f7f5ef','#343834',36,'negative'));
let storeGarments=[];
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
cube('weighing platform',3.35,.57,6.45,1.8,.08,1.0,'dark');label('PESAJE Y REGISTRO',3.35,1.6,7.15,2.1,.32,'#f7f5ef','#354133',35,'negative');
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
truckCargo.visible=false;
for(const x of [-.95,.78])for(const z of [-.74,.74]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.17,14),mats.dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.34,z);wheel.castShadow=true;truck.add(wheel);}
for(const z of [-.42,.42])truckBox(truck,1.22,.52,z,.08,.18,.18,'yellow');
const truckPath=new THREE.CatmullRomCurve3([new THREE.Vector3(2.25,.05,4.9),new THREE.Vector3(4.1,.05,4.9),new THREE.Vector3(5.7,.05,4.9),new THREE.Vector3(6.5,.05,4.9)]);
const collectionBundle=new THREE.Group();collectionBundle.position.set(3.35,0,6.45);scene.add(collectionBundle);
// incoming sorting conveyor
cube('belt frame',11,1,0,7.2,.5,2.2,'dark');cube('moving belt',11,1.28,0,7,.1,1.95,'belt');
cube('receiving belt frame',8.05,1,1.62,1.65,.5,3.05,'dark');cube('receiving belt',8.05,1.28,1.62,1.42,.1,2.8,'belt');
label('RECEPCIÓN DE PRENDAS',8.05,3.2,2.7,3.8,.48,'#373c39','#fff8ef',43);
for(let x=7.8;x<=14.2;x+=.55){const roller=cube('belt roller',x,.96,0,.09,.5,2.05,'metal');roller.rotation.z=Math.PI/2;}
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
const sortingTasks=workers.map(worker=>({worker,item:null,basket:null,start:0,path:null}));
// Four destination zones. Each route has a real open box and a final holding pallet.
const sortBaskets=ROUTES.map((route,i)=>{
  const z=-6+i*4,x=17.1,root=new THREE.Group();root.position.set(x,.85,z);scene.add(root);
  const clickable=cube(`${route.id} bin base`,x,.12,z,2.2,.24,1.9,route.color);clickable.userData.route=route.id;
  for(const [px,pz,w,d] of [[x-1.02,z,.15,1.9],[x+1.02,z,.15,1.9],[x,z-.88,2.2,.14],[x,z+.88,2.2,.14]]){
    const wall=cube(`${route.id} bin wall`,px,.65,pz,w,1.1,d,route.color);wall.userData.route=route.id;
  }
  const title=['REVENTA','REAPROVECHAMIENTO','RECICLAJE TEXTIL','GESTIÓN DE RESIDUOS'][i];
  const signObj=label(`${route.share} · ${title}`,x,2.14,z+1.05,3.0,.48,'#f7f5ef','#30352f',36);signObj.userData.route=route.id;
  const back=label(`${route.share} · ${title}`,x,2.14,z-1.05,3.0,.48,'#f7f5ef','#30352f',36,'negative');back.userData.route=route.id;
  cube('destination pallet',20.1,.17,z,2.2,.25,1.95,'wood');
  for(let j=0;j<3;j++)cube('pallet slat',19.3+j*.8,.32,z,.48,.09,1.8,'ivory');
  label(`ACOPIO · ${title}`,20.1,1.95,z+1.05,2.6,.38,'#f7f5ef','#354133',31);
  label(`ACOPIO · ${title}`,20.1,1.95,z-1.05,2.6,.38,'#f7f5ef','#354133',31,'negative');
  return {route,root,x,z,items:[],moving:null,stored:0};
});
// Equipment shown as illustrative process stations, not as extra sample garments.
cube('fiber processing machine',20.6,1.15,-.1,1.3,2.1,1.05,'metal');cube('fiber hopper',20.6,2.3,-.1,1.42,.28,1.12,'dark');
label('RECUPERACIÓN DE FIBRAS',20.6,2.75,.47,2.6,.35,'#373c39','#fff8ef',29);
for(let i=0;i<3;i++)cube('machine control lights',20.1+i*.22,1.65,.44,.12,.12,.04,['green','yellow','red'][i]);
const clerk=makeWorker(-4.6,7.0,'#5b6663',0),customer=makeWorker(-2.9,3.5,'#886c98',1.2);
const avatar=makeWorker(0,0,'#5d7890',0);avatar.root.visible=false;
const $=s=>document.querySelector(s), el={card:$('#infoCard'),location:$('#locationName'),step:$('#stepName'),kicker:$('#cardKicker'),title:$('#cardTitle'),text:$('#cardText'),metric:$('#cardMetric'),action:$('#flowAction'),choices:$('#sortChoices'),detail:$('#garmentDetail'),feedback:$('#feedback'),toast:$('#toast'),enter:$('#enterButton'),trace:$('#traceModal'),traceSelect:$('#traceSelect'),traceDetails:$('#traceDetails'),mode:$('#modeSelect'),map:$('#minimap'),view:$('#viewSelect')};
const stages={
 store:{loc:'TIENDA H&M',step:'01 · RECEPCIÓN EN TIENDA',title:'Recibe y registra las prendas',kicker:'PUNTO DE RECEPCIÓN',text:'Toma una muestra con E. Llévala al punto verde de recepción y pulsa E para registrarla y generar su código único.'},
 acopio:{loc:'PUNTO DE ACOPIO',step:'02 · ACOPIO',title:'Consolida el lote',kicker:'PESAJE E IDENTIFICACIÓN',text:'Verifica que todas las prendas estén registradas y que el lote quepa en el camión. Pulsa E para cargar.'},
 transport:{loc:'RUTA A LA PLANTA',step:'03 · TRASLADO',title:'Transporta el lote',kicker:'TRANSPORTE DE RETORNO',text:'Mantén W para avanzar y S para retroceder por la ruta marcada.'},
 receiving:{loc:'PLANTA · RECEPCIÓN',step:'04 · RECEPCIÓN',title:'Verifica la entrega',kicker:'CONTROL DE INGRESO',text:'Descarga el lote en recepción. La cinta alimentará las prendas de una en una.'},
 sort:{loc:'PLANTA · CLASIFICACIÓN',step:'05 · INSPECCIÓN',title:'Inspecciona y decide',kicker:'CLASIFICACIÓN TEXTIL',text:'Pulsa E para inspeccionar la prenda detenida en la cinta. Selecciona un destino con 1–4, los botones o las cajas 3D.'},
 routes:{loc:'PLANTA · DESTINOS',step:'06 · ACOPIOS',title:'Cuatro destinos posibles',kicker:'ECONOMÍA CIRCULAR',text:'Conoce qué sucede con los textiles después de clasificarlos. Las cifras son referencias reportadas de 2025, no proporciones de este lote.'},
 done:{loc:'PLANTA · DESTINOS',step:'06 · FINALIZADO',title:'Recorrido completado',kicker:'LOTE ENTREGADO',text:'Todas las prendas llegaron a su acopio sin duplicación. Consulta la trazabilidad individual o inicia otro recorrido.'}
};
const poses={store:[-7.2,3.1,-7.2,4.75],acopio:[1.0,4.6,3.35,6.45],transport:[4.5,3.7,6.4,4.9],receiving:[8,4.35,8.05,1.62],sort:[11,3.15,11,0],routes:[14.7,3.5,17.1,0],done:[14.7,3.5,17.1,0]};
const routeNames=Object.fromEntries(ROUTES.map(r=>[r.id,r.title]));
const player=new THREE.Vector3(-7.2,1.68,3.1),forward=new THREE.Vector3(),right=new THREE.Vector3();
let yaw=0,pitch=0,view='first',active=false,keys={},run=null,stage='store',time=0,truckProgress=0,feed=null,inspectionReady=false,feedback='',autoAt=0,refresh=0,modalOpen=false;
const clock=new THREE.Clock();
function lookToward(x,z){yaw=Math.atan2(-(x-player.x),-(z-player.z));pitch=0;}
function teleport(id){const p=poses[id]||poses.store;player.set(p[0],1.68,p[1]);lookToward(p[2],p[3]);}
function setStage(id,move=false){if(!stages[id])return;stage=id;if(move)teleport(id);const s=stages[id];el.location.textContent=s.loc;el.step.textContent=s.step;el.kicker.textContent=s.kicker;el.title.textContent=s.title;el.text.textContent=s.text;document.querySelectorAll('.stage').forEach(b=>b.classList.toggle('active',b.dataset.stage===(id==='done'?'routes':id)));updateUI();}
function toast(text){el.toast.textContent=text;el.toast.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.toast.classList.remove('show'),2800);}
const unlock=()=>{if(document.pointerLockElement)document.exitPointerLock();};
function clearChildren(group){while(group.children.length)group.remove(group.children[0]);}
function configFromUI(){return {quantity:$('#quantity').value,capacity:$('#capacity').value,workers:$('#workers').value,travel:$('#travel').value,mode:el.mode.value};}
function reset(config){
  const next=new LogisticsRun(config);unlock();keys={};active=false;view='first';el.view.value='first';
  storeGarments.forEach(entry=>entry.mesh.removeFromParent());storeGarments=[];
  sortBaskets.forEach(b=>{clearChildren(b.root);b.root.position.set(b.x,.85,b.z);b.items=[];b.moving=null;b.stored=0;b.cart=null;});
  clearChildren(collectionBundle);clearChildren(truckCargo);truckCargo.visible=false;collectionBundle.visible=false;
  sortingTasks.forEach(t=>{t.item=null;t.basket=null;t.worker.root.position.copy(t.worker.station);t.worker.root.rotation.y=0;});
  run=next;time=0;truckProgress=0;feed=null;inspectionReady=false;feedback='';autoAt=0;
  run.items.forEach((item,i)=>{const p=slots[i],mesh=garment(p.x,p.y,p.z,item.color,STORE_GARMENT_SCALE,item.variant,item.type);mesh.name=item.id;storeGarments.push({id:item.id,mesh,origin:p.clone()});});
  pedestals.forEach((m,i)=>m.visible=i<run.count);sampleSigns.forEach((m,i)=>m.visible=i<run.count);
  // Wrapped packages are visual proxies of the same lot, not additional records.
  run.items.forEach((item,i)=>{const a=truckBox(collectionBundle,-.68+(i%4)*.45,.72+Math.floor(i/4)*.22,0,.40,.19,.64,item.color);a.visible=false;truckBox(truckCargo,-.55+(i%4)*.34,.12+Math.floor(i/4)*.18,0,.29,.15,.68,item.color);});
  workers.forEach((w,i)=>w.root.visible=i<run.config.workers);truck.position.set(2.25,0,4.9);truck.rotation.y=0;el.card.classList.remove('closed');
  refreshTraceOptions();
  setStage('store',true);el.enter.classList.remove('hidden');el.enter.textContent=run.config.mode==='auto'?'▶ Iniciar exposición':'▶ Entrar al recorrido';updateUI();
}
const entryFor=id=>storeGarments.find(e=>e.id===id);
const distance=(x,z)=>Math.hypot(player.x-x,player.z-z);
function nearItem(){return storeGarments.filter(e=>run.find(e.id).status==='store').sort((a,b)=>distance(a.origin.x,a.origin.z)-distance(b.origin.x,b.origin.z))[0];}
function beltItem(){return run.items.find(i=>i.status==='belt');}
function statusText(){if(run.phase==='store')return `Prendas recibidas: ${run.registered.length}/${run.count}. ${run.lastReceived?`Último código: ${run.lastReceived}.`:'Aún no se han generado códigos.'}`;if(run.phase==='acopio')return `Lote: ${run.count} prendas · peso supuesto: ${run.items.reduce((s,i)=>s+i.weight,0).toFixed(2)} kg · capacidad didáctica: ${run.config.capacity} prendas.`;if(run.phase==='transport')return 'Camión en tránsito. Mantén W o usa el control táctil ↑.';if(run.phase==='receiving')return `Lote recibido: ${run.count} prendas. Pulsa E para verificar y descargar.`;if(run.phase==='sort')return run.assigned===run.count?'Clasificación completa. Los operarios trasladan las cajas a los acopios.':`Prendas asignadas: ${run.assigned}/${run.count}. La cinta se detiene para inspección.`;return `Lote entregado: ${run.stored}/${run.count} prendas únicas. Consulta el registro de cada una.`;}
function updateUI(){if(!run)return;el.metric.textContent=statusText();let action='';const nearby=nearItem(),item=beltItem();
  if(run.phase==='store'){if(run.carry&&distance(-1.6,2.2)<2.8)action='Recibir y generar código · E';else if(!run.carry&&nearby&&distance(nearby.origin.x,nearby.origin.z)<2.8)action=`Tomar muestra · E`;}
  else if(run.phase==='acopio'&&distance(3.35,6.45)<4.8)action='Cargar camión · E';
  else if(run.phase==='receiving'&&distance(8.05,1.62)<4.4)action='Verificar y descargar · E';
  else if(run.phase==='sort'&&item&&inspectionReady&&distance(11,0)<5.3&&!item.inspected)action='Inspeccionar prenda · E';
  const inspected=Boolean(item&&item.inspected&&inspectionReady&&distance(11,0)<5.3&&run.phase==='sort');
  el.action.textContent=action;el.action.classList.toggle('hidden',!action||run.config.mode==='auto');
  el.choices.classList.toggle('hidden',!inspected||run.config.mode==='auto');el.detail.classList.toggle('hidden',!inspected);
  if(inspected){$('#garmentId').textContent=`${item.code} · ${item.name}`;$('#garmentMaterial').textContent=item.material;$('#garmentCondition').textContent=item.condition;}
  el.feedback.textContent=feedback;el.feedback.classList.toggle('hidden',!feedback);
  document.querySelectorAll('.stage').forEach(b=>{let allowed=run.phase==='done'||b.dataset.stage===run.phase;b.disabled=run.config.mode==='auto'||run.phase==='transport'||(run.config.mode==='guided'&&!allowed);});
  if(!el.trace.classList.contains('hidden'))renderTrace();
}
function interact(force=false){if(!run||(!active&&!force))return;const nearby=nearItem(),phase=run.phase;
  if(phase==='store'&&!run.carry&&nearby&&(force||distance(nearby.origin.x,nearby.origin.z)<2.8)){run.pickup(nearby.id,time);nearby.mesh.scale.setScalar(.3);toast('Prenda sin código. Llévala al punto verde de recepción.');}
  else if(phase==='store'&&run.carry&&(force||distance(-1.6,2.2)<2.8)){const entry=entryFor(run.carry),item=run.find(run.carry);if(!run.deposit(time))return;entry.mesh.name=item.code;entry.mesh.userData.traceCode=item.code;entry.mesh.visible=false;const index=run.items.findIndex(i=>i.id===entry.id);sampleSigns[index].visible=false;collectionBundle.children[index].visible=true;collectionBundle.visible=true;refreshTraceOptions(item.code);toast(`Recepción confirmada · Código generado: ${item.code}`);soundCue(650);if(run.phase==='acopio')setStage('acopio',true);}
  else if(phase==='acopio'&&(force||distance(3.35,6.45)<4.8)){run.load(time);collectionBundle.visible=false;truckCargo.visible=true;truckProgress=0;setStage('transport');toast('Lote cargado. Avanza por la ruta.');}
  else if(phase==='receiving'&&(force||distance(8.05,1.62)<4.4)){run.receive(time);truckCargo.visible=false;setStage('sort',true);toast('Recepción verificada. Espera la primera prenda.');}
  else if(phase==='sort'&&inspectionReady&&(force||distance(11,0)<5.3)){const item=beltItem();if(item){run.inspect(item.id,time);feedback='';if(!force)unlock();toast('Revisa el estado y la composición antes de seleccionar el destino.');}}
  else if(!force)toast('Acércate al punto de interacción de la etapa actual.');updateUI();
}
function freeTask(){return sortingTasks.slice(0,run.config.workers).find(t=>!t.item&&!sortBaskets.some(b=>b.moving?.task===t));}
function classify(route,force=false){if(!run||(!active&&!force))return;const item=beltItem();if(run.phase!=='sort'||!item||!inspectionReady||!item.inspected||(!force&&distance(11,0)>=5.3)){toast('Inspecciona la prenda en la cinta primero.');return;}
  const basket=sortBaskets.find(b=>b.route.id===route);if(!basket)return;
  if(basket.moving||basket.items.length>=3){toast('Espera a que la caja vuelva del acopio.');return;}const task=freeTask();if(!task){toast('Los operarios están ocupados. Espera un momento.');return;}
  const result=run.classify(item.id,route,time);feedback=result.reason;if(!result.ok){toast('Revisa tu selección. La prenda sigue en inspección.');updateUI();return;}
  const entry=entryFor(item.id);task.item=entry;task.basket=basket;task.start=time;task.source=entry.mesh.position.clone();task.path=[task.worker.root.position.clone(),new THREE.Vector3(11,0,1.65),new THREE.Vector3(15.4,0,1.65),new THREE.Vector3(15.6,0,basket.z)];basket.items.push(entry);feed=null;inspectionReady=false;autoAt=time+1;toast(`${item.code}: ${routeNames[route]}. ${result.reason}`);soundCue(520);updateUI();
}
function moveOnPath(root,path,progress){const t=Math.max(0,Math.min(.99999,progress))*(path.length-1),index=Math.floor(t),a=path[index],b=path[index+1];root.position.lerpVectors(a,b,t-index);root.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);}
function beginTransfer(basket,task){
  basket.cart=new THREE.Group();basket.root.add(basket.cart);
  truckBox(basket.cart,0,-.22,0,1.55,.16,1.1,'metal');
  for(const x of [-.72,.72])truckBox(basket.cart,x,.02,0,.10,.40,1.1,basket.route.color);
  for(const z of [-.50,.50])truckBox(basket.cart,0,.02,z,1.55,.40,.10,basket.route.color);
  basket.moving={task,start:time,origin:basket.root.position.clone(),target:new THREE.Vector3(20.1,.43,basket.z)};}
function updateOperations(dt){
 if(run.phase==='transport'){
   if(run.config.mode==='auto'||keys.KeyW||keys.ArrowUp)truckProgress=Math.min(1,truckProgress+dt/run.config.travel);
   if(run.config.mode!=='auto'&&(keys.KeyS||keys.ArrowDown))truckProgress=Math.max(0,truckProgress-dt/run.config.travel);
   const p=truckPath.getPointAt(truckProgress),t=truckPath.getTangentAt(truckProgress);truck.position.copy(p);truck.rotation.y=Math.atan2(-t.z,t.x);
   if(truckProgress>=1){run.arrive(time);setStage('receiving',true);toast('Llegada a planta. Verifica y descarga el lote.');autoAt=time+1;}
 }
 if(run.carry){const e=entryFor(run.carry);forward.set(-Math.sin(yaw),0,-Math.cos(yaw));e.mesh.position.copy(player).addScaledVector(forward,.85);e.mesh.position.y=1.03;e.mesh.rotation.y=yaw;e.mesh.visible=true;}
 if(run.phase==='sort'){
   if(!feed&&!beltItem()){const next=run.items.find(i=>i.status==='queued');if(next){run.feed(next.id,time);const entry=entryFor(next.id);entry.mesh.visible=true;entry.mesh.rotation.set(0,0,0);entry.mesh.scale.setScalar(.55);feed={entry,start:time};inspectionReady=false;}}
   if(feed&&!inspectionReady){const t=Math.min(1,(time-feed.start)/2.7);const m=feed.entry.mesh;if(t<.55)m.position.set(8.05,1.48,2.55-t/.55*2.35);else m.position.set(8.05+(t-.55)/.45*2.95,1.48,.2);if(t>=1){inspectionReady=true;autoAt=time+.8;}}
 }
 for(const task of sortingTasks){if(!task.item)continue;const t=Math.min(1,(time-task.start)/3.4),m=task.item.mesh,w=task.worker;moveOnPath(w.root,task.path,t);if(t<1/3)m.position.copy(task.source);else{m.position.copy(w.root.position);m.position.y=1.52;m.position.x+=.32;m.rotation.y=w.root.rotation.y;}w.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(time*10+i*Math.PI)*.32);w.arms.forEach(a=>a.rotation.x=t>1/3?-.9:0);
   if(t>=1){const basket=task.basket,index=basket.items.indexOf(task.item);basket.root.add(m);m.position.set(-.48+index*.48,.34,0);m.rotation.set(0,0,0);m.scale.setScalar(.38);run.bin(task.item.id,time);task.item=null;task.basket=null;w.legs.forEach(l=>l.rotation.x=0);w.arms.forEach(a=>a.rotation.x=0);}
 }
 for(const basket of sortBaskets){const movement=basket.moving;if(!movement)continue;const t=Math.min(1,(time-movement.start)/2.7),ease=t*t*(3-2*t),w=movement.task.worker;basket.root.position.lerpVectors(movement.origin,movement.target,ease);w.root.position.set(basket.root.position.x-.7,0,basket.root.position.z+1.05);w.root.rotation.y=Math.PI/2;w.legs.forEach((l,i)=>l.rotation.x=Math.sin(time*9+i*Math.PI)*.3);w.arms.forEach(a=>a.rotation.x=-.75);
   if(t>=1){for(const e of basket.items){scene.attach(e.mesh);const index=basket.stored++;e.mesh.position.set(19.35+(index%3)*.68,.57+Math.floor(index/3)*.24,basket.z);e.mesh.rotation.set(-Math.PI/2,0,0);run.store(e.id,time);}basket.items=[];if(basket.cart){basket.cart.removeFromParent();basket.cart=null;}basket.root.position.set(basket.x,.85,basket.z);basket.moving=null;w.legs.forEach(l=>l.rotation.x=0);w.arms.forEach(a=>a.rotation.x=0);toast(`Acopio de ${basket.route.title}: lote recibido.`);if(run.phase==='done'){setStage('done',true);toast('Recorrido completado: todas las prendas tienen destino final.');}}
 }
 if(run.phase==='sort'){for(const b of sortBaskets){if(b.moving||!b.items.length||b.items.some(e=>run.find(e.id).status!=='bin'))continue;if(b.items.length>=3||run.assigned===run.count){const task=freeTask();if(task)beginTransfer(b,task);}}}
}
// Navigation and camera modes. Pointer lock is optional: mouse drag and touch also work.
const wallColliders=[[-12.18,-11.82,-8,8],[-12,2,-8.18,-7.82],[1.82,2.18,-8,-2.10],[1.82,2.18,2.10,4.0],[1.82,2.18,7.0,8],[5.32,5.68,-9,-2.30],[5.32,5.68,2.30,4.0],[5.32,5.68,7.0,9],[5.5,22.5,-9.18,-8.82],[22.32,22.68,-9,9],[7.25,14.75,-1.18,1.18],[7.05,9.05,.05,3.22],[-2.35,-.85,1.52,2.88],...sortBaskets.map(b=>[b.x-1.1,b.x+1.1,b.z-.95,b.z+.95])];
function collision(x,z){if(x< -11.45||x>21.45||z< -8.15||z>8.15)return true;return wallColliders.some(([x1,x2,z1,z2])=>Math.hypot(x-Math.max(x1,Math.min(x2,x)),z-Math.max(z1,Math.min(z2,z)))<.32);}
function move(dx,dz){if(!collision(player.x+dx,player.z))player.x+=dx;if(!collision(player.x,player.z+dz))player.z+=dz;}
function updatePlayer(dt){if(!active||modalOpen||run.config.mode==='auto'||run.phase==='transport')return;let f=Number(Boolean(keys.KeyW||keys.ArrowUp))-Number(Boolean(keys.KeyS||keys.ArrowDown)),s=Number(Boolean(keys.KeyD||keys.ArrowRight))-Number(Boolean(keys.KeyA||keys.ArrowLeft));if(!f&&!s)return;const speed=4.4*dt/Math.hypot(f,s);const dir=view==='aerial'?0:yaw;forward.set(-Math.sin(dir),0,-Math.cos(dir));right.set(Math.cos(dir),0,-Math.sin(dir));move((forward.x*f+right.x*s)*speed,(forward.z*f+right.z*s)*speed);}
function updateCamera(){
 avatar.root.visible=active&&view!=='first'&&run.phase!=='transport';avatar.root.position.set(player.x,0,player.z);avatar.root.rotation.y=yaw+Math.PI;
 if(run.phase==='transport'){camera.position.set(truck.position.x-3.3,3.7,truck.position.z+2.1);camera.lookAt(truck.position.x,.8,truck.position.z);return;}
 forward.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
 if(view==='aerial'){camera.position.set(5,28,23);camera.lookAt(5,0,0);}
 else if(view==='third'){camera.position.copy(player).addScaledVector(forward,-3.5);camera.position.y=3.2;camera.lookAt(player.x+forward.x*1.6,1.45,player.z+forward.z*1.6);}
 else{camera.position.copy(player);camera.lookAt(player.clone().add(forward));}
}
function stepAuto(){if(!active||run.config.mode!=='auto'||modalOpen||time<autoAt)return;autoAt=time+.9;
 if(run.phase==='store'){if(run.carry){player.set(-3.1,1.68,2.2);lookToward(-1.6,2.2);}else{const next=nearItem();if(next){player.set(next.origin.x,1.68,next.origin.z-1.3);lookToward(next.origin.x,next.origin.z);}}interact(true);}
 else if(run.phase==='acopio'||run.phase==='receiving')interact(true);
 else if(run.phase==='sort'&&inspectionReady){const item=beltItem();if(item){if(!item.inspected)interact(true);else if(freeTask()&&!sortBaskets.find(b=>b.route.id===item.route).moving&&sortBaskets.find(b=>b.route.id===item.route).items.length<3)classify(item.route,true);}}
}
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),canvas=renderer.domElement,binTargets=scene.children.filter(o=>o.userData.route);
function click3D(e){if(!active||run.config.mode==='auto')return;const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);if(document.pointerLockElement===canvas)pointer.set(0,0);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(binTargets,false)[0];if(hit){const route=hit.object.userData.route;if(run.phase==='sort'&&beltItem()&&beltItem().inspected)classify(route);else{const item=ROUTES.find(r=>r.id===route);toast(`${item.title}: ${item.explanation} Referencia 2025: ${item.share}.`);}}}
let drag=null;
canvas.addEventListener('pointerdown',e=>{if(!active||modalOpen||run.config.mode==='auto'||document.pointerLockElement===canvas)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||view==='aerial')return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(Math.abs(dx)+Math.abs(dy)>1)drag.moved=true;yaw-=dx*.004;pitch=Math.max(-1.15,Math.min(1.15,pitch-dy*.004));});
canvas.addEventListener('pointerup',e=>{if(drag&&!drag.moved)click3D(e);drag=null;});canvas.addEventListener('pointercancel',()=>drag=null);
canvas.addEventListener('click',e=>{if(document.pointerLockElement===canvas)click3D(e);});
document.addEventListener('mousemove',e=>{if(active&&document.pointerLockElement===canvas&&view!=='aerial'&&run.config.mode!=='auto'){yaw-=e.movementX*.0023;pitch=Math.max(-1.15,Math.min(1.15,pitch-e.movementY*.0023));}});
function lock(){if(view==='aerial'||run.config.mode==='auto')return;try{const p=canvas.requestPointerLock?.();p?.catch(()=>toast('Usa el mouse arrastrando la escena.'));}catch{toast('Usa el mouse arrastrando la escena.');}}
$('#lockButton').addEventListener('click',lock);
el.enter.addEventListener('click',()=>{active=true;autoAt=time;el.enter.classList.add('hidden');toast(run.config.mode==='auto'?'Exposición automática iniciada.':'WASD para caminar; arrastra para mirar o activa el cursor 3D.');});
const inputFocus=()=>['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName);
addEventListener('keydown',e=>{if(!active||modalOpen||inputFocus())return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();keys[e.code]=true;if(e.repeat||run.config.mode==='auto')return;if(e.code==='KeyE')interact();const n=Number(e.code.slice(-1));if((e.code.startsWith('Digit')||e.code.startsWith('Numpad'))&&n>=1&&n<=4)classify(ROUTES[n-1].id);});
addEventListener('keyup',e=>{keys[e.code]=false;});addEventListener('blur',()=>keys={});
document.querySelectorAll('[data-move]').forEach(b=>{const key=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[key]=true;});for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,()=>keys[key]=false);});
$('#touchInteract').addEventListener('click',()=>interact());el.action.addEventListener('click',()=>interact());document.querySelectorAll('[data-sort]').forEach(b=>b.addEventListener('click',()=>classify(b.dataset.sort)));
el.view.addEventListener('change',()=>{view=el.view.value;el.view.blur();if(view==='aerial')unlock();});
$('#closeInfo').addEventListener('click',()=>el.card.classList.add('closed'));$('#soundlessHelp').addEventListener('click',()=>{el.card.classList.toggle('closed');toast('WASD · E · 1–4 · arrastrar para mirar · ESC libera el cursor.');});
document.querySelectorAll('.stage').forEach(b=>b.addEventListener('click',()=>{if(b.disabled)return;setStage(b.dataset.stage,true);el.card.classList.remove('closed');if(run.config.mode==='free')toast('Exploración libre: la visita no modifica el estado del lote.');}));
function openModal(id){unlock();keys={};modalOpen=true;$(id).classList.remove('hidden');}
function closeModal(id){$(id).classList.add('hidden');modalOpen=false;keys={};}
$('#sourceButton').addEventListener('click',()=>openModal('#sourcesModal'));$('#closeSources').addEventListener('click',()=>closeModal('#sourcesModal'));
$('#settingsButton').addEventListener('click',()=>{ $('#configError').textContent='';openModal('#settingsModal'); });$('#closeSettings').addEventListener('click',()=>closeModal('#settingsModal'));
$('#startConfig').addEventListener('click',()=>{try{reset(configFromUI());closeModal('#settingsModal');}catch(e){$('#configError').textContent=e.message;}});
$('#resetButton').addEventListener('click',()=>{reset(run.config);});
$('#traceButton').addEventListener('click',()=>{openModal('#traceModal');renderTrace();});$('#closeTrace').addEventListener('click',()=>closeModal('#traceModal'));el.traceSelect.addEventListener('change',renderTrace);
function refreshTraceOptions(preferred){const selected=preferred||el.traceSelect.value;const items=run?.registered||[];el.traceSelect.replaceChildren(...items.map(i=>{const option=document.createElement('option');option.value=i.code;option.textContent=`${i.code} · ${i.name}`;return option;}));el.traceSelect.disabled=!items.length;if(!items.length){const option=document.createElement('option');option.value='';option.textContent='Sin prendas registradas';el.traceSelect.append(option);}else if(items.some(i=>i.code===selected))el.traceSelect.value=selected;else el.traceSelect.value=items[0].code;renderTrace();}
function renderTrace(){const item=run?.findByCode(el.traceSelect.value);if(!item){const empty=document.createElement('p');empty.textContent='Los códigos aparecen aquí al confirmar la recepción de cada prenda en tienda.';el.traceDetails.replaceChildren(empty);return;}const header=document.createElement('p');header.textContent=`${item.code} · ${item.name} · ${item.material}. Destino: ${routeNames[item.destination]||'Pendiente'}.`;const list=document.createElement('ol');for(const h of item.history){const li=document.createElement('li');li.textContent=`${Math.floor(h.time/60)}:${String(h.time%60).padStart(2,'0')} · ${h.event}`;list.append(li);}el.traceDetails.replaceChildren(header,list);}
// Optional procedural sound cues. No external media, autoplay, or audio files.
let audio=null,sound=false;
$('#soundToggle').addEventListener('click',async()=>{sound=!sound;if(sound){try{audio??=new (window.AudioContext||window.webkitAudioContext)();await audio.resume();}catch{sound=false;}}$('#soundToggle').textContent=sound?'Sonido: sí':'Sonido: no';if(sound)soundCue(420);});
function soundCue(freq){if(!sound||!audio)return;const osc=audio.createOscillator(),gain=audio.createGain();osc.frequency.value=freq;osc.type='sine';gain.gain.setValueAtTime(.035,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.16);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.17);}
// Schematic floor plan and live player/camion positions, not a geographic map.
const mapCtx=el.map.getContext('2d');function drawMap(){const w=el.map.width,h=el.map.height,c=mapCtx,X=x=>(x+12)/35*w,Z=z=>(z+9)/18*h;c.clearRect(0,0,w,h);c.fillStyle='#f5f3ef';c.fillRect(0,0,w,h);const rect=(x,z,width,depth,color)=>{c.fillStyle=color;c.fillRect(X(x),Z(z),width/35*w,depth/18*h);};rect(-12,-8,14,16,'#e2dcd0');rect(2,-2,3.5,4,'#d6d4c8');rect(5.5,-9,17,18,'#c9d0c5');rect(2,4.1,5.5,1.8,'#666d65');rect(7.4,-1.1,7.2,2.2,'#434c45');for(const b of sortBaskets)rect(b.x-1,b.z-.8,2,1.6,{green:'#64845c',yellow:'#d2a74b',blue:'#537f9c',gray:'#777b77'}[b.route.color]);c.fillStyle='#30352f';c.font='bold 12px Arial';c.fillText('TIENDA',X(-11),Z(-6));c.fillText('PLANTA',X(7),Z(-6));const dot=(x,z,color,r)=>{c.beginPath();c.arc(X(x),Z(z),r,0,Math.PI*2);c.fillStyle=color;c.fill();};dot(truck.position.x,truck.position.z,'#385a83',4);dot(player.x,player.z,'#df1028',5);}
function idleWorker(w,t){w.arms.forEach((arm,i)=>arm.rotation.x=.08+Math.sin(t*2+w.phase+i)*.09);}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);if(active&&!modalOpen){time+=dt;updatePlayer(dt);stepAuto();updateOperations(dt);idleWorker(clerk,time);idleWorker(customer,time);}updateCamera();refresh+=dt;if(refresh>.15){refresh=0;updateUI();drawMap();}renderer.render(scene,camera);}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
reset(configFromUI());animate();
