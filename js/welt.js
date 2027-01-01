'use strict';
// ---------- Eine Welt für alle ----------
// Jeder Wagen und jede Figur gehört genau einem Spieler. Nur er rechnet sie, alle anderen zeigen sie als Spiegel.
// Wer näher dran ist, übernimmt. gid = Kennung, ow = Besitzstand (höher gewinnt, bei Gleichstand die kleinere Spielerkennung), nf = fremder Besitzer.
const WST=['walk','act','flee','fight','cower','idle','talk','hands','innen','post','guard','cop','weg'];
const WROL=['civ','thug','cop'],WGUN=[null,'pistol','shotgun','smg','rifle','magnum'],WREV={du:'x',bell:'b',geier:'g',kobra:'k',kohle:'h'},WREV2={x:'du',b:'bell',g:'geier',k:'kobra',h:'kohle'};
// Fremde Wagen fahren mit ihrer Geschwindigkeit weiter und gleiten auf die gemeldete Stelle, statt bei jeder Meldung zu springen
function gleiten(c,x,z,yaw,vx,vz,dt){const px=c.x+vx*dt,pz=c.z+vz*dt,ex=x-px,ez=z-pz,e=Math.hypot(ex,ez);if(!(e<5)||!c.gl){c.x=x;c.z=z;c.yaw=yaw;c.gl=1;return}let k=1-Math.exp(-(5+e*2)*dt);if(e<2.5&&e>.01)k=Math.min(k,(1.2+.16*Math.hypot(vx,vz)+e)*dt/e);c.x=px+ex*k;c.z=pz+ez*k;c.yaw=c.yaw+wrap(yaw-c.yaw)*(1-Math.exp(-13*dt))}
const Welt={E:new Map(),pre:Math.random().toString(36).slice(2,8),n:0,sq:0,rm:[],bann:new Map(),tr:new Map(),au:new Map(),pr:[],nA:0,nC:0,nS:0,eig:null,ptr:0,
  hier(){return G.inside&&Innen.cur?Math.round(Innen.cur.d.x)+','+Math.round(Innen.cur.d.z):''},
  freunde(){if(!Netz.an)return[];const h=this.hier(),o=[];for(const g of Netz.P.values())if(g.S.length&&G.now-g.seen<5&&!(g.fl&256)&&g.ins===h)o.push(g);return o},
  // Ist ein Freund in der Nähe? Dann darf dort nichts verschwinden oder aufploppen.
  nah(x,z,r=125){if(!Netz.an||!Netz.P.size)return false;for(const g of Netz.P.values())if(g.S.length&&G.now-g.seen<5&&!g.ins&&dist2(g.x,g.z,x,z)<r)return true;return false},
  kopf(){if(!Netz.an)return null;let L=null;for(const g of Netz.P.values())if(!g.fort&&g.peer<(L?L.peer:Netz.me))L=g;return L},
  // Ampeln laufen nach einer gemeinsamen Uhr
  uhr(){if(!Netz.an)return G.time;return((performance.timeOrigin+performance.now()-(this.uz||0))/1000)%79200},
  // ---------- Besitz ----------
  taugC(c){return!c.netz&&!c.film&&!c.stage&&!c.gone&&c!==Player.car&&c!==Netz.mein&&!(Player.st==='enter'&&Player.ec===c)},
  taugP(a,h){return!!a.role&&WROL.includes(a.role)&&!a.gone&&!!a.ins===!!h&&a!==Mission.people?.marisol&&a!==Mission.people?.otero&&!this.leute(a)},
  leute(a){const p=Mission.people;for(const k in p)if(p[k]===a)return true;return false},
  nur(e){return e.t&&e.root?!!(e.hunt||e.boss||e.gf||e.konv||e.keep||e.ghost):!!(e.ally||e.keep&&!e.terr&&!e.szene&&!e.ins)},
  fest(e){return!!(e.nur||e.role==='cop'||e.police&&e.driver)},
  melde(e){if(!e.gid)return;this.rm.push([e.gid,e.ow,e.gsl??-1,G.now]);this.bann.set(e.gid,G.now+4);this.E.delete(e.gid);e.gid=null},
  nimm(e){ // vom Spiegel zum eigenen
    if(!e.nf)return e;const g=e.nf;e.nf=null;e.ow++;e.cT=G.now;e.S=null;e.sS=e.sL=0;const n=e.nur;e.nur=0;
    if(e.root&&e.t){for(const k of['step','body3','remove'])delete e[k];e.lh=undefined;e.yv=e.pv=e.rv=0;e.w=0;e.keep=false;e.fire=e.brennt&&!e.dead?.01:0;e.in.th=e.in.br=e.in.st=e.in.hb=0;if(!e.dead&&e.driver){if(e.police){e.crew=2;e.pl={};if(!Police.stars)Police.toPatrol(e)}else{e.driver='npc';Police.toPatrol(e)}}return e}
    for(const k of['update','fall','hurt','scare','think','remove'])delete e[k];e.nav=e.tgt=null;e.foe=null;e.t=e.t||4;e.stuck=0;e.vx=e.vz=e.vy=0;e.v=e.vReal||0;e.downT=!e.alive?1e9:e.down>.3?1.2:0;e.punch=0;e.deadT=0;e.fx=e.x+1;e.fz=e.z;
    if(e.role==='civ'){if(e.x>306&&!e.ins)e.beach=e.x>320?2:1;if(e.st==='fight'||e.st==='talk'||e.st==='hands')e.st='walk';if(e.st==='act'&&!e.act)e.st='walk'}
    else if(e.role==='thug'&&e.gang){const G0=GANGS[e.gang];if(!e.gun0)e.gun0=G0?G0.guns[e.id%3]:'pistol';if(e.st==='fight')e.st='post';e.gun=null;if(e.terr&&e.key){if(!e.post)e.post=[e.x,e.z,e.yaw,e.act||'cross'];e.keep=true}else if(!e.ins)e.raus=1}
    else if(e.role==='cop'){e.gun=null;e.aiming=false}
    return e},
  weicht(e,g,ow){ // vom eigenen zum Spiegel
    e.nf=g;e.ow=ow;e.S=[];e.iv=.15;e.nt=G.now;e.pcL=e.scL=undefined;const W=this;if(e.root&&e.t){e.ai=null;e.gf=null;e.hunt=null;e.konv=null;e.trail=null;e.step=e.body3=()=>{};e.g=null;e.remove=function(){if(G.state!=='film')W.melde(this);else W.E.delete(this.gid);return Car.prototype.remove.call(this)}}
    else{e.foe=null;e.fix=false;e.update=e.fall=e.scare=e.think=()=>{};e.remove=function(){if(G.state!=='film'&&!this.ins)W.melde(this);else W.E.delete(this.gid);return Ped.prototype.remove.call(this)};
      e.hurt=function(d,sx,sz,by,kind){if(!this.alive)return;if(!W.fest(this)){W.nimm(this);return this.hurt(d,sx,sz,by,kind)}if(by==='player'){if(this.ally&&!Netz.pvp)return;this.mT=G.now;if(this.role==='cop')G.crime(2,this,'Angriff auf Polizisten')}this.hit=1;W.treffer(this,d,sx,sz,kind)}}},
  weg(e){if(!e||e.gone)return;this.E.delete(e.gid);if(e.root&&e.t){if(e.slot){if(e.slot.car===e)e.slot.car=null;e.slot=null}Car.prototype.remove.call(e)}else Ped.prototype.remove.call(e)},
  treffer(e,d,sx,sz,kind){const g=e.nf,L=this.tr.get(g.peer)||[];this.tr.set(g.peer,L);const q=L.find(r=>r[0]===e.gid);if(q){q[1]=Math.min(400,q[1]+d);return}if(L.length<10)L.push([e.gid,d,kind==='punch'?1:kind==='car'?2:kind==='boom'?3:0,Math.round(sx),Math.round(sz)])},
  autsch(g,p,c,x,z){const q=this.au.get(g.peer)||{p:0,c:0};q.p+=p;q.c+=c;q.x=Math.round(x);q.z=Math.round(z);this.au.set(g.peer,q)},
  // ---------- Senden ----------
  paket(){const now=G.now;if(!Netz.an||!Netz.P.size||G.state!=='play'||!G.started)return null;const F=this.freunde();
    if(now-(this.fT||0)>.15){this.fT=now;for(const[p,L]of this.tr)if(L.length)Netz.ruf('w',p,L.map(q=>[q[0],Math.round(q[1]*10)/10,q[2],q[3],q[4]]));this.tr.clear();for(const[p,q]of this.au)Netz.ruf('H',p,Math.round(q.p*10)/10,Math.round(q.c*10)/10,q.x,q.z);this.au.clear();if(this.pr.length)Netz.ruf('p',0,this.pr.splice(0,12))}
    const RL=Netz.room&&Netz.room.L,um=RL&&[...RL.values()].some(p=>p.um&&!p.offen);if(now-(this.bT||0)<(um?.255:.095))return this.w0;this.bT=now;const h=this.hier(),L=[];
    if(F.length!==this.fN){if(F.length>(this.fN||0))for(const e of this.E.values())e.sS=0;this.fN=F.length}
    for(const[id,e]of this.E)if(!e.nf&&(e.gone||e.root&&e.t&&!this.taugC(e))){if(e.ins)this.E.delete(id);else this.melde(e)}
    const nahF=(x,z,r)=>F.some(g=>dist2(g.x,g.z,x,z)<r);const neu=e=>e.cT&&now-e.cT<2.5;const add=e=>{if(!e.gid){e.gid=this.pre+'-'+(++this.n).toString(36);e.ow=1;e.sN=0;this.E.set(e.gid,e)}L.push(e)};
    if(F.length){if(!h)for(const c of Cars)if(!c.nf&&this.taugC(c)&&(neu(c)||nahF(c.x,c.z,215))){if(c.slot)c.gsl=c.slot.i;add(c)}for(const a of G.actors)if(!a.nf&&this.taugP(a,h)&&(neu(a)||nahF(a.x,a.z,h?999:145)))add(a)}
    this.rm=this.rm.filter(r=>now-r[3]<3).slice(-24);const R=this.rm.map(r=>[r[0],r[1],r[2]]);const direkt=!!(Netz.room&&Netz.room.L),max=direkt?11000:2200;let B=JSON.stringify(R).length+60;const out=[];let k=0;
    if(L.length){if(this.ptr>=L.length)this.ptr=0;for(;k<L.length;k++){const e=L[(this.ptr+k)%L.length],d=e.root&&e.t?this.schreibC(e):this.schreibP(e),s=JSON.stringify(d);const st=e.sN<3||now-(e.sS||0)>1.5;if(!st&&s===e.dy&&now-e.sL<1.1)continue;const D=st?[...d,...(e.root&&e.t?this.festC(e):this.festP(e))]:d,l=st?JSON.stringify(D).length:s.length;if(B+l+1>max)break;B+=l+1;out.push(D);e.dy=s;e.sL=now;if(st){e.sS=now;e.sN++}}this.ptr=(this.ptr+k)%L.length}
    const Hh=G.heli&&!h?[Math.round(G.heli.x),Math.round(G.heli.y),Math.round(G.heli.z),Math.round(G.heli.yaw*100)/100]:0;
    return this.w0=[++this.sq,out,R,this.kopf()?0:Gangs.T.map(t=>WREV[t.g]||'x').join(''),Hh]},
  schreibC(c){const r=Math.round;return[c.gid,c.ow,0,r(c.x*50),r(c.z*50),r(c.y*50),r(wrap(c.yaw)*500),r(c.vx*10),r(c.vz*10),r(c.steer*50),(c.driver?1:0)|(c.brake?2:0)|(c.nosOn?4:0)|(c.siren?8:0)|(c.dead?16:0)|(c.lightsOn?32:0)|(c.police?64:0)|(c.fire>0?128:0)|(this.nur(c)?256:0)|(c.ai?512:0),r(c.hp/5)*5]},
  festC(c){return[c.key,c.col,c.gsl??-1,c.gang||0,c.id%4,c.look.stripe??0,c.look.rim??0,c.look.glow??0,c.look.kit||0]},
  schreibP(a){const r=Math.round;if(a.punch>0&&!a.pcA)a.pcN=((a.pcN||0)+1)%1000;a.pcA=a.punch>0;return[a.gid,a.ow,1,r(a.x*50),r(a.z*50),r(a.y*50),r(wrap(a.yaw)*100),r((a.vReal||0)*10),(a.downT>0||!a.alive||a.down>.5?1:0)|(a.aiming?2:0)|(a.calling?4:0)|(a.fix?8:0)|(a.face?16:0)|(a.lounge?32:0)|(a.keep?64:0)|(this.nur(a)?128:0)|(a.szene?256:0)|(a.phone?512:0)|(a.look>0?1024:0)|(a.ally?2048:0)|(a.duck?4096:0),Math.max(0,WST.indexOf(a.st)),a.act||0,a.hold||0,r(Math.max(0,a.hp)),Math.max(0,WGUN.indexOf(a.gun||null)),a.pcN||0,a.scN||0]},
  festP(a){return[a.h.kind,WROL.indexOf(a.role),a.tn??-1,Math.round(a.h.root.scale.x*1000),a.key||0,a.gang||0,Math.round(a.seed*100),a.maxhp]},
  // ---------- Empfangen ----------
  ein(g,w){if(!Array.isArray(w)||!Array.isArray(w[1])||w[0]===g.wq)return;g.wq=w[0];g.wS=G.now;const L=this.kopf();if(L===g&&typeof w[3]==='string')this.reviere(w[3]);g.hw=Array.isArray(w[4])?w[4].map(v=>zahl(v,-4200,4200)):null;
    if(g.ins!==this.hier()||G.state==='film'||!G.started)return;const t=g.ts+g.off;let n=0;
    if(Array.isArray(w[2]))for(const r of w[2].slice(0,30)){if(!Array.isArray(r)||typeof r[0]!=='string')continue;const e=this.E.get(r[0]);this.bann.set(r[0],G.now+4);const s=Traffic.slots[r[2]];if(s&&!(s.used>G.time+100)&&!g.ins){s.used=G.time+200;if(s.car&&!s.car.nf&&s.car!==e&&!s.car.gone){const c=s.car;if(c!==Player.car&&this.taugC(c)&&dist2(c.x,c.z,s.x,s.z)<3)this.weg(c);else s.car=null}}if(e&&(e.nf===g||zahl(r[1],0,1e6)>=e.ow))this.weg(e)}
    for(const d of w[1]){if(++n>160)break;if(!Array.isArray(d)||typeof d[0]!=='string'||!/^[\w-]{3,20}$/.test(d[0]))continue;for(let k=1;k<10;k++)if(typeof d[k]!=='number'||!isFinite(d[k]))d[k]=0;this.satz(g,d,t)}},
  satz(g,d,t){const id=d[0],ow=clamp(d[1],1,1e6),car=d[2]===0,N=car?12:16;let e=this.E.get(id);const vor=(o,p)=>ow>o||ow===o&&g.peer<p;
    if(e&&e.gone){this.E.delete(id);e=null}
    if(!e){if(this.bann.get(id)>G.now||d.length<N+8)return;e=car?this.neuC(g,d,ow,vor):this.neuP(g,d,ow,vor);if(!e)return}
    else if(!e.nf){if(!vor(e.ow,Netz.me)||e===Player.car||e===Netz.mein||!(car?this.taugC(e):1))return;this.weicht(e,g,ow)}
    else if(e.nf!==g){if(!vor(e.ow,e.nf.peer))return;e.nf=g}
    if(ow<e.ow)return;e.ow=ow;const S=e.S,l=S[S.length-1];if(l&&t<=l.t)return;const p={t,x:zahl(d[3]/50,-4200,4200),z:zahl(d[4]/50,-4200,4200),y:zahl(d[5]/50,-60,400),yaw:car?zahl(d[6]/500,-9,9):zahl(d[6]/100,-9,9)};
    if(l){const gap=(t-l.t)/1000;if(gap>Math.max(.4,e.iv*3))S.push({...l,t:t-e.iv*1000,vx:0,vz:0});else e.iv+=(gap-e.iv)*.15}
    if(car){p.vx=zahl(d[7]/10,-120,120);p.vz=zahl(d[8]/10,-120,120);p.st=zahl(d[9]/50,-1,1);e.fl2=zahl(d[10],0,4095)|0;e.hp=zahl(d[11],0,100);e.nur=e.fl2&256?1:0;e.nai=e.fl2&512?1:0}
    else{p.v=zahl(d[7]/10,0,12);const f=e.fl2=zahl(d[8],0,8191)|0;e.st=WST[d[9]|0]||'walk';e.act=typeof d[10]==='string'&&Object.hasOwn(ACTS,d[10])?d[10]:null;e.hold=typeof d[11]==='string'&&Object.hasOwn(HAND,d[11])?d[11]:null;const hp=zahl(d[12],0,2000),lebt=e.hp>0;if(lebt&&hp<e.hp)e.hit=1;e.hp=hp;if(lebt&&!hp)this.ko(e);e.gun=WGUN[d[13]|0]||null;e.keep=!!(f&64);e.nur=f&128?1:0;e.szene=f&256?1:0;e.aiming=!!(f&2);e.calling=!!(f&4);e.fix=!!(f&8);e.face=f&16?1:0;e.lounge=!!(f&32);e.phone=!!(f&512);e.look=f&1024?1:0;e.ally=!!(f&2048);e.duck=!!(f&4096);
      if(e.pcL!==undefined&&d[14]!==e.pcL&&!(e.punch>0)){e.punch=.001;e.parm=e.parm?0:1}e.pcL=d[14];if(e.scL!==undefined&&d[15]!==e.scL)e.sch=1;e.scL=d[15]}
    S.push(p);if(S.length>12)S.shift();e.nt=G.now},
  neuC(g,d,ow,vor){const key=d[12];if(typeof key!=='string'||!Object.hasOwn(CT,key)||key==='base')return null;const s=Traffic.slots[d[14]]||null;
    if(s&&s.car&&!s.car.gone&&s.car.gid!==d[0]){const c=s.car;if(c===Player.car||!this.taugC(c)||c.key!==key)return null;if(c.nf?c.nf===g||vor(c.ow,c.nf.peer):vor(c.ow||0,Netz.me)){if(c.gid)this.E.delete(c.gid);c.gid=d[0];c.gsl=s.i;this.weicht(c,g,ow);this.E.set(d[0],c);return c}return null}
    if(this.E.size>260)return null;const x=zahl(d[3]/50,-4200,4200),z=zahl(d[4]/50,-4200,4200);if(dist2(x,z,Player.x,Player.z)>230)return null;const c=new Car(G.scene,key,x,z,d[6]/500,zahl(d[13],0,0xffffff,0x888888)|0);c.gid=d[0];this.weicht(c,g,ow);c.touched=true;if(s&&!s.car){s.car=c;c.slot=s;c.gsl=s.i;c.touched=false}
    if(Object.hasOwn(GANGS,d[15]))c.gang=d[15];c.dum.geometry=c.gang&&GANGS[c.gang]?gangSit(GANGS[c.gang].sit):dummyGeo((d[16]|0)&3);if(d[17]||d[18]||d[19]||d[20])c.setLook({stripe:d[17]||null,rim:typeof d[18]==='number'?d[18]:null,glow:d[19]||null,kit:zahl(d[20]||0,0,262143)|0});this.E.set(d[0],c);return c},
  neuP(g,d,ow,vor){const kind=d[16],role=WROL[d[17]|0];if(typeof kind!=='string'||!Object.hasOwn(PEOPLE,kind)||!role)return null;const key=typeof d[20]==='string'&&/^[\w:.-]{2,40}$/.test(d[20])?d[20]:null,ins=!!g.ins;let a=null;
    if(key)for(const q of G.actors)if(q.key===key&&!q.gone&&!!q.ins===ins){a=q;break}
    if(a){if(a.gid===d[0])return a;if(!(a.nf?a.nf===g||vor(a.ow,a.nf.peer):vor(a.ow||0,Netz.me)))return null;if(a.gid)this.E.delete(a.gid);a.gid=d[0];if(a.h.kind!==kind){const o=a.h;a.h=new Human(G.scene,kind);o.dispose(G.scene)}this.weicht(a,g,ow)}
    else{if(this.E.size>260)return null;const x=zahl(d[3]/50,-4200,4200),z=zahl(d[4]/50,-4200,4200);if(!ins&&dist2(x,z,Player.x,Player.z)>160)return null;a=new Ped(role,kind,x,z);a.gid=d[0];a.ins=ins;a.hp=Math.max(1,zahl(d[12],0,2000));a.key=key;this.weicht(a,g,ow)}
    a.role=role;if(d[18]>=0){a.tn=d[18]|0;a.h.tint(a.tn)}a.h.root.scale.setScalar(zahl(d[19]/1000,.8,1.2,1));a.gang=d[21]==='du'||Object.hasOwn(GANGS,d[21])?d[21]:undefined;a.seed=zahl(d[22]/100,-1,1);a.maxhp=zahl(d[23],1,2000,60);
    if(key&&!ins){const[ti,k,i]=key.split(':'),t=Gangs.T.find(q=>q.id===ti);if(t&&t.post[k]){a.terr=t;t.men=t.men||[];const M=t.men[k]||(t.men[k]=[]);if(!M.includes(a))M.push(a)}}
    this.E.set(d[0],a);return a},
  // Spiegel ist umgefallen: war ich es, zählt es für mich
  ko(e){if(!(G.now-(e.mT||-9)<3))return;G.stats.ko++;G.dropCash(e.x,e.z,rnd(40,90));if(e.role==='cop')G.crime(3,e,'Angriff auf Polizisten')},
  reviere(s){if(Netz.offen||s.length!==Gangs.T.length)return;if(!this.eig)this.eig=Object.fromEntries(Gangs.T.map(t=>[t.id,t.g]));Gangs.T.forEach((t,k)=>{const g=WREV2[s[k]];if(!g||g===t.g||t.lock>G.now)return;t.g=g;t.k=0;t.w=0;this.leeren(t);if(!t.hq&&Gangs.at(Player.x,Player.z)===t)HUD.msg('Revier '+t.n+' · '+(g==='du'?'eures':GANGS[g].name),4)})},
  leeren(t){for(const M of t.men||[])if(M)for(const a of M)if(!a.gone&&!a.nf&&a.alive&&a.st!=='fight')a.remove();t.men=[]},
  gewonnen(t){if(Netz.offen||!t||t.hq||t.g==='du')return;t.g='du';t.k=0;t.w=0;t.lock=G.now+8;this.leeren(t);HUD.msg('Deine Freunde haben '+t.n+' eingenommen.',5)},
  tat(g,e){const P=Player,h=this.hier();switch(e[1]){
    case'w':if(Array.isArray(e[3]))for(const q of e[3].slice(0,12)){if(!Array.isArray(q))continue;const o=this.E.get(q[0]);if(!o||o.nf||o.gone)continue;const d=zahl(q[1],0,400);if(o.root&&o.t)G.damageCar(o,Math.min(d,80),'freund');else if(o.alive){if(g.a)G.schuetze=g.a;o.hurt(d,zahl(q[3],-4200,4200),zahl(q[4],-4200,4200),'freund',['gun','punch','car','boom'][q[2]|0]||'gun');if(o.alive&&o.role==='thug'&&!o.gang&&o.st==='guard')o.st='fight'}}break;
    case'H':if(P.alive&&G.state==='play'&&g.ins===h){const p=zahl(e[3],0,120),c=zahl(e[4],0,120);if(c&&P.car&&!P.car.netz)G.damageCar(P.car,c,'npc');if(p)G.hurtPlayer(p,zahl(e[5],-4200,4200),zahl(e[6],-4200,4200),'gun')}break;
    case'A':if(g.ins===h&&this.alarm)this.alarm.call(G,zahl(e[3],-4200,4200),zahl(e[4],-4200,4200),zahl(e[5],0,60));break;
    case'b':{const x=zahl(e[3],-4200,4200),y=zahl(e[4],-60,400),z=zahl(e[5],-4200,4200);if(g.ins===h){Fx.boom(x,y+.4,z);Snd.play('boom',x,z)}break}
    case'p':if(Array.isArray(e[3]))for(const q of e[3].slice(0,14))if(Array.isArray(q)){const p=World.props[q[0]|0];if(p&&!p.down)this.brich(p,zahl(q[1],-60,60),zahl(q[2],-60,60))}break}},
  // ---------- Darstellen ----------
  frame(dt){if(!Netz.an||!this.E.size&&!Netz.P.size)return;const P=Player,now=performance.timeOrigin+performance.now(),h=this.hier(),film=G.state==='film';this.tick(dt,h);
    const pc=P.car&&!P.car.netz?P.car:null;
    for(const e of this.E.values()){if(!e.nf||e.gone||!e.S||!e.S.length)continue;const car=!!(e.root&&e.t);if(car?!!h:!!e.ins!==!!h)continue;const S=e.S,T1=now-clamp(e.iv*1600+45,110,900);let i=S.length-1;while(i>0&&S[i].t>T1)i--;const A=S[i],B0=S[i+1],B=B0&&dist2(A.x,A.z,B0.x,B0.z)<30?B0:null,u=B?clamp((T1-A.t)/Math.max(1,B.t-A.t),0,1):0,ex=B?0:clamp((T1-A.t)/1000,0,.25),yaw=B?A.yaw+wrap(B.yaw-A.yaw)*u:A.yaw,y=B?lerp(A.y,B.y,u):A.y;
      if(car){const c=e;gleiten(c,B?lerp(A.x,B.x,u):A.x+A.vx*ex,B?lerp(A.z,B.z,u):A.z+A.vz*ex,yaw,B?lerp(A.vx,B.vx,u):A.vx,B?lerp(A.vz,B.vz,u):A.vz,dt);c.y=damp(c.y,groundY(c.x,c.z)+(y-groundY(c.x,c.z)>.35?y-groundY(c.x,c.z):0),18,dt);const q=B||A,f=c.fl2;c.vx=B?lerp(A.vx,B.vx,u):A.vx;c.vz=B?lerp(A.vz,B.vz,u):A.vz;const v=c.vf,ac=clamp((v-(c.lv??v))/Math.max(dt,.004),-12,12);c.lv=v;c.ax=damp(c.ax,ac,4,dt);c.steer=damp(c.steer,q.st,10,dt);c.w=0;const fr=c.x<-407;let gp=0,gr=0;{const s=Math.sin(yaw),k=Math.cos(yaw),b=c.t.wb/2,w=c.W2-.15,a1=groundY(c.x+s*b,c.z+k*b),a2=groundY(c.x-s*b,c.z-k*b);gp=(a2-a1)/(2*b);if(fr)gr=(groundY(c.x+k*w,c.z-s*w)-groundY(c.x-k*w,c.z+s*w))/(2*w)}c.pitch=damp(c.pitch,clamp(gp,-.5,.5)+clamp(-c.ax*.0042,-.05,.05),8,dt);c.roll=damp(c.roll,clamp(gr,-.4,.4),8,dt);
        c.brake=f&2?1:0;c.nosOn=!!(f&4);c.siren=!!(f&8);c.lightsOn=!!(f&32);c.police=!!(f&64);c.driver=f&1?c.police?'cop':'npc':null;c.crew=c.police&&c.driver?1:0;c.dum.visible=!!(f&1)&&!(f&16);c.brennt=!!(f&128);c.fire=c.brennt&&!c.dead?.4:0;c.spin+=v/c.t.wr*dt;c.rpm=damp(c.rpm,900+Math.min(5200,c.speed*150),6,dt);if(film)c.root.visible=false;else if(!c.root.visible)c.root.visible=true;
        if(f&16&&!c.dead){c.dead=true;c.deadT=0;c.body.material=c.trim.material=BURNT;c.glass.visible=c.lights.visible=false;const d=dist2(c.x,c.z,P.x,P.z);if(c.S.length>2){Fx.boom(c.x,c.y+.6,c.z);Snd.play('boom',c.x,c.z);if(d<7.5&&P.alive&&G.state==='play')G.hurtPlayer(75*(1-d/7.5),c.x,c.z,'boom')}}
        if(pc&&pc.speed>2.5&&!c.nur&&!(c.police&&c.driver)&&!(G.now-(c.cT||0)<.6)){const d=dist2(c.x,c.z,pc.x,pc.z);if(d<c.L2+pc.L2+1+pc.speed*.13){const l=pc.local(c.x,c.z);if(l[1]*Math.sign(pc.vf||1)>-1&&Math.abs(l[0])<c.L2+pc.W2+.4)this.nimm(c)}}}
      else{const a=e,f=a.fl2;a.x=B?lerp(A.x,B.x,u):A.x+Math.sin(yaw)*A.v*ex;a.z=B?lerp(A.z,B.z,u):A.z+Math.cos(yaw)*A.v*ex;a.y=y;a.yaw=yaw;a.vReal=a.v=B?lerp(A.v,B.v,u):A.v;const dn=f&1?1:0;a.down=dn?damp(a.down,1,8,dt):Math.max(0,a.down-dt*1.6);if(a.hit>0)a.hit=Math.max(0,a.hit-dt*4);if(a.recoil>0)a.recoil-=dt*6;if(a.punch>0){a.punch+=dt*2.6;if(a.punch>=1)a.punch=0}a.deadT=a.alive?0:(a.deadT||0)+dt;
        if(film){a.h.root.visible=false;continue}
        if(a.sch){a.sch=0;if(a.gun){a.recoil=1;const s=Math.sin(yaw),k=Math.cos(yaw),x=a.x+s*.7,yy=a.y+1.4,z=a.z+k*.7;Fx.part({x,y:yy,z,l:.05,s:.9,s2:.6,a:1,c:[1,.8,.4],add:1});Fx.tracer(x,yy,z,x+s*26,yy-.3,z+k*26);Snd.play(a.gun,a.x,a.z)}}
        a.zeig(dt,dist2(a.x,a.z,P.x,P.z))}}
    this.heli(dt)},
  heli(dt){for(const g of Netz.P.values()){const w=!g.fort&&!g.ins&&!G.inside&&G.now-(g.wS||0)<2?g.hw:null;if(!w){if(g.hl){G.scene.remove(g.hl.g,g.hl.beam);g.hl=null}continue}let H=g.hl;if(!H){const o=G.heli,m=HUD.msg;HUD.msg=()=>{};G.heli=null;try{G.spawnHeli();H=g.hl=G.heli}finally{G.heli=o;HUD.msg=m}H.x=w[0];H.y=w[1];H.z=w[2]}H.x=damp(H.x,w[0],3,dt);H.y=damp(H.y,w[1],3,dt);H.z=damp(H.z,w[2],3,dt);H.yaw=dampA(H.yaw,w[3],3,dt);H.g.position.set(H.x,H.y,H.z);H.g.rotation.set(.12,H.yaw,0,'YXZ');H.rot.rotation.y+=dt*32;H.tail.rotation.x+=dt*40}},
  // Alle halbe Sekunde: wer ist zuständig?
  tick(dt,h){this.tT=(this.tT||0)-dt;if(this.tT>0)return;this.tT=.4;const P=Player,now=G.now,F=this.freunde(),L=this.kopf();const uz=L?L.off:0;this.uz=this.uzA===L?damp(this.uz||0,uz,1,.4):uz;this.uzA=L;
    if(this.eig&&![...Netz.P.values()].some(g=>now-g.seen<20)){for(const t of Gangs.T)if(this.eig[t.id]&&t.g!==this.eig[t.id]){t.g=this.eig[t.id];this.leeren(t)}this.eig=null}
    for(const[k,v]of this.bann)if(v<now)this.bann.delete(k);let nA=0,nC=0,nS=0;const spiel=G.state==='play'&&P.alive;
    for(const[id,e]of this.E){if(e.gone){if(e.nf)this.E.delete(id);continue}if(!e.nf)continue;const car=!!(e.root&&e.t);if(car?!!h:!!e.ins!==!!h)continue;const g=e.nf,d=dist2(e.x,e.z,P.x,P.z),da=Netz.P.has(g.peer)&&now-g.seen<5&&g.ins===h,stumm=!da||now-(g.wS||0)>1.1,alt=now-e.nt;
      if(car){if(e.nai&&d<195)nA++}else if(e.role==='civ'&&d<125){if(e.szene)nS++;else nC++}
      if(alt>3.6||stumm&&alt>1.1){if(e.nur){if(alt>3.6||!da)this.weg(e)}else if(spiel&&(e.ins?e.q:d<(car?150:120))&&!(e.role==='thug'&&!e.gang))this.nimm(e);else if(alt>3.6)this.weg(e);continue}
      if(!spiel||this.fest(e)||e.ins||now-(e.cT||0)<1)continue;const o=dist2(g.x,g.z,e.x,e.z);if(d<135&&o>d+45||!car&&d<9&&o>d+8&&e.st!=='fight')this.nimm(e)}
    this.nA=nA;this.nC=nC;this.nS=nS},
  // ---------- Einhängen ----------
  init(){const Z=this,P=Player;Traffic.slots.forEach((s,i)=>s.i=i);const pi=new Map(World.props.map((p,i)=>[p,i]));
    const al=this.alarm=G.alarm;G.alarm=function(x,z,r){if(Netz.an&&Netz.P.size&&G.now-(Z.aT||0)>.6){Z.aT=G.now;Netz.ruf('A',0,Math.round(x),Math.round(z),Math.round(r))}return al.call(this,x,z,r)};
    this.brich=breakProp;breakProp=function(p,vx,vz){if(!p.down&&Netz.an&&Netz.P.size&&Z.pr.length<40&&pi.has(p))Z.pr.push([pi.get(p),Math.round(vx),Math.round(vz)]);return Z.brich(p,vx,vz)};
    const dc=G.damageCar;G.damageCar=function(c,d,by){if(c.netz&&by==='npc'&&d>0){Z.autsch(c.netz,c.fahrt&&Math.random()<.22?d*1.5:0,d,c.x,c.z);return}if(c.nf){if(d<=0||c.dead)return;if(!Z.fest(c)){Z.nimm(c);return dc.call(this,c,d,by)}if(by==='player')Z.treffer(c,d,c.x,c.z,'gun');return}return dc.call(this,c,d,by)};
    const en=P.enter;P.enter=function(c,side){if(c.nf&&!this.car&&!c.dead){if(c.nur&&!c.police){HUD.msg('Diesen Wagen braucht '+c.nf.name+' gerade.');return}Z.nimm(c)}return en.call(this,c,side)};
    const gh=Gast.prototype.hurt;Gast.prototype.hurt=function(d,sx,sz,by,kind){if((by==='npc')&&kind!=='boom'&&kind!=='car'&&!this.n.tot){this.hit=1;Z.autsch(this.n,d,0,sx,sz);return}return gh.call(this,d,sx,sz,by,kind)};
    const ns=G.npcShoot;G.npcShoot=function(a,...r){if(a.role)a.scN=((a.scN||0)+1)%1000;return ns.call(this,a,...r)};
    const we=Gangs.wecken;Gangs.wecken=function(g,x,z,foe,ins){if(Netz.an)for(const a of G.actors)if(a.nf&&a.gang===g&&a.alive&&!a.ally&&!a.nur&&a.st!=='fight'&&!!a.ins===!!ins&&dist2(a.x,a.z,x,z)<28)Z.nimm(a);return we.call(this,g,x,z,foe,ins)};
    const lt=Gangs.leute;Gangs.leute=function(t,d,k){const L=lt.call(this,t,d,k);L.forEach((a,i)=>a.key=t.id+':'+k+':'+i);return L};
    const sv=Gangs.save;Gangs.save=function(){if(!Z.eig)return sv.call(this);const g=this.T.map(t=>t.g);this.T.forEach(t=>t.g=Z.eig[t.id]||t.g);try{sv.call(this)}finally{this.T.forEach((t,i)=>t.g=g[i])}};
    const gu=Gangs.update;Gangs.update=function(dt){if(Netz.an&&!Netz.offen&&Z.kopf()){this.gaT=Math.max(this.gaT??240,60);this.angriff=null}return gu.call(this,dt)};
    const ul=Gangs.ueberfall;Gangs.ueberfall=function(){if(Netz.an&&Z.nah(P.x,P.z,150)&&Z.kopf())return;return ul.call(this)};
    const wx=Stadt.wechsel;Stadt.wechsel=function(dt){if(Netz.an&&!Netz.offen&&Z.kopf())return;return wx.call(this,dt)};
    const wl=Stadt.welle;Stadt.welle=function(t,w){if(Netz.an)for(const g of Z.freunde())if(g.peer<Netz.me&&g.r&&g.r[0]===t.id&&dist2(g.x,g.z,P.x,P.z)<160){HUD.msg('Verstärkung von '+GANGS[t.g].kurz+'!',4);return}const n=G.actors.length;wl.call(this,t,w);const F=Z.freunde().filter(g=>g.a&&g.a.onFoot&&dist2(g.x,g.z,P.x,P.z)<70);if(F.length)G.actors.slice(n).forEach((a,i)=>{if(i%(F.length+1))a.foe=F[i%(F.length+1)-1].a})};
    const rv=Stadt.revier;Stadt.revier=function(dt){const t=Gangs.at(P.x,P.z),g=t&&t.g;rv.call(this,dt);if(t&&g!=='du'&&t.g==='du'){t.lock=G.now+8;if(Z.eig)Z.eig[t.id]='du'}};
    const ld=Innen.load;Innen.load=function(d){const r=ld.call(this,d);if(this.cur)this.cur.actors.forEach((a,i)=>a.key='r:'+i);return r};
    const ts=Traffic.spawn;Traffic.spawn=function(x,z){const c=ts.call(this,x,z);if(c&&Z.nah(c.x,c.z,48)){c.remove();return}return c};
    const ps=Peds.spawn;Peds.spawn=function(x,z){const p=ps.call(this,x,z);if(p&&Z.nah(p.x,p.z,26)){p.remove();return null}return p}}
};
