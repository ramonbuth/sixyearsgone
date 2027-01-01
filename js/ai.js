'use strict';
// ---------- Straßennetz ----------
const lanesOf=(vert,idx)=>(vert?idx===AVX:idx===AVZ)?[4.6,8.2]:[2.4];
const parkOff=(vert,idx)=>(vert?idx===AVX:idx===AVZ)?11.7:5.85;
const nodeOk=(i,j)=>i>=0&&j>=0&&i<XR.length&&j<ZR.length;
// Weg für GPS und Polizei: Eckpunkte entlang der Straßen
function route(x,z,X,Z){return x<-407||X<-407?REG.route(x,z,X,Z):_route0(x,z,X,Z)}
function _route0(x,z,X,Z){const ix=nearIdx(XR,x),jz=nearIdx(ZR,z),v=Math.abs(x-XR[ix])<=Math.abs(z-ZR[jz])+.01||false;const IX=nearIdx(XR,X),JZ=nearIdx(ZR,Z),V=Math.abs(X-XR[IX])<=Math.abs(Z-ZR[JZ]);const p=[];
  if(dist2(x,z,X,Z)<16)return[[X,Z]];
  const s=v?[XR[ix],z]:[x,ZR[jz]],e=V?[XR[IX],Z]:[X,ZR[JZ]];p.push(s);
  if(v&&V){if(ix!==IX){const zc=ZR[nearIdx(ZR,Math.abs(Z-z)<50?(z+Z)/2:Z)];p.push([XR[ix],zc],[XR[IX],zc])}}
  else if(!v&&!V){if(jz!==JZ){const xc=XR[nearIdx(XR,Math.abs(X-x)<50?(x+X)/2:X)];p.push([xc,ZR[jz]],[xc,ZR[JZ]])}}
  else if(v)p.push([XR[ix],ZR[JZ]]);else p.push([XR[IX],ZR[jz]]);
  p.push(e,[X,Z]);return p}

// Zielpunkt auf der rechten Spur, ein Stück voraus
function pathAim(x,z,pts,look){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=dist2(...a,...b);if(L<1)continue;const last=i>=pts.length-2,dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,t=(x-a[0])*dx+(z-a[1])*dz;if(!last&&t>L-9)continue;const vert=Math.abs(dz)>Math.abs(dx);const o=last?0:lanesOf(vert,vert?nearIdx(XR,a[0]):nearIdx(ZR,a[1]))[0];const q=clamp(t+look,0,L);return[a[0]+dx*q-dz*o,a[1]+dz*q+dx*o,!last&&i<pts.length-3?L-t:99]}return[...pts[pts.length-1],99]}

// ---------- Verkehr ----------
const RC0=a=>!!a.race;
const Traffic={slots:[],t:0,
  init(){const kinds=['flitzer','kombi','bulli','foerster','kron','hornisse','sedan','coupe','pickup','fuchs','suv','cabrio','sedan','kreuzer','coupe','donner','blitz'];const r=rng(404);const zones=Object.values(PLACES);
    const slot=(x,z,yaw)=>{for(const p of zones){const n=[Math.sin(p.yaw),Math.cos(p.yaw)];if(p.kind==='bay'&&dist2(x,z,p.x+n[0]*10,p.z+n[1]*10)<13)return;if(p.kind==='shop'&&dist2(x,z,p.x+n[0]*7,p.z+n[1]*7)<4)return}this.slots.push({x,z,yaw,key:pick(kinds,r),ci:Math.floor(r()*9),car:null,used:0})};
    for(let i=0;i<XR.length;i++)for(let j=0;j<ZR.length-1;j++)for(const s of[-1,1]){if(i===0&&s<0||i===7&&s>0&&0)continue;const a=ZR[j]+hwZ(j)+11,b=ZR[j+1]-hwZ(j+1)-11;for(let z=a;z<b;z+=7.2)if(r()<.3)slot(XR[i]+s*parkOff(true,i),z,s>0?PI:0)}for(const e of REG.edges)if(e.t){const h=Math.abs(e.a.x-e.b.x)>1;for(let d=16;d<e.L-16;d+=8)for(const s of[1,-1])if(r()<.2){const t=d/e.L,x=lerp(e.a.x,e.b.x,t),z=lerp(e.a.z,e.b.z,t);h?slot(x,z+s*4.9,s>0?PI/2:-PI/2):slot(x+s*4.9,z,s>0?PI:0)}} // rechts fahren: +x-Seite fährt nach -z
    for(let j=0;j<ZR.length;j++)for(let i=0;i<XR.length-1;i++)for(const s of[-1,1]){const a=XR[i]+hwX(i)+11,b=XR[i+1]-hwX(i+1)-11;for(let x=a;x<b;x+=7.2)if(r()<.26)slot(x,ZR[j]+s*parkOff(false,j),s>0?PI/2:-PI/2)}},
  budget(){return Math.round((SET.q==='niedrig'?8:SET.q==='mittel'?12:16)*Tempo.menge())},
  lanePts(a,i,j,dx,dz,k){ // Strecke von Knoten (i,j) zum nächsten
    const I=i+dx,J=j+dz,vert=dz!==0,off=lanesOf(vert,vert?i:j);k=Math.min(k,off.length-1);const o=off[k],rx=-dz*o,rz=dx*o;const h1=(vert?hwZ(j):hwX(i))+2.2,h2=(vert?hwZ(J):hwX(I));const x0=XR[i]+dx*h1+rx,z0=ZR[j]+dz*h1+rz,x1=XR[I]-dx*(h2+2.2)+rx,z1=ZR[J]-dz*(h2+2.2)+rz;const L=dist2(x0,z0,x1,z1),n=Math.ceil(L/2.5);
    for(let q=0;q<=n;q++){const t=q/n;const p={x:lerp(x0,x1,t),z:lerp(z0,z1,t),v:vert&&i===AVX||!vert&&j===AVZ?14.5:11.5};const rest=L*(1-t)+2.2;if(rest<=7.6&&rest>5){p.stop=[(I+J)%2,vert,I,J];p.v=9}if(rest<16)p.v=Math.min(p.v,9.5);a.path.push(p)}a.i=I;a.j=J;a.dx=dx;a.dz=dz;a.k=k},
  extend(a){if(a.g){REG.extend(a);return}if(!a.nr&&!a.plan&&!a.race&&!a.boss&&a.i===0&&REG.gate[a.j]&&a.path.length&&Math.random()<.4){REG.enter(a);return}const o=[];for(const[dx,dz,w]of[[a.dx,a.dz,5],[-a.dz,a.dx,2.2],[a.dz,-a.dx,1.1]])if(nodeOk(a.i+dx,a.j+dz))o.push([dx,dz,w]);if(!o.length)o.push([-a.dx,-a.dz,1]);let s=o.reduce((q,e)=>q+e[2],0)*Math.random(),c=o[0];for(const e of o){s-=e[2];if(s<=0){c=e;break}}if(a.plan){if(!a.plan.length)return;c=a.plan.shift()}
    const[dx,dz]=c,vert=dz!==0,off=lanesOf(vert,vert?a.i:a.j);const str=dx===a.dx&&dz===a.dz,right=dx===-a.dz&&dz===a.dx;const k=str?a.k:right?off.length-1:0;const p=a.path[a.path.length-1],q=off[Math.min(k,off.length-1)];const h=(vert?hwZ(a.j):hwX(a.i))+2.2;const ex=XR[a.i]+dx*h-dz*q,ez=ZR[a.j]+dz*h+dx*q;
    const L=dist2(p.x,p.z,ex,ez),n=Math.max(3,Math.round(L/2.4));const cx=str?(p.x+ex)/2:(a.dx?ex:p.x),cz=str?(p.z+ez)/2:(a.dz?ez:p.z);for(let t=1;t<n;t++){const u=t/n,v=1-u;a.path.push({x:v*v*p.x+2*u*v*cx+u*u*ex,z:v*v*p.z+2*u*v*cz+u*u*ez,v:str?11:right?5:5.8,jn:1})}this.lanePts(a,a.i,a.j,dx,dz,k)},
  spawn(px,pz){if(px<-330&&(px<-480||Math.random()<.5)){const s=REG.spawn(px,pz);if(!s)return;const{a,id,p}=s,q=a.path[id+1]||p,yaw=Math.atan2(q.x-p.x,q.z-p.z);a.idx=id;const c=new Car(G.scene,pick(['rapid','rapid','sport35','titan','prinz','kombi','bulli','foerster','flitzer','sedan','sedan','pickup','pickup','suv','coupe','fuchs','cabrio','kreuzer','taxi','donner']),p.x,p.z,yaw);c.ai=a;c.driver='npc';c.dum.visible=true;c.vx=Math.sin(yaw)*8;c.vz=Math.cos(yaw)*8;return c}for(let q=0;q<12;q++){const vert=Math.random()<.5;const i=Math.floor(rnd(XR.length)),j=Math.floor(rnd(ZR.length)),s=Math.random()<.5?1:-1;const dx=vert?0:s,dz=vert?s:0;if(!nodeOk(i+dx,j+dz))continue;const a={i,j,path:[],k:0,idx:0,stuck:0,ign:0,stun:0,panic:0};this.lanePts(a,i,j,dx,dz,Math.floor(rnd(2)));const id=2+Math.floor(rnd(a.path.length-8)),p=a.path[id],d=dist2(p.x,p.z,px,pz);if(d>170||d<62)continue;if(d<125&&G.inView(p.x,p.z))continue;if(Cars.some(c=>dist2(c.x,c.z,p.x,p.z)<11))continue;
      const key=pick(['rapid','rapid','sport35','titan','prinz','flitzer','kombi','bulli','foerster','kron','hornisse','sedan','sedan','sedan','taxi','coupe','pickup','suv','cabrio','taxi',Math.random()<.4?pick(['vento','keil','donner','falter','furia','blitz','kreuzer']):'sedan','kreuzer','coupe']);a.idx=id;const c=new Car(G.scene,key,p.x,p.z,Math.atan2(dx,dz));c.ai=a;c.driver='npc';c.dum.visible=true;c.vx=dx*8;c.vz=dz*8;return c}},
  drive(c,dt){const a=c.ai,I=c.in;I.hb=0;if(a.stun>0){a.stun-=dt;I.th=0;I.br=c.vf>.5?1:0;I.st=0;return}
    if(a.path.length-a.idx<(RC0(a)?30:16))this.extend(a);if(a.plan&&!a.plan.length&&a.path.length-a.idx<18){a.arrived=true;I.th=0;I.br=c.vf>.3?.7:0;I.st=0;return}if(a.idx>40){a.path.splice(0,30);a.idx-=30}
    let g=0;while(g++<6&&a.idx<a.path.length-3){const p=a.path[a.idx],q=a.path[a.idx+1];const dx=q.x-p.x,dz=q.z-p.z;if((c.x-p.x)*dx+(c.z-p.z)*dz>dx*dx+dz*dz)a.idx++;else break}
    const v=c.speed,RC=a.race,pv=q=>RC?(q.jn?RC.turn:q.stop||q.v<11?RC.v*.78:RC.v):q.v;const la=Math.min(a.path.length-1,a.idx+1+Math.round((2.6+v*.42)/2.5)),T0=a.path[la];const e=wrap(Math.atan2(T0.x-c.x,T0.z-c.z)-c.yaw);I.st=clamp(e*2.4,-1,1);
    let vt=a.panic>0?19:pv(a.path[a.idx]);if(a.panic>0)a.panic-=dt;for(let k=1;k<(RC?20:9)&&a.idx+k<a.path.length;k++){const p=a.path[a.idx+k];const w=pv(p);if(w<vt)vt=Math.min(vt,Math.sqrt(w*w+2*(RC?6.5:3.6)*Math.max(0,k*2.5-2)))}
    let red=false;if(!(a.panic>0)&&!RC)for(let k=0;k<11&&a.idx+k<a.path.length;k++){const p=a.path[a.idx+k];if(p.stop){const ph=sigPhase(p.stop[0],p.stop[1],Welt.uhr()),d=k*2.5;if(ph===2||ph===1&&d>v*1.0){vt=Math.min(vt,Math.sqrt(2*4.2*Math.max(0,d-1.2)));red=true;if(d<2.5)vt=0}break}}
    // Hindernisse entlang des Weges
    let gap=99,who=null;if(RC){for(const o of Cars){if(o===c||o.dead)continue;const[lx,lz]=c.local(o.x,o.z);if(lz>-1&&lz<9+v*.7&&Math.abs(lx)<2.5&&o.speed<v+2)I.st=clamp(I.st+(lx>0?-1:1)*(1-lz/(10+v*.7))*.55,-1,1)}}else if(a.ign<=0){const N=Math.min(a.path.length-a.idx,5+Math.ceil(v*1.1));const test=(x,z,r,own)=>{const d0=dist2(x,z,c.x,c.z);if(d0>38)return;const[lx,lz]=c.local(x,z);if(lz<-.5)return;for(let k=0;k<N;k++){const p=a.path[a.idx+k];if((p.x-x)**2+(p.z-z)**2<r*r){const gg=lz-c.L2-own;if(gg<gap){gap=gg;return 1}break}}};
      for(const o of Cars){if(o===c)continue;const d=dist2(o.x,o.z,c.x,c.z);if(d>36)continue;const f=[o.fx,o.fz];let h=0;for(const q of[-.62,0,.62])if(test(o.x+f[0]*o.L2*q,o.z+f[1]*o.L2*q,2.05,1.4))h=1;if(h)who=o}
      for(const p of G.actors)if(p.onFoot&&!p.gone&&test(p.x,p.z,1.75,.5))who=p}
    if(gap<30){const vo=who&&who.t?Math.max(0,(who.vx*c.fx+who.vz*c.fz)):0;vt=Math.min(vt,Math.max(0,vo*.9)+Math.sqrt(2*3.8*Math.max(0,gap-2.2)));if(gap<1.6)vt=0}
    if(v<.6&&!red){a.stuck+=dt;if(a.stuck>4&&a.ign<=0){a.ign=1.6;a.stuck=1;if(Math.random()<.5)Snd.play('horn2',c.x,c.z)}}else if(v>2)a.stuck=0;if(a.ign>0){a.ign-=dt;if(!c.boss&&!RC)vt=Math.min(vt,4.5)}
    a.wait=v<.6?(a.wait||0)+dt:0;const er=vt-v;I.th=er>.3?clamp(er*.35,.15,RC?1:.8):0;I.br=er<-.8?clamp(-er*.35,.12,1):vt<.2&&v>.05?.6:0;if(c.vf<-.3)I.th=.5},
  update(dt){const P=G.player,px=P.x,pz=P.z;this.t-=dt;if(this.t<=0){this.t=.28;let n=0;for(const c of Cars.slice()){if(c.keep||c.nf||c===P.car)continue;const d=dist2(c.x,c.z,px,pz);if(d>100&&Welt.nah(c.x,c.z)){if(c.ai)n++;continue}if(c.ai){n++;if(d>195||(c.ai.wait>14&&!G.inView(c.x,c.z)&&d>40)){c.remove();n--}}else if(c.slot){if(d>150&&!c.touched){c.slot.car=null;c.remove()}else if(d>190){c.slot.car=null;c.remove()}}else if(!c.police&&d>130&&!G.inView(c.x,c.z))c.remove()}
      if(n+Welt.nA<this.budget()*(G.hour<5?.6:1))this.spawn(px,pz);else if(Welt.nA&&n&&n+Welt.nA>this.budget()*1.3&&Math.random()<.5){const c=Cars.find(c=>c.ai&&!c.nf&&!c.keep&&!c.police&&c!==P.car&&dist2(c.x,c.z,px,pz)>35&&!G.inView(c.x,c.z)&&!Welt.nah(c.x,c.z,24));if(c)c.remove()}
      const rad=SET.q==='niedrig'?80:120;let pk=Cars.filter(c=>c.slot).length;for(const s of this.slots){if(s.car||s.used>G.time||!s.fest&&pk>(SET.q==='niedrig'?8:16))continue;const d=dist2(s.x,s.z,px,pz);if(d<rad&&(d>48||!G.started||!G.inView(s.x,s.z))&&(d>70||!G.inView(s.x,s.z)||!G.started)&&!Cars.some(c=>dist2(c.x,c.z,s.x,s.z)<5.5)){const t=CT[s.key];const c=new Car(G.scene,s.key,s.x,s.z,s.yaw,s.gcol??t.cols[s.ci%t.cols.length]);c.slot=s;s.car=c;if(s.gang)c.gang=s.gang;pk++}}}
    for(const c of Cars)if(c.ai&&!c.dead)this.drive(c,dt);else if(!c.driver&&c!==P.car){c.in.th=c.in.st=c.in.hb=0;c.in.br=0}}
};

// ---------- Fußgänger, Gauner, Polizisten ----------
const PIN=3.1;
const cornerPos=(i,j,a,b)=>{const x=BX(i),z=BZ(j);return[a?x[1]-PIN:x[0]+PIN,b?z[1]-PIN:z[0]+PIN]};
let actorId=0;
class Ped{
  constructor(role,kind,x,z){this.id=++actorId;this.role=role;this.h=new Human(G.scene,kind);this.x=x;this.z=z;this.y=groundY(x,z);this.yaw=rnd(TAU);this.vx=this.vz=this.vy=0;this.v=0;this.hp=role==='cop'?70:role==='thug'?60:40;this.maxhp=this.hp;this.st='walk';this.t=0;this.down=0;this.downT=0;this.hit=0;this.punch=0;this.onFoot=true;this.cd=rnd(1);this.sp=rnd(1.15,1.7);this.gun=null;this.recoil=0;this.brave=Math.random()<.22;this.seed=rnd(-1,1);this.face=0;this.stuck=0;this.phone=Math.random()<.15;this.lx=x;this.lz=z;this.r=.32;if(/^(civ|beach)/.test(kind)){this.h.tint(this.tn=Math.floor(Math.random()*8));this.h.root.scale.setScalar(rnd(.955,1.045))}G.actors.push(this)}
  get alive(){return this.hp>0}
  remove(){if(this.gone)return;this.gone=true;this.h.dispose(G.scene);const k=G.actors.indexOf(this);if(k>=0)G.actors.splice(k,1)}
  goTo(x,z,sp,dt){const d=dist2(x,z,this.x,this.z);if(d<.05){this.want=0;return 0}this.yaw=dampA(this.yaw,Math.atan2(x-this.x,z-this.z),7,dt);this.want=sp;return d}
  hurt(dmg,sx,sz,by,kind){if(!this.alive||this.gone)return;this.fix=false;if(this.gang&&this.ally&&by==='player')return;if(this.st==='act'||this.st==='innen'&&this.role==='civ'){this.act=null;this.st='walk'}if(this.gang)Gangs.streit(this,by);if(this.aufg&&by==='player'){G.crime(.6,this,'Angriff')}this.hp-=dmg;this.hit=1;this.lastBy=by;const d=dist2(sx,sz,this.x,this.z)||1;if(by==='player')this.byP=true;
    if(this.hp<=0){this.hp=0;if(this.gang)Gangs.tot(this,by);if(by==='player'&&kind!=='car'&&this.role!=='civ'&&!G.actors.some(a=>a!==this&&a.alive&&(a.role==='thug'&&a.st==='fight'))&&G.actors.length&&dist2(this.x,this.z,G.player.x,G.player.z)<12)G.slowT=.32;this.fall((this.x-sx)/d*(kind==='car'?0:2.4),(this.z-sz)/d*(kind==='car'?0:2.4),1);if(by==='player'){G.stats.ko++;if(this.role!=='cop'||1)G.dropCash(this.x+rnd(-.5,.5),this.z+rnd(-.5,.5),this.role==='thug'?rnd(60,140):this.role==='cop'?rnd(30,70):rnd(12,65));if(this.role!=='civ')Waffen.beute(this);G.crime(this.role==='cop'?3:this.role==='thug'?.0:kind==='car'?1.1:1.2,this,this.role==='cop'?'Angriff auf Polizisten':'Körperverletzung')}}
    else{if(kind==='punch'&&(dmg>18||Math.random()<.18))this.fall((this.x-sx)/d*3,(this.z-sz)/d*3,0);else{this.x+=(this.x-sx)/d*.12;this.z+=(this.z-sz)/d*.12}
      if(by==='player'){if(this.role==='civ'){if(this.brave&&kind==='punch')this.st='fight';else this.scare(sx,sz,9);G.crime(.5,this,'Angriff')}else if(this.role==='cop')G.crime(2,this,'Angriff auf Polizisten');else this.st='fight'}}
    Snd.play('grunt',this.x,this.z)}
  fall(vx,vz,ko){this.down=Math.max(this.down,.01);this.downT=ko?1e9:rnd(1.6,2.6);this.vx=vx;this.vz=vz;const f=vx*Math.sin(this.yaw)+vz*Math.cos(this.yaw);this.face=f>0?1:0;this.punch=0}
  scare(x,z,t){if(!this.alive||this.role!=='civ')return;this.fix=false;this.act=null;if(this.ins){this.st='cower';this.t=20;return}if(this.st!=='flee'&&Math.random()<.5)Snd.play('scream',this.x,this.z);this.st=Math.random()<.12&&this.st!=='flee'?'cower':'flee';this.t=t+rnd(4);this.fx=x;this.fz=z}
  pickCorner(){const a=this.nav;if(!a){const i=clamp(Math.floor((this.x+400)/100),0,6),j=clamp(Math.floor((this.z+400)/100),0,7);const m=BX(i),n=BZ(j);this.nav={i,j,a:this.x>(m[0]+m[1])/2?1:0,b:this.z>(n[0]+n[1])/2?1:0};return}
    const r=Math.random();if(r<.30){ // Straße queren
      const o=[];const di=a.a?1:-1,dj=a.b?1:-1;if(a.i+di>=0&&a.i+di<7)o.push([di,0]);if(a.j+dj>=0&&a.j+dj<8)o.push([0,dj]);if(o.length){const[q,w]=pick(o);a.cross={i:a.i+(a.a?1:0),j:a.j+(a.b?1:0),ns:!!w};a.i+=q;a.j+=w;if(q)a.a=1-a.a;else a.b=1-a.b;return}}
    if(Math.random()<.5)a.a=1-a.a;else a.b=1-a.b}
  think(dt){const P=G.player;this.want=0;if(this.st==='innen'){Innen.think(this,dt);return}if(this.gang){Gangs.think(this,dt);return}if(this.st==='act'){const d=dist2(P.x,P.z,this.x,this.z);this.look=d<4.5&&!P.car?1:0;if(P.car&&P.car.speed>7&&d<9){this.scare(P.x,P.z,4);return}if(!this.fix&&this.stuck>2)this.st='walk';return}
    if(this.role==='civ'){
      if(this.st==='flee'){this.t-=dt;const d=dist2(this.x,this.z,this.fx,this.fz)||1;let ax=(this.x-this.fx)/d,az=(this.z-this.fz)/d;if(this.stuck>.4){const s=this.id%2?1:-1;[ax,az]=[-az*s,ax*s]}this.goTo(this.x+ax*5,this.z+az*5,5.2+this.sp*.5,dt);if(this.t<=0){this.st='walk';this.nav=null}}
      else if(this.st==='cower'){this.t-=dt;if(this.t<=0){this.st='walk'}}
      else if(this.st==='fight'){if(!P.alive||dist2(P.x,P.z,this.x,this.z)>16||P.car){this.st='walk'}else this.brawl(dt)}
      else if(this.st==='idle'){this.t-=dt;if(!this.act&&!this.beach)this.act=pick(['smoke','phone','schau','cross','schau']),this.hold=this.act==='smoke'?'kippe':null;if(this.t<=0){this.act=null;this.hold=null;this.st='walk';this.nav=this.nav}}
      else if(this.beach){if(!this.tgt||dist2(this.x,this.z,...this.tgt)<1){this.tgt=[this.beach===2?rnd(322,356):rnd(309.5,316),clamp(this.z+rnd(-45,45),-390,390)];if(Math.random()<.4){this.st='idle';this.t=rnd(3,9)}}this.goTo(...this.tgt,this.sp,dt)}
      else if(this.x<-412)REG.pedStep(this,dt);
      else{if(!this.nav)this.pickCorner();const a=this.nav,c=cornerPos(a.i,a.j,a.a,a.b);if(a.cross){const g=(a.cross.i+a.cross.j)%2,uh=Welt.uhr(),ph=sigPhase(g,a.cross.ns,uh),st=(a.cross.ns?(uh+(g?11:0)):(uh+(g?11:0)+11))%SIG_T;if(!a.go){if(ph===0&&st<3.2)a.go=1;else return}}
        const d=this.goTo(c[0],c[1],a.cross?this.sp*1.45:this.sp,dt);if(d<.9){a.cross=null;a.go=0;this.pickCorner();if(Math.random()<.12){this.st='idle';this.t=rnd(4,11)}}else if(this.stuck>1.4){this.stuck=0;a.cross=null;a.go=0;this.pickCorner()}}
      // Autos ausweichen
      if(P.car&&P.car.speed>6){const c=P.car,d=dist2(c.x,c.z,this.x,this.z);if(d<17){const[lx,lz]=c.local(this.x,this.z);if(lz>0&&Math.abs(lx)<2.6&&this.st!=='flee'&&(this.dodge=(this.dodge||0)+dt)>.18){this.st='flee';this.t=2.6;this.fx=c.x+(lx>0?-1:1)*Math.cos(c.yaw)*4;this.fz=c.z-(lx>0?-1:1)*Math.sin(c.yaw)*4;if(Math.random()<.4)Snd.play('scream',this.x,this.z)}}else this.dodge=0}}
    else if(this.role==='thug'){if(this.st==='guard'){if(P.alive&&dist2(P.x,P.z,this.x,this.z)<(this.see||9)&&!G.cut)this.st='fight'}else if(P.alive)this.brawl(dt)}
    else if(this.role==='cop')Police.think(this,dt)}
  brawl(dt){const P=G.player,d=dist2(P.x,P.z,this.x,this.z);if(this.gun){Kampf.taktik(this,P,d,dt);return}this.cd-=dt;if(this.gun){const vis=d<34&&los(this.x,this.z,P.x,P.z);if(vis){this.yaw=dampA(this.yaw,Math.atan2(P.x-this.x,P.z-this.z),9,dt);if(d>17)this.want=3;if(this.cd<=0&&!P.down){this.cd=rnd(.9,1.7);G.npcShoot(this,.055+d*.0012,8)}}else this.goTo(P.x,P.z,4.2,dt);return}
    if(P.car){if(d>4)this.goTo(P.x,P.z,5,dt);return}if(d>1.25)this.goTo(P.x,P.z,d>4?5.4:2.6,dt);else{this.yaw=dampA(this.yaw,Math.atan2(P.x-this.x,P.z-this.z),10,dt);if(this.cd<=0&&!P.down&&P.st!=='enter'){this.cd=rnd(.85,1.5);this.punch=.001;this.parm=this.parm===1?0:1;this.hitDone=false}}}
  update(dt){const P=G.player,far=dist2(this.x,this.z,P.x,P.z);this.want=0;
    if(this.fix&&this.alive&&!this.down||this.ins&&this.st==='innen'&&this.act&&this.alive&&!this.down){this.think(dt);if(this.fix||this.st==='innen'){this.v=this.vReal=0;this.y=(this.ins?0:groundY(this.x,this.z))+(this.sy||0);if(this.hit>0)this.hit=Math.max(0,this.hit-dt*4);this.zeig(dt,far);return}}
    if(this.hit>0)this.hit=Math.max(0,this.hit-dt*4);if(this.recoil>0)this.recoil-=dt*6;
    if(this.downT>0||!this.alive){this.down=damp(this.down,1,this.vy?5:9,dt);this.downT-=dt;const g=groundY(this.x,this.z);this.vy-=16*dt;this.y+=this.vy*dt;if(this.y<=g){this.y=g;this.vy=Math.abs(this.vy)>3?-this.vy*.25:0;const f=Math.exp(-4.5*dt);this.vx*=f;this.vz*=f}this.x+=this.vx*dt;this.z+=this.vz*dt;pushOut(this,.35);this.deadT=(this.deadT||0)+(this.alive?0:dt);if(this.alive&&this.downT<=0){this.down=.99;this.deadT=0}}
    else{if(this.down>0){this.down=Math.max(0,this.down-dt*1.6);this.vx=this.vz=0}else this.think(dt);
      if(this.lahm>0){this.lahm-=dt;this.want*=.45}const w=this.down>0?0:this.want;this.v=damp(this.v,w,8,dt);const ox=this.x,oz=this.z;this.x+=Math.sin(this.yaw)*this.v*dt;this.z+=Math.cos(this.yaw)*this.v*dt;pushOut(this,.32);
      for(const o of G.actors)if(o!==this&&o.onFoot&&!o.down){const dx=this.x-o.x,dz=this.z-o.z,q=dx*dx+dz*dz;if(q<.36&&q>1e-6){const l=Math.sqrt(q),k=(.6-l)*.5;this.x+=dx/l*k;this.z+=dz/l*k}}
      if(far<60)for(const c of Cars){if(dist2(c.x,c.z,this.x,this.z)>4)continue;pushFromCar(this,c,.32)}
      if(this.x>364&&!this.ins)this.x=364;if(this.x<-407&&REG.wet(this.x,this.z)){this.x=ox;this.z=oz;this.yaw+=2}const mv=dist2(ox,oz,this.x,this.z)/dt;this.stuck=w>.5&&mv<w*.35?this.stuck+dt:Math.max(0,this.stuck-dt);this.vReal=damp(this.vReal||0,mv,10,dt);this.y=damp(this.y,groundY(this.x,this.z),14,dt)}
    if(this.punch>0){this.punch+=dt*2.6;if(this.punch>.32&&!this.hitDone&&this.foe&&this.foe!==P){this.hitDone=true;const f=this.foe;if(dist2(f.x,f.z,this.x,this.z)<1.7&&f.alive){G.schuetze=this;f.hurt(rnd(9,16),this.x,this.z,'npc','punch');Snd.play('punch',f.x,f.z)}}if(this.punch>.32&&!this.hitDone){this.hitDone=true;if(dist2(P.x,P.z,this.x,this.z)<1.6&&!P.car){G.hurtPlayer(this.role==='cop'?9:7,this.x,this.z,'punch')}else Snd.play('swing',this.x,this.z)}if(this.punch>=1)this.punch=0}
    this.zeig(dt,far)}
  zeig(dt,far){const P=G.player;
    if(far<70||(G.frame+this.id)%4===0){const k=far<70?1:4,h=this.h;h.root.visible=true;h.root.position.set(this.x,this.y,this.z);h.root.rotation.y=this.yaw;h.lod(far);h.weapon(this.gun&&(this.st==='fight'||this.role==='cop')?this.gun:null);
      const aim=!!this.gun&&!this.down&&(this.role==='cop'?this.aiming:this.st==='fight');h.near=far<26;const lk=(this.look||this.role==='civ'&&this.st==='talk'||this.ins&&this.look>0)&&far<9;h.hold(this.act&&!this.down&&this.alive&&far<45?this.hold||(this.act==='hocker'||this.act==='drink'?'glas':this.act==='wisch'?'tuch':null):null);h.pose(dt*k,{act:this.st==='fight'||this.st==='flee'||this.down?null:this.act==='lehn2'?'cross':this.act,look:lk?wrap(Math.atan2(P.x-this.x,P.z-this.z)-this.yaw):0,hurt:this.alive&&this.hp<this.maxhp*.45,v:this.vReal||0,down:this.down,seed:this.seed,face:this.face,punch:this.punch,punchArm:this.parm,hit:this.hit,fight:this.st==='fight',aim,recoil:this.recoil,two:!!(this.gun&&WDATEN[this.gun].two),trag:!!this.gun,duck:this.dk=damp(this.dk||0,this.duck&&this.alive&&!this.down?1:0,9,dt*k),cower:this.st==='cower',phone:this.calling||(this.phone&&this.st==='idle'),talk:this.st==='talk',hands:this.st==='hands',sit:this.lounge,lounge:this.lounge});if(h.puff){h.puff=0;Fx.smoke(this.x+Math.sin(this.yaw)*.18,this.y+h.rig.eyeY-.07+h.hipY,this.z+Math.cos(this.yaw)*.18,{a:.17,s:.09,s2:.75,l:1.9,vy:.35,vx:Math.sin(this.yaw)*.3,vz:Math.cos(this.yaw)*.3})}}}
}
function pushFromCar(o,c,r){if(c===o.car||Math.abs((o.y||0)-c.y)>1.8)return false;const[lx,lz]=c.local(o.x,o.z);const cx=clamp(lx,-c.W2,c.W2),cz=clamp(lz,-c.L2,c.L2);let dx=lx-cx,dz=lz-cz,d=Math.hypot(dx,dz);if(d>=r)return false;let nx,nz,push;if(d>1e-4){nx=dx/d;nz=dz/d;push=r-d}else{const a=c.W2-Math.abs(lx),b=c.L2-Math.abs(lz);if(a<b){nx=Math.sign(lx)||1;nz=0;push=a+r}else{nx=0;nz=Math.sign(lz)||1;push=b+r}}
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw);const wx=nx*k+nz*s,wz=-nx*s+nz*k;const rel=c.vx*wx+c.vz*wz;o.x+=wx*push;o.z+=wz*push;return rel}

const Peds={t:0,budget(){return Math.round((SET.q==='niedrig'?9:SET.q==='mittel'?15:22)*Tempo.menge())},
  spawn(px,pz){if(px<-430){const s=REG.pedSpawn(px,pz);if(!s)return null;const p=new Ped('civ','civ'+Math.floor(rnd(CIVS.length)),s.x,s.z);return p}const beach=px>210&&Math.random()<.45;for(let q=0;q<10;q++){let x,z,kind='civ'+Math.floor(rnd(CIVS.length)),b=0;if(beach){b=Math.random()<.55?2:1;x=b===2?rnd(322,356):rnd(309.5,316);z=pz+rnd(-90,90);if(Math.abs(z)>390)continue;if(b===2||Math.random()<.5)kind='beach'+Math.floor(rnd(BEACHERS.length))}
      else{const i=clamp(Math.floor((px+rnd(-90,90)+400)/100),0,6),j=clamp(Math.floor((pz+rnd(-90,90)+400)/100),0,7),a=cornerPos(i,j,0,0),c=cornerPos(i,j,1,1),t=Math.random();if(Math.random()<.5){x=lerp(a[0],c[0],t);z=Math.random()<.5?a[1]:c[1]}else{z=lerp(a[1],c[1],t);x=Math.random()<.5?a[0]:c[0]}}
      const d=dist2(x,z,px,pz);if(d<14||d>105||(d<62&&G.started&&G.inView(x,z)))continue;let bad=false;for(const s of near(x,z,.6))if(s.t===2?polyIn(s.P,x,z):s.t===0?(x>s.x0-.4&&x<s.x1+.4&&z>s.z0-.4&&z<s.z1+.4):dist2(x,z,s.x,s.z)<s.r+.4)bad=true;if(bad)continue;const p=new Ped('civ',kind,x,z);p.beach=b;return p}},
  update(dt){const P=G.player;this.t-=dt;if(this.t<=0){this.t=.22;let n=0;for(const p of G.actors.slice()){if(!p.role||p.keep||p.nf)continue;const d=dist2(p.x,p.z,P.x,P.z);if(p.alive&&d>90&&Welt.nah(p.x,p.z,110)){if(p.role==='civ')n++;continue}if(p.role==='civ'){n++;if(d>125||(!p.alive&&p.deadT>16&&!G.inView(p.x,p.z))||p.deadT>45){p.remove();n--}}else if(!p.alive&&p.deadT>14&&(!G.inView(p.x,p.z)||p.deadT>40))p.remove()}
      const b=this.budget()*(G.hour<5||G.hour>23?.55:1);if(n+Welt.nC<b)this.spawn(P.x,P.z);else if(Welt.nC&&n&&n+Welt.nC>b*1.3&&Math.random()<.5){const p=G.actors.find(p=>p.role==='civ'&&!p.keep&&!p.nf&&!p.ins&&!p.calling&&dist2(p.x,p.z,P.x,P.z)>24&&!G.inView(p.x,p.z)&&!Welt.nah(p.x,p.z,16));if(p)p.remove()}}
    for(const p of G.actors.slice())if(p.role&&!p.ins)p.update(dt)}
};

// ---------- Polizei & Fahndung ----------
const Police={heat:0,stars:0,unseen:0,seen:false,lx:0,lz:0,t:0,pending:[],bust:0,bustZ:2.8,th:[0,1,3.5,7.5,13,19,26],
  add(h,what){const o=this.stars;this.heat=Math.min(30,this.heat+h);let s=0;for(let k=1;k<=6;k++)if(this.heat>=this.th[k])s=k;if(h>0&&s<1){s=1;this.heat=Math.max(this.heat,1)}this.stars=Math.max(o,s);this.unseen=0;this.lx=G.player.x;this.lz=G.player.z;if(this.stars>o){Snd.play('star');HUD.flashStars();if(o===0)HUD.msg((what?what+': ':'')+'Die Polizei sucht dich!')}},
  setStars(n){if(n>this.stars){this.heat=Math.max(this.heat,this.th[n]);this.stars=n;this.unseen=0;this.lx=G.player.x;this.lz=G.player.z;Snd.play('star');HUD.flashStars()}},
  clear(m){if(this.stars&&m)HUD.msg(m);this.heat=0;this.stars=0;this.unseen=0;this.bust=0;this.pending.length=0;for(const c of Cars)if(c.police&&!c.nf){c.siren=false;c.chase=false}for(const a of G.actors)if(a.role==='cop'){a.aiming=false}},
  crime(h,x,z,vict,what){h*=.55;if(h<.2)return;const P=G.player;if(this.stars>0){if(this.seen||h>=2)this.add(h*.8,what);else this.add(h*.35,what);return}
    const small=h<.5;
    for(const c of Cars)if(c.police&&!c.dead&&dist2(c.x,c.z,x,z)<34&&los(c.x,c.z,x,z)){this.add(h,what);return}for(const a of G.actors)if(a.role==='cop'&&a.alive&&dist2(a.x,a.z,x,z)<28){this.add(h,what);return}
    if(small||this.pending.length||Math.random()<.5)return;let w=null,bd=24;for(const a of G.actors)if(a.role==='civ'&&a.alive&&!a.down&&a!==vict){const d=dist2(a.x,a.z,x,z);if(d<bd&&los(a.x,a.z,P.x,P.z)){bd=d;w=a}}if(!w&&vict&&vict.alive&&vict.role==='civ'&&what!=='Angriff')w=vict;if(w){this.pending.push({w,t:rnd(6,8),h,what});w.st='flee';w.t=8;w.fx=P.x;w.fz=P.z;w.calling=true;HUD.msg('Ein Zeuge ruft die Polizei!')}},
  carThink(c,dt){const P=G.player,I=c.in,t=c.pl;I.hb=0;I.th=I.br=I.st=0;const wanted=this.stars>0;c.siren=wanted&&c.crew>0;if(!c.crew)return;const tx=this.seen?P.x:this.lx,tz=this.seen?P.z:this.lz,d=dist2(c.x,c.z,tx,tz),v=c.speed;
    if(!wanted){t.idle=(t.idle||0)+dt;if(!c.ai){I.br=v>.2?.5:0}return}
    if(t.rev>0){t.rev-=dt;if(c.vf<1)I.br=.9;else I.br=1;I.st=t.rs;return}
    const pv=P.car?P.car.speed:P.v;
    if(d<(P.car?11:17)&&pv<3&&this.seen&&c.crew){t.stop=(t.stop||0)+dt;I.br=v>.3?1:0;if(v<1&&t.stop>.35){this.unload(c)}return}else t.stop=0;
    const vis=d<75&&los(c.x,c.z,tx,tz,1.2);let gx=tx,gz=tz;
    if(vis){if(P.car&&d>9){const lead=clamp(d/26,0,1.1);gx+=P.car.vx*lead;gz+=P.car.vz*lead}}else{t.rt=(t.rt||0)-dt;if(t.rt<=0||!t.path){t.rt=.8;t.path=route(c.x,c.z,tx,tz)}const a=pathAim(c.x,c.z,t.path,10+v*.5);gx=a[0];gz=a[1];t.turn=a[2]}
    const near2=Math.hypot(gx-c.x,gz-c.z);const e=wrap(Math.atan2(gx-c.x,gz-c.z)-c.yaw);let st=clamp(e*2.1,-1,1);
    // Hindernissen ausweichen
    const look=5+v*.6;for(const s of[.32,-.32]){const a=c.yaw+s*.55,r=rayStatic(c.x,.8,c.z,Math.sin(a),0,Math.cos(a),look,true);if(r<look)st=clamp(st-Math.sign(s)*(1-r/look)*1.3,-1,1)}
    for(const o of Cars){if(o===c||o===P.car)continue;const[lx,lz]=c.local(o.x,o.z);if(lz>0&&lz<look+3&&Math.abs(lx)<2.3)st=clamp(st+(lx>0?-1:1)*(1-lz/(look+4))*1.2,-1,1)}
    I.st=st;let vt=vis?lerp(13,CT.police.max*(this.stars>3?.9:.78),clamp((d-8)/60,0,1)):24;vt=Math.min(vt,lerp(vt,9,clamp((Math.abs(e)-.22)/.8,0,1)));if(!vis)vt=Math.min(vt,7+(t.turn||99)*.42);if(this.stars<3&&P.car&&d<9)vt=Math.min(vt,pv+4);if(!P.car&&d<22)vt=Math.min(vt,8);
    if(v<vt)I.th=clamp((vt-v)*.3,.25,1);else if(v>vt+2.5)I.br=clamp((v-vt)*.18,.1,1);if(Math.abs(e)>1.2&&v>9)I.hb=1;
    if(v<1&&I.th>.2)t.stuck=(t.stuck||0)+dt;else t.stuck=0;if(t.stuck>1.1){t.rev=1.1;t.rs=-Math.sign(st||1);t.stuck=0}},
  unload(c){const n=c.crew;c.crew=0;c.driver=null;c.dum.visible=false;c.siren=true;for(let k=0;k<n;k++){const s=k?-1:1,w=c.world(s*(c.W2+.6),.2);const a=new Ped('cop',k?'cop2':'cop',w[0],w[1]);pushOut(a,.35);a.yaw=c.yaw;a.carRef=c;a.st='cop'}Snd.play('door',c.x,c.z)},
  think(a,dt){const P=G.player;a.aiming=false;if(!this.stars){const c=a.carRef;if(c&&!c.gone&&!c.dead){const w=c.world(1.6,.2);if(a.goTo(w[0],w[1],1.7,dt)<1.2&&!G.inView(a.x,a.z)){}}return}
    const d=dist2(a.x,a.z,P.x,P.z);const vis=d<48&&los(a.x,a.z,P.x,P.z);a.cd-=dt;const c=a.carRef;
    if(P.car&&P.car.speed>5&&c&&!c.gone&&!c.dead&&c!==P.car&&d>16){const w=c.world(c.W2+.5,.2);if(a.goTo(w[0],w[1],6,dt)<1.5){a.remove();c.crew++;c.driver='cop';c.dum.visible=true}return}
    if(!vis){const p=route(a.x,a.z,this.seen?P.x:this.lx,this.seen?P.z:this.lz);const q=d<40?[this.seen?P.x:this.lx,this.seen?P.z:this.lz]:p[0];a.goTo(q[0],q[1],5.4,dt);if(a.stuck>.6)a.yaw+=1.4;return}
    const lethal=this.stars>=3;if(!lethal||(d<2.2&&this.stars<5&&!P.armed)){a.gun=null;if(d>1.05)a.goTo(P.x,P.z,d>5?6.3:4,dt);else a.yaw=dampA(a.yaw,Math.atan2(P.x-a.x,P.z-a.z),10,dt);
      if(d<1.5&&!P.down&&P.st!=='enter'){const slow=P.car?P.car.speed<1.5:P.v<2.5;if(slow&&!(P.punch>0))this.bustNear=true;else if(a.cd<=0&&!P.car){a.cd=1.2;a.punch=.001;a.hitDone=false;a.parm=a.parm?0:1}}}
    else{a.gun=this.stars>=5?'smg':'pistol';a.aiming=true;if(!P.car&&d>5){a.cd+=dt;Kampf.taktik(a,P,d,dt,{st:.08,dmg:4,cd:1.7});a.cd-=dt;a.aiming=!a.duck;return}a.yaw=dampA(a.yaw,Math.atan2(P.x-a.x,P.z-a.z),9,dt);if(d>13)a.want=3.2;else if(d<4)a.want=-1;if(a.cd<=0){a.cd=this.stars>=5?rnd(.4,.8):rnd(1.3,2.3);G.npcShoot(a,(P.v>5||P.car?.12:.08)+d*.0015,4)}}},
  spawnCar(){const P=G.player;if(P.x<-400){for(let q=0;q<6;q++){const s=REG.spawn(P.x,P.z);if(!s)continue;const{a,id,p}=s,n=a.path[id+1]||p;let yaw=Math.atan2(n.x-p.x,n.z-p.z);const c=new Car(G.scene,Fahndung.will||Fahndung.key(),p.x,p.z,yaw,Fahndung.will?0x4a5238:Fahndung.kc);c.police=true;c.crew=2;c.pl={};c.driver='cop';c.dum.visible=true;c.vx=Math.sin(yaw)*10;c.vz=Math.cos(yaw)*10;return c}return}for(let q=0;q<20;q++){const s=Traffic.slots.length;const vert=Math.random()<.5,i=Math.floor(rnd(XR.length)),j=Math.floor(rnd(ZR.length));const t=rnd(.2,.8);let x,z,yaw;if(vert){if(j>=ZR.length-1)continue;x=XR[i]+(i===AVX?6:2.4)*(Math.random()<.5?1:-1);z=lerp(ZR[j]+14,ZR[j+1]-14,t);yaw=x<XR[i]?0:PI}else{if(i>=XR.length-1)continue;z=ZR[j]+(j===AVZ?6:2.4)*(Math.random()<.5?1:-1);x=lerp(XR[i]+14,XR[i+1]-14,t);yaw=z>ZR[j]?PI/2:-PI/2}
      const d=dist2(x,z,P.x,P.z);if(d<70||d>150||(G.inView(x,z)&&d<130)||Cars.some(c=>dist2(c.x,c.z,x,z)<9))continue;if(wrap(Math.atan2(P.x-x,P.z-z)-yaw)>PI/2||wrap(Math.atan2(P.x-x,P.z-z)-yaw)<-PI/2)yaw+=PI;const c=new Car(G.scene,Fahndung.will||Fahndung.key(),x,z,yaw,Fahndung.will?0x4a5238:Fahndung.kc);c.police=true;c.crew=2;c.pl={};c.driver='cop';c.dum.visible=true;c.vx=Math.sin(yaw)*10;c.vz=Math.cos(yaw)*10;return c}},
  update(dt){const P=G.player;this.bustNear=false;
    for(let k=this.pending.length-1;k>=0;k--){const p=this.pending[k];if(!p.w.alive||p.w.down>0||p.w.gone){p.w.calling=false;this.pending.splice(k,1);HUD.msg('Der Zeuge meldet nichts mehr.');continue}p.t-=dt;if(p.t<=0){p.w.calling=false;this.pending.splice(k,1);this.add(p.h,p.what);HUD.msg('Ein Zeuge hat dich der Polizei gemeldet.')}}
    let s=false;for(const c of Cars)if(c.police&&c.crew&&!c.dead&&dist2(c.x,c.z,P.x,P.z)<70&&los(c.x,c.z,P.x,P.z,1.2)){s=true;break}if(!s)for(const a of G.actors)if(a.role==='cop'&&a.alive&&!a.down&&dist2(a.x,a.z,P.x,P.z)<50&&los(a.x,a.z,P.x,P.z)){s=true;break}
    if(!s&&G.heli&&this.stars&&dist2(G.heli.x,G.heli.z,P.x,P.z)<48&&!(Math.abs(P.z)<8.5&&P.x<93))s=true;this.seen=s;
    if(this.stars>0){if(s){this.unseen=0;this.lx=P.x;this.lz=P.z}else{this.unseen+=dt;if(this.unseen>this.need())this.clear('Du hast die Polizei abgehängt.')}}
    this.t-=dt;const cars=Cars.filter(c=>c.police&&!c.dead&&!c.nf);if(this.t<=0){this.t=1.4;const want=[0,1,2,3,4,5,6][this.stars];if(cars.filter(c=>c.crew||dist2(c.x,c.z,P.x,P.z)<45).length<want)this.spawnCar();
      for(const c of cars){const d=dist2(c.x,c.z,P.x,P.z);if(c===P.car||c.keep)continue;if(d>(this.stars?185:110)&&!G.inView(c.x,c.z)||d>240)c.remove();else if(!this.stars&&c.crew&&!c.ai){this.toPatrol(c)}}
      for(const a of G.actors.slice())if(a.role==='cop'&&!a.nf&&(dist2(a.x,a.z,P.x,P.z)>(this.stars?95:50)&&!G.inView(a.x,a.z)))a.remove();
      if(!this.stars&&!cars.length&&Math.random()<.012){const c=this.spawnCar();if(c)this.toPatrol(c)}}
    for(const c of cars){if(c===P.car)continue;if(this.stars&&c.ai){c.ai=null}if(!c.ai)this.carThink(c,dt)}
    // Verhaftung
    if(P.car&&P.car.speed<1.2&&this.stars)for(const a of G.actors)if(a.role==='cop'&&a.alive&&!a.down&&dist2(a.x,a.z,P.x,P.z)<2.6)this.bustNear=true;
    if(this.bustNear&&P.alive&&this.stars){this.bust+=dt;if(this.bust>this.bustZ)G.busted()}else this.bust=Math.max(0,this.bust-dt*2);
    // Hubschrauber
    const H=G.heli;if(this.stars>=4&&!H)G.spawnHeli();if(H){if(this.stars<4){H.leave=true}const a=G.time*.35,tx=(s?P.x:this.lx)+Math.sin(a)*20,tz=(s?P.z:this.lz)+Math.cos(a)*20;if(H.leave){H.y+=6*dt;H.x+=20*dt;if(H.y>140){G.scene.remove(H.g);G.heli=null}}else{const px=H.x,pz=H.z;H.x=damp(H.x,tx,.9,dt);H.z=damp(H.z,tz,.9,dt);H.y=damp(H.y,36,.8,dt);H.vx=(H.x-px)/dt;H.vz=(H.z-pz)/dt}
      H.yaw=dampA(H.yaw,Math.atan2(P.x-H.x,P.z-H.z),2,dt);H.g.position.set(H.x,H.y,H.z);H.g.rotation.set(.12,H.yaw,0,'YXZ');H.rot.rotation.y+=dt*32;H.tail.rotation.x+=dt*40;H.beam.visible=World.night>.2&&!H.leave;if(H.beam.visible){const d=Math.hypot(P.x-H.x,H.y,P.z-H.z);H.beam.scale.set(4,d,4);H.beam.position.set(H.x,H.y-.8,H.z);H.beam.quaternion.setFromUnitVectors(_v1.set(0,-1,0),V3((P.x-H.x)/d,-H.y/d,(P.z-H.z)/d))}}},
  need(){return 4+this.stars*2},
  toPatrol(c){ // zurück in den Verkehr
    if(c.x<-407){const n=REG.near(c.x,c.z),a={path:[],idx:0,k:0,stuck:0,ign:0,stun:0,panic:0,i:0,j:0,dx:0,dz:0};let q=0;while(q<n.e.D.length-2&&n.e.D[q+1]<n.s)q++;const A=n.e.P[q],B=n.e.P[q+1],dir=(B[0]-A[0])*c.fx+(B[1]-A[1])*c.fz>=0?1:-1;REG.lane(a,n.e,dir);let b=0,bd=1e9;a.path.forEach((p,k)=>{const d=dist2(p.x,p.z,c.x+c.fx*6,c.z+c.fz*6);if(d<bd){bd=d;b=k}});a.idx=b;c.ai=a;c.siren=false;return}
    let b=null,bd=1e9;for(let i=0;i<XR.length;i++)for(let j=0;j<ZR.length;j++)for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){if(!nodeOk(i+dx,j+dz))continue;const mx=(XR[i]+XR[i+dx])/2-dz*2.4,mz=(ZR[j]+ZR[j+dz])/2+dx*2.4,d=dist2(mx,mz,c.x,c.z)+(1-(dx*c.fx+dz*c.fz))*22;if(d<bd){bd=d;b=[i,j,dx,dz]}}
    const a={path:[],idx:0,k:0,stuck:0,ign:0,stun:0,panic:0};Traffic.lanePts(a,b[0],b[1],b[2],b[3],0);let q=0,qd=1e9;a.path.forEach((p,k)=>{const d=dist2(p.x,p.z,c.x+c.fx*6,c.z+c.fz*6);if(d<qd){qd=d;q=k}});a.idx=q;c.ai=a;c.siren=false}
};
