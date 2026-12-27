'use strict';
/* ---------- GLB-Steckplätze ----------
   Jeder Platz hat ein prozedurales Modell als Rückfall. Zum Austauschen nur "url" setzen, z. B. 'assets/held.glb'.
   Maßstab: height/length in Metern wird automatisch angepasst. Vorn muss +Z sein, sonst "yaw" setzen (Bogenmaß).
   Drehpunkt: Füße bzw. Radunterkante auf y=0, Mitte bei x=z=0 (wird automatisch zentriert).
   clips: Namen der Animationen in der Datei. Schlägt das Laden fehl, bleibt das eingebaute Modell. */
const GLB_SLOTS={
  hero:   {url:null,height:1.84,yaw:0,clips:{idle:'Idle',walk:'Walk',run:'Run'}},
  cop:    {url:null,height:1.84,yaw:0,clips:{idle:'Idle',walk:'Walk',run:'Run'}},
  civ0:   {url:null,height:1.78,yaw:0,clips:{idle:'Idle',walk:'Walk',run:'Run'}},
  coupe:  {url:null,length:4.5,yaw:0},          // ohne Räder: die dreht das Spiel selbst
  palmA:  {url:null,height:9,yaw:0},
  palmB:  {url:null,height:14,yaw:0},
  pistol: {url:null,length:.2,yaw:0},
};
const SLOT={};
async function loadSlots(){const k=Object.keys(GLB_SLOTS).filter(k=>GLB_SLOTS[k].url);if(!k.length)return;let L;try{const m=await import('three/addons/loaders/GLTFLoader.js');L=new m.GLTFLoader()}catch(e){console.warn('GLTFLoader nicht verfügbar',e);return}
  await Promise.all(k.map(async n=>{const s=GLB_SLOTS[n];try{const g=await L.loadAsync(s.url);const o=g.scene;o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o),z=b.getSize(V3(0,0,0)),c=b.getCenter(V3(0,0,0));const f=s.height?s.height/z.y:s.length/Math.max(z.x,z.z);
      const w=new THREE.Group(),q=new THREE.Group();o.position.sub(V3(c.x,b.min.y,c.z));q.add(o);q.scale.setScalar(f);q.rotation.y=s.yaw||0;w.add(q);w.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});let skin=false;w.traverse(m=>{if(m.isSkinnedMesh)skin=true});SLOT[n]={w,anim:g.animations,skin,s}}catch(e){console.warn('GLB-Platz '+n+' bleibt prozedural:',e.message||e)}}))}
function cloneSlot(S){const c=S.w.clone(true);if(S.skin){const a={},b=[];S.w.traverse(o=>a[o.uuid]=1);const src=[],dst=[];S.w.traverse(o=>src.push(o));c.traverse(o=>dst.push(o));const map=new Map(src.map((o,i)=>[o,dst[i]]));dst.forEach((o,i)=>{if(o.isSkinnedMesh){const sk=src[i].skeleton;o.skeleton=new THREE.Skeleton(sk.bones.map(q=>map.get(q)),sk.boneInverses);o.bind(o.skeleton,src[i].bindMatrix)}})}return c}
function applyCharSlot(h){const S=SLOT[h.kind];if(!S)return;const m=cloneSlot(S);h.tilt.add(m);h.mesh.visible=false;h.slotModel=m;const mx=h.slotMixer=new THREE.AnimationMixer(m);const act={};for(const k in S.s.clips){const c=S.anim.find(a=>a.name.toLowerCase()===S.s.clips[k].toLowerCase());if(c){act[k]=mx.clipAction(c);act[k].play();act[k].setEffectiveWeight(0)}}
  h.slotUpdate=(dt,s)=>{const v=s.v||0,r=smooth(2.6,5.5,v),w=smooth(.1,1,v)*(1-r);act.idle&&act.idle.setEffectiveWeight(Math.max(0,1-w-r));act.walk&&act.walk.setEffectiveWeight(w);act.run&&act.run.setEffectiveWeight(r);mx.update(dt)}}
function applyCarSlot(c){const S=SLOT[c.key];if(!S)return;const m=cloneSlot(S);c.bod.add(m);c.slotModel=m;c.body.visible=c.glass.visible=c.lights.visible=false}
function applyGunSlot(g,k){const S=SLOT[k];if(!S)return;g.add(cloneSlot(S));g.material=new THREE.MeshBasicMaterial({visible:false})}
function applyWorldSlots(scene){for(const k of['palmA','palmB']){const S=SLOT[k];if(!S)continue;const old=World['slot_'+k];old.forEach(l=>{const s=new Set();l.forEach(e=>e&&s.add(e[0]));s.forEach(m=>scene.remove(m))});S.w.updateMatrixWorld(true);World['slot_'+k]=[];S.w.traverse(m=>{if(m.isMesh){const g=m.geometry.clone().applyMatrix4(m.matrixWorld);World['slot_'+k].push(World.put(g,m.material,World.inst[k],e=>e.m))}})}}
