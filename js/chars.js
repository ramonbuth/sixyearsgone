'use strict';
// ---------- Figuren: weich gewichtete Körper aus Ringen, ein Mesh pro Figur ----------
const B={hip:0,sp:1,ch:2,hd:3,aL:4,fL:5,aR:6,fR:7,tL:8,sL:9,kL:10,tR:11,sR:12,kR:13};
const BONES=[[-1,0,.98,0],[0,0,.14,0],[1,0,.20,0],[2,0,.22,0],[2,.2,.13,0],[4,0,-.29,0],[2,-.2,.13,0],[6,0,-.29,0],[0,.1,-.05,0],[8,0,-.43,0],[9,0,-.41,0],[0,-.1,-.05,0],[11,0,-.43,0],[12,0,-.41,0]];
const SK=[0xf0c4a0,0xd99a6c,0xb87848,0x8a5230,0x5e3820,0xe8b088];
const OUTFITS={
  hero:{hero:1,build:1.16,skin:0xc98658,shirt:0xb9b6b0,pants:0x55513c,legs:'short',top:'tank',hat:'cap',hatC:0xb8322c,hatC2:0xd8d2c4,hair:0x2a1a12,beard:0},
  cop:{build:1.08,skin:SK[1],shirt:0x1d2850,pants:0x151a30,top:'uni',hat:'cop'},
  cop2:{build:1.05,skin:SK[3],shirt:0x1d2850,pants:0x151a30,top:'uni',hat:'cop',stache:1},
  marisol:{fem:1,skin:SK[1],shirt:0xff6a9a,pants:0x3a5a90,top:'tank',hairStyle:'long',hair:0x1a1010},
  otero:{build:1.12,skin:SK[2],shirt:0xf2f0e8,pants:0xf2f0e8,top:'suit',tie:0x20b0a8,hat:'straw',stache:1,hair:0x9a9a9a},
  thug:{build:1.12,skin:SK[3],shirt:0x7a2fa0,pants:0x202026,top:'tank',shades:1,hairStyle:'bald',beard:1},
  thug2:{build:1.1,skin:SK[1],shirt:0x20a090,pants:0xd8d0c0,top:'tee',shades:1,hair:0x101010,stache:1},
};
const CIVS=[{skin:SK[0],shirt:0xb88a8a,pants:0xf4efe4,top:'tee',hair:0x6a4020},{skin:SK[2],shirt:0x4a7a78,pants:0xd8c090,legs:'short',top:'tee',shades:1},{skin:SK[4],shirt:0xb8963c,pants:0x2a4a8a,top:'tee',hairStyle:'afro',hair:0x120c0a},{skin:SK[1],shirt:0xf6f4ec,pants:0xe8e2d4,top:'suit',tie:0xff5a8a,hair:0x201410},{skin:SK[5],shirt:0x6aa8ff,pants:0xffffff,legs:'short',top:'tee',hat:'cap',hatC:0x2a5aa0,hatC2:0xffffff},{skin:SK[3],shirt:0xe85a4a,pants:0x30303a,top:'long'},
  {fem:1,skin:SK[0],shirt:0xa8485e,pants:0xa8485e,dress:1,top:'tank',hairStyle:'long',hair:0xd8a850},{fem:1,skin:SK[3],shirt:0x5f8f8a,pants:0xf8f4ea,top:'tee',hairStyle:'afro',hair:0x140c0a},{fem:1,skin:SK[1],shirt:0xd8c48a,pants:0xd8c48a,dress:1,top:'tank',hairStyle:'long',hair:0x3a1c10},{fem:1,skin:SK[5],shirt:0x7a6a92,pants:0x2a6ac0,legs:'short',top:'tank',hairStyle:'long',hair:0x9a3a1a,shades:1},{fem:1,skin:SK[0],shirt:0xd9d3c6,pants:0x24262e,top:'tee'},{skin:SK[5],shirt:0xd8d8d4,pants:0x4a4438,top:'tee'}];
const BEACHERS=[{skin:SK[1],shirt:SK[1],pants:0xff5a6a,legs:'short',top:'tank',shoe:SK[1],sock:SK[1],shades:1},{fem:1,skin:SK[2],shirt:0xff4a9a,pants:0xff4a9a,legs:'bikini',top:'bikini',shoe:SK[2],hairStyle:'long',hair:0x1a100c},{skin:SK[3],shirt:SK[3],pants:0x2fb0c8,legs:'short',top:'tank',shoe:SK[3],sock:SK[3],hairStyle:'bald'},{fem:1,skin:SK[0],shirt:0x30c0b0,pants:0x30c0b0,legs:'bikini',top:'bikini',shoe:SK[0],hairStyle:'long',hair:0xe0b860,shades:1}];
for(let k=0;k<6;k++)CIVS.push({skin:SK[0],shirt:0x888888,pants:0x444444});
CIVS.forEach((o,k)=>OUTFITS['civ'+k]=o);BEACHERS.forEach((o,k)=>OUTFITS['beach'+k]=o);
// ---------- Fertige Körper (js/people*.js): Netz, Gewichte und Gelenke je Figur ----------
const PEOPLE={};
const HMAT={uTime:{value:0}};
function humanShader(m){m.userData.a=m.userData.a||new THREE.Vector3(1,1,1);m.userData.b=m.userData.b||new THREE.Vector3(1,1,1);m.onBeforeCompile=s=>{s.uniforms.uTa={value:m.userData.a};s.uniforms.uTb={value:m.userData.b};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float mat;varying float vMt;varying vec3 vBp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMt=mat;vBp=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vMt;varying vec3 vBp;uniform vec3 uTa,uTb;
float h31(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float hBump(vec3 p,float k,float fade){if(k<.5)return (n3(p*1300.)*.00007+n3(p*430.)*.00010+n3(p*95.)*.00030)*fade;float fa=(1.-abs(2.*n3(p*vec3(26.,9.,26.))-1.))*.0030+(1.-abs(2.*n3(p*vec3(58.,21.,58.)+4.)-1.))*.0012;if(k<1.5)return (n3(p*vec3(420.,900.,420.))*.00024+fa)*fade;if(k<2.5)return (n3(p*vec3(700.,330.,700.))*.00028+fa*.9)*fade;if(k<3.5)return n3(p*420.)*.0002*fade;return 0.;}`)
  .replace('#include <color_fragment>','#include <color_fragment>\n{float q=floor(vMt+.5);if(q>.5&&q<1.5)diffuseColor.rgb*=uTa;else if(q>1.5&&q<2.5)diffuseColor.rgb*=uTb;float fd=clamp(1.7-length(vViewPosition)*.16,0.,1.);if(q<.5){float a=n3(vBp*70.),b2=n3(vBp*210.),c3=n3(vBp*17.);diffuseColor.rgb*=1.+fd*(vec3(.05,-.02,-.03)*(a-.5)+(b2-.5)*.16);diffuseColor.rgb*=vec3(.90,1.03,1.16)*(.95+.10*c3);}else if(q<2.5){float w=n3(vBp*vec3(13.,9.,13.)),w2=n3(vBp*vec3(240.,240.,240.));diffuseColor.rgb*=.92+.12*w+fd*.14*(w2-.5);}else if(q<4.5&&q>3.5){float s=n3(vec3(vBp.x*420.,vBp.y*40.,vBp.z*420.));diffuseColor.rgb*=.70+.55*s;}}')
  .replace('#include <roughnessmap_fragment>','float mk=floor(vMt+.5);float roughnessFactor=mk<.5?.56:mk<2.5?.93:mk<3.5?.42:mk<4.5?.62:mk<5.5?.16:mk<6.5?.34:.8;')
  .replace('#include <normal_fragment_maps>',`{float fd=clamp(1.6-length(vViewPosition)*.32,0.,1.);if(fd>0.&&mk<3.5){float b=hBump(vBp,mk,fd);vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*(gl_FrontFacing?1.:-1.);vec3 g=sign(dt)*(dFdx(b)*r1+dFdy(b)*r2);normal=normalize(abs(dt)*normal+g);}}`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
vec3 gV=normalize(vViewPosition);if(mk>5.5)reflectedLight.directSpecular=min(reflectedLight.directSpecular*.3,vec3(.35));if(mk>.5&&mk<2.5){float fz=pow(1.-clamp(dot(normal,gV),0.,1.),3.);reflectedLight.indirectDiffuse*=1.+.55*fz;}
#if NUM_DIR_LIGHTS>0
if(mk<.5){float nl=dot(normal,directionalLights[0].direction);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(.045,.013,.007)*smoothstep(-.42,.05,nl)*(1.-smoothstep(.05,.55,nl));vec3 hv=normalize(directionalLights[0].direction+gV);reflectedLight.directSpecular+=directionalLights[0].color*.010*pow(max(dot(normal,hv),0.),22.)*smoothstep(0.,.2,nl);}
#endif
if(mk<.5){float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);reflectedLight.indirectDiffuse*=1.+vec3(.18,.10,.07)*rim;reflectedLight.directDiffuse*=vec3(1.04,1.,.97);}`)};m.customProgramCacheKey=()=>'human5';return m}
function unpackHuman(d){if(d.g)return d.g;const s=atob(d.b),u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);const n=d.n;let o=0;const P=new Float32Array(n*3),q=new Int16Array(u.buffer,0,n*3);for(let k=0;k<n*3;k++)P[k]=q[k]/16000;o=n*6;const I=new Uint16Array(u.buffer.slice(o,o+d.i*2));o+=d.i*2;o+=(4-o%4)%4;
  const g=new THREE.BufferGeometry(),A=(nm,a,z,f)=>g.setAttribute(nm,new THREE.BufferAttribute(a,z,f));A('position',P,3);const sl=(l)=>{const r=u.buffer.slice(o,o+l);o+=l;return r};A('normal',new Int8Array(sl(n*3)),3,true);const c=new Uint8Array(sl(n*3)),K=new Uint16Array(n*3);for(let k=0;k<n*3;k++){const v=c[k]/255;K[k]=v*v*65535}A('color',K,3,true);
  const M=new Float32Array(n),mm=new Uint8Array(sl(n));for(let k=0;k<n;k++)M[k]=mm[k];A('mat',M,1);A('skinIndex',new Uint8Array(sl(n*4)),4);A('skinWeight',new Uint8Array(sl(n*4)),4,true);g.setIndex(new THREE.BufferAttribute(I,1));g.boundingSphere=new THREE.Sphere(V3(0,.9,0),2.2);d.b=null;d.g=g;return g}
// Ruhepose: Glieder hängen gerade; die Bindung merkt sich die echte Haltung des Netzes
function humanRig(p){if(p.rig)return p.rig;const b=p.b,v=a=>V3(a[0],a[1],a[2]),mir=(a,s)=>V3(a[0]*s,a[1],a[2]),dn=V3(0,-1,0);const pos=[],inv=[],bind=[];const hip=v(b.hip),sp=v(b.sp),ch=v(b.ch),hd=v(b.hd);
  const add=(i,parentRest,wp,q)=>{bind[i]=new THREE.Matrix4().compose(wp,q||new THREE.Quaternion(),V3(1,1,1));inv[i]=bind[i].clone().invert();pos[i]=parentRest};
  add(0,V3(0,0,0),hip);add(1,sp.clone().sub(hip),sp);add(2,ch.clone().sub(sp),ch);add(3,hd.clone().sub(ch),hd);
  for(const[s,i]of[[1,4],[-1,6]]){const a=mir(b.a,s),f=mir(b.f,s),w=mir(b.w,s);const l=a.distanceTo(f);add(i,a.clone().sub(ch),a,new THREE.Quaternion().setFromUnitVectors(dn,f.clone().sub(a).normalize()));add(i+1,V3(0,-l,0),f,new THREE.Quaternion().setFromUnitVectors(dn,w.clone().sub(f).normalize()))}
  let hy=0;for(const[s,i]of[[1,8],[-1,11]]){const t=mir(b.t,s),n=mir(b.s,s),k=mir(b.k,s),l=t.distanceTo(n),m=n.distanceTo(k);hy=k.y+l+m+(hip.y-t.y);add(i,t.clone().sub(hip),t,new THREE.Quaternion().setFromUnitVectors(dn,n.clone().sub(t).normalize()));add(i+1,V3(0,-l,0),n,new THREE.Quaternion().setFromUnitVectors(dn,k.clone().sub(n).normalize()));add(i+2,V3(0,-m,0),k)}
  const jw=v(b.jaw),ey=V3(0,b.eye[1],b.eye[2]);add(14,jw.clone().sub(hd),jw);add(15,ey.clone().sub(hd),ey);pos[0]=V3(0,hy,0);for(let i=1;i<3;i++);return p.rig={pos,inv,hy,arm:v(b.f).distanceTo(v(b.w)),h:b.h,eyeY:b.eye[1]+hy-hip.y}}
const humanMat=humanShader(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72}));
// Stoffvarianten: gleiche Schnitte, andere Farben
const HTINT=[[1,1,1,1,1,1],[1.12,.86,.72,.8,.8,.86],[.72,.92,1.15,1.1,.98,.82],[.82,1.05,.8,.7,.74,.8],[1.2,1.12,.84,1,.88,.76],[.6,.62,.7,1.15,1.15,1.15],[1.18,.72,.76,.62,.66,.78],[.9,.84,1.12,.86,.94,1.05]];
let HMATS=null;const humanMats=()=>HMATS||(HMATS=HTINT.map((t,k)=>{if(!k)return humanMat;const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72});m.userData.a=new THREE.Vector3(t[0],t[1],t[2]);m.userData.b=new THREE.Vector3(t[3],t[4],t[5]);humanShader(m);m.envMapIntensity=.35;return m}));
// ---------- Gesten ----------
const _b=(t,p)=>{const q=t%p/p;return q};
const ACTS={
  smoke(h,t,S){const q=_b(t,7),u=smooth(.05,.16,q)*(1-smooth(.34,.46,q));S(B.aR,lerp(-.12,-.80,u),0,lerp(-.12,.10,u));S(B.fR,lerp(-.5,-2.18,u),0,.12*u);S(B.hd,-.10*smooth(.40,.5,q)*(1-smooth(.62,.75,q)),.12*Math.sin(t*.4));S(B.aL,.06,0,.14);if(h.near&&q>.42&&q<.6&&Math.random()<.22)h.puff=1},
  lehn(h,t,S){S(B.hip,-.17);S(B.sp,.04);S(B.tL,.22,0,.06);S(B.sL,.02);S(B.tR,-.62,0,-.04);S(B.sR,1.42);S(B.kR,-.5);S(B.aL,-.62,0,-.1);S(B.fL,-1.45,0,-1.05);S(B.aR,-.55,0,.1);S(B.fR,-1.5,0,1.05);S(B.hd,.06,.35*Math.sin(t*.35));return -.05},
  cross(h,t,S){S(B.aL,-.62,0,-.1);S(B.fL,-1.45,0,-1.05);S(B.aR,-.55,0,.1);S(B.fR,-1.5,0,1.05);S(B.tL,0,0,.12);S(B.tR,0,0,-.12);S(B.hd,0,.4*Math.sin(t*.3)+.15*Math.sin(t*.83))},
  drink(h,t,S){const q=_b(t,6),u=smooth(.3,.42,q)*(1-smooth(.6,.74,q));S(B.aR,lerp(-.35,-1.12,u),0,lerp(-.12,.08,u));S(B.fR,lerp(-1.3,-2.0,u));S(B.hd,-.28*u,.1*Math.sin(t*.5))},
  argue(h,t,S){const a=Math.sin(t*5.2),b=Math.sin(t*3.1);S(B.aL,-.8+.3*a,0,.3+.1*b);S(B.fL,-1.0-.4*b);S(B.aR,-.9-.3*b,0,-.25);S(B.fR,-.9+.45*a);S(B.sp,.08+.04*a);S(B.hd,.05*a,.12*b)},
  wave(h,t,S){S(B.aR,-2.6,0,-.35);S(B.fR,-.5,0,.45*Math.sin(t*7))},
  dance(h,t,S){const w=t*TAU*.93,s=Math.sin(w),c=Math.cos(w*.5),a=Math.abs(s);S(B.hip,.04,.16*c,.13*c);S(B.sp,-.02,-.12*c,-.1*c);S(B.ch,.05*s,-.1*c,-.08*c);S(B.hd,.08*s,.1*c);S(B.tL,-.22-.2*Math.max(0,c),0,.1);S(B.tR,-.22-.2*Math.max(0,-c),0,-.1);S(B.sL,.4+.3*Math.max(0,c));S(B.sR,.4+.3*Math.max(0,-c));S(B.aL,-.7-.5*c,0,.45);S(B.fL,-1.5+.3*s);S(B.aR,-.7+.5*c,0,-.45);S(B.fR,-1.5-.3*s);return -.06+.03*a},
  sing(h,t,S){S(B.aR,-.75,0,.18);S(B.fR,-1.75,0,.1);S(B.aL,-.4-.35*Math.sin(t*.9),0,.45+.2*Math.sin(t*.6));S(B.fL,-.6);S(B.hip,0,.08*Math.sin(t*1.4),.08*Math.sin(t*1.4));S(B.hd,-.08+.06*Math.sin(t*1.1),.2*Math.sin(t*.7));h.jaw=.04+.10*Math.max(0,Math.sin(t*3.1)*Math.sin(t*1.3))},
  chair(h,t,S){S(B.hip,-.10);S(B.sp,.10);S(B.tL,-1.42,0,.14);S(B.tR,-1.42,0,-.14);S(B.sL,1.42);S(B.sR,1.42);S(B.aL,-.42,0,.14);S(B.aR,-.42,0,-.14);S(B.fL,-.95,0,-.2);S(B.fR,-.95,0,.2);S(B.hd,.05,.3*Math.sin(t*.45)+.1*Math.sin(t*1.1));return-(h.rig.hy-.60)},
  essen(h,t,S){ACTS.chair(h,t,S);const q=_b(t,4),u=smooth(.2,.4,q)*(1-smooth(.55,.8,q));S(B.aR,lerp(-.55,-.95,u),0,lerp(-.1,.1,u));S(B.fR,lerp(-1.1,-2.0,u));S(B.sp,.2);S(B.hd,.18-.12*u);return-(h.rig.hy-.60)},
  hocker(h,t,S){ACTS.drink(h,t,S);S(B.hip,-.04);S(B.sp,.16);S(B.tL,-1.12,0,.16);S(B.tR,-1.12,0,-.16);S(B.sL,1.3);S(B.sR,1.3);S(B.aL,-.62,0,.12);S(B.fL,-1.15,0,-.3);return-(h.rig.hy-.86)},
  boden(h,t,S){S(B.hip,-.35);S(B.sp,.3);S(B.tL,-1.75,0,.1);S(B.tR,-1.55,0,-.12);S(B.sL,1.95);S(B.sR,1.6);S(B.aL,-.7,0,.15);S(B.fL,-1.2);S(B.aR,-.6,0,-.15);S(B.fR,-1.1);S(B.hd,.25);return-(h.rig.hy-.2)},
  wisch(h,t,S){const a=t*2.6;S(B.aR,-.72+.16*Math.sin(a),0,-.06+.2*Math.cos(a));S(B.fR,-1.0);S(B.aL,-.5,0,.18);S(B.fL,-1.0);S(B.sp,.14);S(B.hd,.12+.1*Math.sin(t*.4),.3*Math.sin(t*.31))},
  karten(h,t,S){const a=Math.sin(t*3);S(B.aL,-.75,0,.1);S(B.fL,-1.25,0,-.3);S(B.aR,-.75-.2*a,0,-.1+.2*a);S(B.fR,-1.15+.3*a,0,.2);S(B.sp,.1);S(B.hd,.22)},
  spiel(h,t,S){const q=_b(t,3.4),u=smooth(0,.12,q)*(1-smooth(.2,.42,q));S(B.aR,-1.15+.35*u,0,-.22);S(B.fR,-.55-.3*u);S(B.aL,-.3,0,.14);S(B.fL,-.7);S(B.sp,.08+.08*u);S(B.hd,.06)},
  schau(h,t,S){S(B.aL,.0,0,.10);S(B.fL,-.4);S(B.aR,-.62,0,-.02);S(B.fR,-2.05,0,.5);S(B.hd,.16+.05*Math.sin(t),.25*Math.sin(t*.6))},
  phone(h,t,S){S(B.aR,-.75,0,-.35);S(B.fR,-2.1);S(B.hd,.05,-.1,-.12);S(B.aL,-.2+.2*Math.sin(t*2),0,.2);S(B.fL,-.8)},
  werk(h,t,S){S(B.hip,.35);S(B.sp,.45);S(B.ch,.2);S(B.tL,-.45,0,.12);S(B.tR,-.35,0,-.12);S(B.sL,.35);S(B.sR,.3);const a=Math.sin(t*5);S(B.aL,-1.05,0,.1);S(B.fL,-.7);S(B.aR,-1.15+.15*a,0,-.05);S(B.fR,-.6-.25*a);S(B.hd,-.1);return-.05},
  boxen(h,t,S){const q=_b(t,1.1),l=(t%2.2)>1.1,u=q<.3?q/.3:Math.max(0,1-(q-.3)/.4);S(B.aL,-.8-(l?.7*u:0),0,.15);S(B.fL,-1.8+(l?1.7*u:0));S(B.aR,-.7-(l?0:.8*u),0,-.15);S(B.fR,-1.9+(l?0:1.8*u));S(B.ch,.05,l?-.35*u:.35*u);S(B.tL,-.3,0,.08);S(B.sL,.35);S(B.tR,.15,0,-.1);S(B.sR,.3);return-.04},
  klatsch(h,t,S){const a=Math.abs(Math.sin(t*7));S(B.aL,-.85,0,.05+.25*a);S(B.fL,-1.2,0,-.35);S(B.aR,-.85,0,-.05-.25*a);S(B.fR,-1.2,0,.35)},
  greif(h,t,S){S(B.aR,-1.15,0,.05);S(B.fR,-.35);S(B.sp,.08)}};
let shadowTex=null;const blobMat=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x000000,opacity:.38,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
class Human{
  constructor(scene,kind,hd){this.kind=kind;const p=this.p=PEOPLE[kind]||PEOPLE.civ0,rg=this.rig=humanRig(p);this.gN=unpackHuman(hd&&p.hd||p.lo);this.gF=hd?this.gN:unpackHuman(p.far);const g=this.gN;
    this.root=new THREE.Group();this.root.rotation.order='YXZ';this.tilt=new THREE.Group();this.root.add(this.tilt);const PAR=[-1,0,1,2,2,4,2,6,0,8,9,0,11,12,3,3];const bs=rg.pos.map(q=>{const b=new THREE.Bone();b.position.copy(q);return b});PAR.forEach((q,k)=>{if(q>=0)bs[q].add(bs[k])});
    this.mesh=new THREE.SkinnedMesh(g,humanMat);this.mesh.castShadow=true;this.mesh.receiveShadow=true;this.mesh.boundingSphere=g.boundingSphere.clone();this.mesh.add(bs[0]);this.mesh.updateMatrixWorld(true);this.mesh.bind(new THREE.Skeleton(bs,rg.inv),new THREE.Matrix4());this.b=bs;this.tilt.add(this.mesh);scene.add(this.root);this.blink=rnd(1,4);this.gt=kind==='hero'?{a:1,s:1,l:0,k:1,h:1}:{a:rnd(.75,1.25),s:rnd(.92,1.08),l:rnd(-.03,.07),k:/^civ1[23]$/.test(kind)?.8:1,h:/^civ(6|7|8|9|10|12|14|17)$|diva|rok2|kob2|beach[13]|marisol/.test(kind)?1.9:1};this.act=null;this.at=rnd(9);
    this.rot=new Float32Array(42);this.tg=new Float32Array(42);this.hipY=0;this.hipT=0;this.ph=Math.random()*TAU;this.t=0;this.gun=null;
    if(typeof applyCharSlot==='function')applyCharSlot(this)}
  tint(k){this.mesh.material=humanMats()[k%HTINT.length]}
  hold(k){if(this.hk===k)return;this.hk=k;if(this.hm){this.b[B.fR].remove(this.hm);this.hm=null}if(k&&HAND[k]){const m=this.hm=new THREE.Mesh(HAND[k](),GUNMAT2);m.position.set(0,-this.rig.arm-.075,.012);this.b[B.fR].add(m)}}
  weapon(k){if(this.gunK===k)return;this.gunK=k;if(this.gun){this.b[B.fR].remove(this.gun);this.gun=null}if(k&&GUNS3D[k]){this.gun=new THREE.Mesh(GUNS3D[k](),GUNMAT);this.gun.position.set(.0,-this.rig.arm-.075,.03);this.gun.rotation.x=PI/2;this.gun.castShadow=true;this.b[B.fR].add(this.gun);if(typeof applyGunSlot==='function')applyGunSlot(this.gun,k)}}
  set(b,x,y=0,z=0){const k=b*3;this.tg[k]=x;this.tg[k+1]=y;this.tg[k+2]=z}
  // Zustand s: {v, aim, punch(0..1), punchArm, sit, down(0..1), air, hit, type, cower}
  pose(dt,s){const t=this.t+=dt,v=s.v||0,run=smooth(2.2,5,v);const tg=this.tg;tg.fill(0);this.hipT=0;let k=14;
    if(s.sit){this.set(B.hip,-.12);this.set(B.sp,.05);this.set(B.tL,-1.45,0,.1);this.set(B.tR,-1.45,0,-.1);this.set(B.sL,1.25);this.set(B.sR,1.15);const w=(s.steer||0)*.35;this.set(B.aL,-1.0+w,0,.18);this.set(B.aR,-1.0-w,0,-.18);this.set(B.fL,-.55);this.set(B.fR,-.55);this.hipT=0;if(s.lounge){this.set(B.hip,-1.1);this.set(B.tL,-.35);this.set(B.tR,-.5);this.set(B.sL,.2);this.set(B.sR,.7);this.set(B.aL,-.2,0,.4);this.set(B.aR,-2.7,0,-.3);this.set(B.fR,-1.4)}}
    else if(s.down>0){const f=s.seed||0;this.set(B.aL,-.4+f,0,1.2);this.set(B.aR,.5-f*1.4,0,-1.0);this.set(B.fL,-.7);this.set(B.fR,-.4);this.set(B.tL,-.35-f*.4,0,.12);this.set(B.tR,.12,0,-.15);this.set(B.sL,.75);this.set(B.sR,.25);this.set(B.hd,-.1,f*.8);k=9}
    else if(s.air){this.set(B.sp,.12);this.set(B.tL,-.75);this.set(B.sL,1.1);this.set(B.tR,.2);this.set(B.sR,.7);this.set(B.aL,-.7,0,.6);this.set(B.aR,-.3,0,-.6);this.set(B.fL,-.8);this.set(B.fR,-.8)}
    else{const mv=smooth(.1,1,v),gt=this.gt;const yr=clamp(wrap(this.root.rotation.y-(this.py??this.root.rotation.y))/Math.max(dt,.004),-6,6);this.py=this.root.rotation.y;this.yr=damp(this.yr||0,yr,8,dt);this.ph+=gt.s*dt*(v<.1?0:lerp(4.6+v*1.5,5.5+v*1.15,run));const p=this.ph,sn=Math.sin(p),cs=Math.cos(p);const A=mv*lerp(.5,1.0,run)*gt.k;
      const tl=clamp(this.yr*v*.012,-.22,.22);this.set(B.hip,.03+run*.12+gt.l*.5,sn*.1*mv*gt.h,cs*.035*mv*gt.h-tl);this.set(B.sp,run*.1+gt.l,-sn*.12*mv,-cs*.02*mv*gt.h);this.set(B.ch,run*.06+Math.sin(t*1.8)*.012,-sn*.14*mv);this.set(B.hd,-run*.2,sn*.12*mv);
      const leg=(q,T0,S0,F0)=>{const s1=Math.sin(q),c1=Math.cos(q);this.set(T0,-s1*A*.85-run*.22,0,0);this.set(S0,mv*(lerp(.12,.28,run)+Math.max(0,c1)*lerp(.75,1.55,run)));this.set(F0,-mv*.12+Math.max(0,-s1)*.35*mv)};leg(p,B.tL,B.sL,B.kL);leg(p+PI,B.tR,B.sR,B.kR);
      const aw=lerp(.55,.95,run)*mv*lerp(gt.a,1,run);this.set(B.aL,sn*aw,0,.13+run*.08);this.set(B.aR,-sn*aw,0,-.13-run*.08);this.set(B.fL,-.18-mv*lerp(.2,1.3,run)-Math.max(0,-sn)*.2*mv);this.set(B.fR,-.18-mv*lerp(.2,1.3,run)-Math.max(0,sn)*.2*mv);
      this.hipT=(Math.abs(cs)*.05-.03)*mv*(1+run*.8)-run*.02;
      if(mv<.1){this.set(B.aL,-.03+Math.sin(t*1.8)*.02,0,.12);this.set(B.aR,.04,0,-.12);this.set(B.tL,0,0,.05);this.set(B.tR,.03,0,-.05);if(!s.act&&!s.talk&&!s.phone&&!s.fight){const w=Math.sin(t*.55+this.at)*.5+.5;this.set(B.hip,.0,0,(w-.5)*.09);this.set(B.sp,.01,0,-(w-.5)*.10);this.set(B.tL,-.02-.05*w,0,.05-(w-.5)*.09);this.set(B.tR,-.02-.05*(1-w),0,-.05-(w-.5)*.09);this.set(B.sL,.10*w);this.set(B.sR,.10*(1-w));this.set(B.hd,.02*Math.sin(t*.9),.22*Math.sin(t*.31+this.at)*Math.sin(t*.17))}if(s.phone){this.set(B.aR,-.75,0,-.35);this.set(B.fR,-2.1);this.set(B.hd,.05,-.1,-.12)}if(s.talk){this.set(B.aL,-.5+Math.sin(t*4)*.25,0,.25);this.set(B.fL,-1.1+Math.sin(t*5)*.3);this.set(B.hd,Math.sin(t*3)*.06,Math.sin(t*1.3)*.15)}}
      if(s.act&&mv<.1&&ACTS[s.act]){this.jaw=0;const q=ACTS[s.act](this,t+this.at,(b,x,y=0,z=0)=>this.set(b,x,y,z));if(q!==undefined)this.hipT=q;k=8}if(s.look){tg[B.hd*3+1]+=clamp(s.look,-.75,.75);tg[B.ch*3+1]+=clamp(s.look,-.75,.75)*.25}
      if(s.cross){this.set(B.aL,-.62,.0,-.1);this.set(B.fL,-1.45,0,-1.05);this.set(B.aR,-.55,0,.1);this.set(B.fR,-1.5,0,1.05)}if(s.photo){this.set(B.aR,-.55,0,.12);this.set(B.fR,-1.45,0,.35);this.set(B.aL,-.35,0,.05);this.set(B.fL,-1.35,0,-.4);this.set(B.hd,.38)}if(s.nod)tg[B.hd*3]+=Math.sin(t*4.2)*.05,tg[B.hd*3+1]+=Math.sin(t*1.7)*.07;
      if(s.fight&&!s.aim){this.set(B.aL,-.75,0,.25);this.set(B.fL,-1.75);this.set(B.aR,-.55,0,-.25);this.set(B.fR,-1.9);tg[B.sp*3]+=.12;if(mv<.1){this.set(B.tL,-.3,0,.08);this.set(B.sL,.35);this.set(B.tR,.12,0,-.1);this.set(B.sR,.3);this.hipT=-.04+Math.abs(Math.sin(t*6))*.012}}
      if(s.punch>0){const q=s.punch,ex=q<.3?q/.3:1-(q-.3)/.7;k=30;if(s.punchArm===2){this.set(B.tR,-1.5*ex);this.set(B.sR,.5*(1-ex)+.05);this.set(B.sp,-.25*ex);this.set(B.aL,-.7,0,.6);this.set(B.aR,-.3,0,-.7)}else{const L=s.punchArm===1;this.set(L?B.aL:B.aR,-1.52*ex-.6*(1-ex),0,(L?-.12:.12)*ex);this.set(L?B.fL:B.fR,-1.8*(1-ex)-.05);this.set(L?B.aR:B.aL,-.7,0,L?-.3:.3);this.set(L?B.fR:B.fL,-2);tg[B.sp*3+1]+=(L?-.5:.5)*ex;tg[B.ch*3+1]+=(L?-.35:.35)*ex;tg[B.sp*3]+=.18*ex}}
      // Hocke: Knie tief, Oberkörper vor
      if(s.duck>.01){const q=s.duck,st=1-mv*.75,th=lerp(.95,1.28,st),sh=lerp(1.5,2.12,st),sw=sn*A*.4;const L=(b,x)=>{tg[b*3]=lerp(tg[b*3],x,q)};L(B.tL,-th-sw);L(B.tR,-(st>.6?.28:th)+sw);L(B.sL,sh);L(B.sR,st>.6?1.75:sh);L(B.kL,th-sh);L(B.kR,st>.6?-.6:th-sh);this.hipT=lerp(this.hipT,lerp(-.27,-.46,st),q);tg[B.sp*3]+=(s.aim?.16:.42)*q;tg[B.hd*3]-=(s.aim?.1:.32)*q}
      // Waffe tragen: lange Waffen quer vor dem Körper
      if(s.trag&&!s.aim&&!(s.punch>0)&&!(s.reload>0)&&s.two&&!s.act){const w=sn*.10*mv;this.set(B.aR,-.28+w,0,-.20);this.set(B.fR,-.92);this.set(B.aL,-.62+w,0,-.34);this.set(B.fL,-.98,0,-.20);tg[B.ch*3+1]-=.10}
      if(s.reload>0&&!s.aim){const u=s.reload,g=Math.sin(clamp(u/.42,0,1)*PI),e=Math.sin(clamp((u-.42)/.4,0,1)*PI);k=16;this.set(B.aR,-.62,0,-.10);this.set(B.fR,-1.12+.12*e);this.set(B.aL,lerp(-.95,-.10,g),0,lerp(-.42,.10,g));this.set(B.fL,lerp(-.95,-.75,g)-.25*e);tg[B.hd*3]+=.26;tg[B.ch*3+1]-=.12}
      if(s.aim){const pt=s.pitch||0,ro=s.recoil||0;k=22;tg[B.sp*3]=-pt*.5-ro*.05;if(s.two){this.set(B.aR,-.42+ro*.10,.68,-.19);this.set(B.fR,-1.71-ro*.08,.05,0);this.set(B.aL,-1.32+ro*.05,-.05,-.23);this.set(B.fL,-.11-ro*.12,-.03,0);this.set(B.ch,-pt*.5-ro*.05,-.26,0);tg[B.hd*3+1]=.24;tg[B.hd*3+2]=.13;tg[B.hd*3]=.10}else{this.set(B.aR,-.72,.89,-.54);this.set(B.fR,-1.23-ro*.32,.13,0);this.set(B.aL,-.82-ro*.05,-.22,-.42);this.set(B.fL,-1.09-ro*.25,-.03,0);this.set(B.ch,-pt*.5,.04,0);tg[B.hd*3]=.04}}
      if(this.reach>0){this.reach-=dt;const u=Math.sin(clamp(this.reach/.5,0,1)*PI);tg[B.aR*3]=lerp(tg[B.aR*3],-1.2,u);tg[B.fR*3]=lerp(tg[B.fR*3],-.3,u)}if(s.hurt&&mv>.1){tg[B.sp*3]+=.16;tg[B.hip*3+2]+=.09*Math.sin(p);this.set(B.aL,-.45,0,-.12);this.set(B.fL,-1.55,0,-.6)}
      if(s.hit>0){tg[B.sp*3]-=s.hit*.6;tg[B.hd*3+1]+=s.hit*.7;tg[B.ch*3+1]+=s.hit*.4}
      if(s.cower){this.set(B.sp,.6);this.set(B.aL,-2.5,0,.1);this.set(B.aR,-2.5,0,-.1);this.set(B.fL,-1.6);this.set(B.fR,-1.6);this.set(B.tL,-1.3);this.set(B.tR,-1.2);this.set(B.sL,2);this.set(B.sR,1.9);this.hipT=-.42;tg[0]=.2}
      if(s.hands){this.set(B.aL,-2.6,0,.3);this.set(B.aR,-2.6,0,-.3);this.set(B.fL,-.7);this.set(B.fR,-.7)}}
    const f=1-Math.exp(-k*dt);for(let q=0;q<14;q++){const i=q*3;for(let a=0;a<3;a++)this.rot[i+a]+=(tg[i+a]-this.rot[i+a])*f;this.b[q].rotation.set(this.rot[i],this.rot[i+1],this.rot[i+2])}
    if(this.gun){this.az=(this.az||0)+((s.aim?1:0)-(this.az||0))*f;const q=this.gun.quaternion.copy(GQ0);if(this.az>.01){_gq.identity();for(let o=this.b[B.fR];o&&o!==this.root;o=o.parent)_gq.premultiply(o.quaternion);_gd.setFromAxisAngle(_gx,-(s.pitch||0)-(s.recoil||0)*.07);q.slerp(_gq.invert().multiply(_gd),this.az)}}
    this.hipY+=(this.hipT-this.hipY)*f;this.b[0].position.y=this.rig.hy+this.hipY;{this.blink-=dt;if(this.blink<-.13)this.blink=1.4+Math.random()*3.8;this.b[15].rotation.x=this.blink<0?.62*Math.sin(-this.blink/.13*PI):0;this.b[14].rotation.x=this.jaw||0}
    if(s.roll>0){const q=s.roll;this.tilt.rotation.order='XYZ';this.tilt.rotation.x=smooth(0,1,q)*TAU;const w=Math.sin(q*PI);{const a=this.tilt.rotation.x;this.tilt.position.y=lerp(.8,.42,Math.min(1,w*1.6))-.8*Math.cos(a);this.tilt.position.z=-.8*Math.sin(a)}this.b[B.sp].rotation.x=1.1*w;this.b[B.tL].rotation.x=this.b[B.tR].rotation.x=-1.9*w;this.b[B.sL].rotation.x=this.b[B.sR].rotation.x=2.1*w;this.b[B.hd].rotation.x=.6*w;return}this.tilt.position.z=0;
    // Umfallen
    const d=s.down||0;this.tilt.rotation.x=(s.face?1:-1)*d*PI/2;this.tilt.position.y=d*.13;
    if(this.slotMixer)this.slotUpdate(dt,s)}
  // weiter weg genügt das einfache Netz
  lod(d){this.mesh.castShadow=d<(SET.q==='hoch'?46:26);if(this.gF===this.gN)return;const g=d>(SET.q==='niedrig'?16:SET.q==='mittel'?17:30)?this.gF:this.gN;if(this.mesh.geometry!==g)this.mesh.geometry=g}
  dispose(scene){scene.remove(this.root);this.mesh.skeleton.dispose()}
}
const GQ0=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),PI/2),_gq=new THREE.Quaternion(),_gd=new THREE.Quaternion(),_gx=new THREE.Vector3(1,0,0);
const GUNMAT2=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.15});
const GUNMAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.6});
const _gc={};const gg=(k,f)=>()=>_gc[k]||(_gc[k]=(()=>{const m=new MB;f(m);return m.geometry()})());
const HAND={glas:gg('hg',m=>{m.add(new THREE.CylinderGeometry(.034,.028,.1,12),T(0,-.01,.05,PI/2),0xb8c4c8);m.add(new THREE.CylinderGeometry(.03,.026,.045,12),T(0,-.01,.03,PI/2),0xa8621c)}),flasche:gg('hf',m=>{m.add(new THREE.CylinderGeometry(.03,.03,.17,10),T(0,-.01,.06,PI/2),0x4a2a10);m.add(new THREE.CylinderGeometry(.011,.026,.09,10),T(0,-.01,.19,PI/2),0x4a2a10)}),kippe:gg('hk',m=>{m.add(new THREE.CylinderGeometry(.0045,.0045,.075,6),T(.0,-.05,.03,PI/2,0,.4),0xf4f0e6);m.add(new THREE.CylinderGeometry(.005,.005,.01,6),T(0,-.05,.07,PI/2,0,.4),0xff6a20)}),queue:gg('hq',m=>{m.add(new THREE.CylinderGeometry(.006,.014,1.45,8),T(0,0,.25,PI/2),0xc89a5a)}),bat:gg('hb',m=>{m.add(new THREE.CylinderGeometry(.034,.014,.8,10),T(0,0,.32,PI/2),0x9a6a3a)}),tuch:gg('ht',m=>{m.box(-.07,-.05,-.02,.07,-.03,.1,0xe8e4da)}),schluessel:gg('hs',m=>{m.box(-.012,-.02,-.02,.012,-.005,.22,0xb0b0b8);m.box(-.03,-.024,.2,.03,-.002,.26,0xb0b0b8)})};
// Lauf zeigt nach +Z, Griff nach unten
const GUNS3D={pistol:gg('p',m=>{m.box(-.013,.0,-.03,.013,.035,.15,0xc8ccd2);m.box(-.012,-.09,-.03,.012,.0,.02,0x4a3428);m.box(-.006,-.03,.02,.006,-.0,.055,0x30343a);m.box(-.004,.035,.13,.004,.045,.145,0x222222)}),
  smg:gg('s',m=>{m.box(-.02,-.01,-.06,.02,.05,.2,0x30343c);m.box(-.01,.0,.2,.01,.03,.3,0x1c1e22);m.box(-.014,-.1,-.03,.014,-.01,.02,0x26282e);m.box(-.012,-.2,.07,.012,-.01,.11,0x1c1e22)}),
  shotgun:gg('h',m=>{m.box(-.014,.01,-.02,.014,.04,.62,0x34383e);m.box(-.02,-.02,.2,.02,.012,.42,0x8a5a34);m.box(-.016,-.07,-.24,.016,.03,.0,0x8a5a34);m.box(-.018,-.02,-.02,.018,.045,.12,0x2a2d32)})};

// Sitzende Figur fest eingebacken, für Fahrer im Verkehr
function sitGeo(kind){const h=new Human(new THREE.Scene(),kind);for(let k=0;k<30;k++)h.pose(.05,{sit:1});h.root.updateMatrixWorld(true);h.mesh.skeleton.update();const s=h.gF,g=s.clone(),p=s.attributes.position,q=new Float32Array(p.count*3),v=V3(0,0,0);for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k);h.mesh.applyBoneTransform(k,v);q[k*3]=v.x*.92;q[k*3+1]=(v.y-h.rig.hy)*.92+.1;q[k*3+2]=v.z*.92}g.setAttribute('position',new THREE.BufferAttribute(q,3));g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');g.computeVertexNormals();return g}
