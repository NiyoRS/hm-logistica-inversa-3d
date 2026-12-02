// Modelo didactico independiente de Three.js. Sin KPIs ni contingencias.
export const ROUTES = Object.freeze([
  {id:'resale',title:'Reventa',share:'63%',color:'green',explanation:'Prendas aptas para comercializarse y usarse de nuevo.'},
  {id:'reuse',title:'Reaprovechamiento',share:'24%',color:'yellow',explanation:'Materiales destinados a otros usos, como paños o aislamiento.'},
  {id:'recycle',title:'Reciclaje textil a textil',share:'3%',color:'blue',explanation:'Material compatible con la recuperación de fibras textiles.'},
  {id:'residual',title:'Gestión de residuos',share:'≈10%',color:'gray',explanation:'Material fuera de las rutas anteriores; su tratamiento depende de la instalación.'}
]);
export const CATALOG = Object.freeze([
  {name:'Polo en buen estado',type:'shirt',color:'green',variant:'wearable',material:'Algodón 100%',condition:'Limpio, sin roturas ni manchas; apto para segunda mano.',route:'resale',weight:.25,reason:'Puede volver a comercializarse sin tratamiento adicional.'},
  {name:'Pantalón desgastado',type:'pants',color:'yellow',variant:'patched',material:'Mezcla de fibras',condition:'Desgaste importante; no apto para reventa, pero el tejido sirve para paños.',route:'reuse',weight:.45,reason:'Se aprovecha el tejido para otros productos.'},
  {name:'Camiseta rota',type:'shirt',color:'blue',variant:'scrap',material:'Algodón 100%',condition:'Roturas extensas; fibra compatible con el proceso de recuperación supuesto.',route:'recycle',weight:.22,reason:'La fibra se puede recuperar en la instalación simulada.'},
  {name:'Casaca contaminada',type:'jacket',color:'gray',variant:'scrap',material:'Mezcla de fibras y recubrimiento',condition:'Contaminación irreversible, incompatible con los tratamientos de esta maqueta.',route:'residual',weight:.65,reason:'No es apta para las rutas de aprovechamiento disponibles en el ejercicio.'}
]);
export function normalizeConfig(raw={}) {
  const oneOf=(x,allowed,fallback)=>allowed.includes(Number(x))?Number(x):fallback;
  const quantity=oneOf(raw.quantity,[4,8,12],4);
  const capacity=oneOf(raw.capacity,[4,8,12],12);
  if(quantity>capacity) throw new Error('La capacidad debe cubrir el lote completo: esta maqueta representa un solo viaje.');
  return {quantity,capacity,workers:oneOf(raw.workers,[1,2],2),travel:oneOf(raw.travel,[5,8,12],8),mode:['guided','free','auto'].includes(raw.mode)?raw.mode:'guided'};
}
export class LogisticsRun {
  constructor(config={}) {
    this.config=normalizeConfig(config);this.phase='store';this.carry=null;this.nextReceipt=1;this.lastReceived=null;
    this.items=Array.from({length:this.config.quantity},(_,i)=>({...CATALOG[i%CATALOG.length],id:`sample-${i+1}`,code:null,registeredAt:null,status:'store',inspected:false,destination:null,history:[]}));
  }
  get count(){return this.items.length;}
  get registered(){return this.items.filter(i=>i.code!==null).sort((a,b)=>a.code.localeCompare(b.code));}
  findByCode(code){return code?this.registered.find(i=>i.code===code):undefined;}
  get deposited(){return this.items.filter(i=>i.status!=='store'&&i.status!=='carried').length;}
  get assigned(){return this.items.filter(i=>i.destination!==null).length;}
  get stored(){return this.items.filter(i=>i.status==='stored').length;}
  find(id){return this.items.find(i=>i.id===id);}
  mark(item,status,event,time){item.status=status;item.history.push({event,time:Math.max(0,Math.round(time||0))});}
  pickup(id,t){const item=this.find(id);if(this.phase!=='store'||this.carry||item?.status!=='store')return false;this.carry=id;item.status='carried';return true;}
  deposit(t){const item=this.find(this.carry);if(this.phase!=='store'||!item||item.status!=='carried'||item.code!==null)return false;item.code=`HM-${String(this.nextReceipt++).padStart(3,'0')}`;item.registeredAt=Math.max(0,Math.round(t||0));this.mark(item,'deposited','Recepción en tienda H&M: código de trazabilidad generado',item.registeredAt);this.lastReceived=item.code;this.carry=null;if(this.deposited===this.count)this.phase='acopio';return true;}
  load(t){if(this.phase!=='acopio'||this.deposited!==this.count)return false;for(const item of this.items)this.mark(item,'truck','Cargada en el camión',t);this.phase='transport';return true;}
  arrive(t){if(this.phase!=='transport')return false;for(const item of this.items)this.mark(item,'arrived','Llegada a planta',t);this.phase='receiving';return true;}
  receive(t){if(this.phase!=='receiving')return false;for(const item of this.items)this.mark(item,'queued','Recepción verificada; en espera de inspección',t);this.phase='sort';return true;}
  feed(id,t){const item=this.find(id);if(this.phase!=='sort'||item?.status!=='queued'||this.items.some(i=>i.status==='belt'))return false;this.mark(item,'belt','En cinta de inspección',t);return true;}
  inspect(id,t){const item=this.find(id);if(item?.status!=='belt')return false;if(!item.inspected){item.inspected=true;item.history.push({event:'Inspección de estado y composición',time:Math.round(t||0)});}return true;}
  classify(id,route,t){const item=this.find(id);if(this.phase!=='sort'||item?.status!=='belt'||!item.inspected)return {ok:false,reason:'Inspecciona primero la prenda.'};if(!ROUTES.some(r=>r.id===route))return {ok:false,reason:'Selecciona una ruta válida.'};if(item.route!==route){item.history.push({event:'Selección revisada; se requiere corregir el destino',time:Math.round(t||0)});return {ok:false,reason:'Ese destino no es compatible con el caso. Revisa el estado y el material.'};}item.destination=route;this.mark(item,'assigned',`Clasificada: ${ROUTES.find(r=>r.id===route).title}`,t);return {ok:true,reason:item.reason};}
  bin(id,t){const item=this.find(id);if(item?.status!=='assigned')return false;this.mark(item,'bin','Depositada en caja de clasificación',t);return true;}
  store(id,t){const item=this.find(id);if(item?.status!=='bin')return false;this.mark(item,'stored','Entregada a acopio de destino',t);if(this.stored===this.count)this.phase='done';return true;}
}
