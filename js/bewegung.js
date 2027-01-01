'use strict';
// ---------- Flüssigere Figuren: Anlaufen, Abbremsen, Springen, Landen, Zuschlagen ----------
const Schwung={
  init(){const Z=this,po=Human.prototype.pose;Human.prototype.pose=function(dt,s){po.call(this,dt,s);if(dt>0&&dt<.2&&!s.sit&&!(s.down>0)&&!(s.roll>0)&&(this===Player.h||this.near!==false))Z.mehr(this,dt,s)};
    // Ein kleiner Schritt nach vorn bei jedem Schlag, kurzes Einfrieren beim Treffer
    const hu=Ped.prototype.hurt;Ped.prototype.hurt=function(d,sx,sz,by,k){const r=hu.apply(this,arguments);if(by==='player'&&k==='punch'&&d>20){G.slowT=Math.max(G.slowT||0,.055);G.shake=Math.max(G.shake,.22)}return r};
    const up=Player.update;Player.update=function(dt){const p0=this.punch,r=up.call(this,dt);if(this.punch>0&&this.onFoot&&!this.car&&this.alive&&!this.air&&this.down<=0){const q=this.punch;if(q>.10&&q<.34){const t=G.lockT,d=t?dist2(t.x,t.z,this.x,this.z):9;if(d>.95){const v=(d<3.2?Math.min(4.2,(d-.9)*9):1.9)*dt;this.x+=Math.sin(this.yaw)*v;this.z+=Math.cos(this.yaw)*v;pushOut(this,.34)}}}return r}},
  mehr(h,dt,s){const b=h.b,v=s.v||0,A=(q,x,y=0,z=0)=>{const e=b[q].rotation;e.x+=x;e.y+=y;e.z+=z};const run=smooth(2.2,5.5,v),mv=smooth(.1,1,v);
    // Beschleunigen lehnt nach vorn, Bremsen nach hinten
    const a=clamp((v-(h.vv??v))/Math.max(dt,.004),-26,26);h.vv=v;h.ac=damp(h.ac||0,s.air?0:a,a*(h.ac||0)<0?12:7,dt);const l=clamp(h.ac*.020,-.30,.28);if(Math.abs(l)>.004){A(B.hip,l*.75);A(B.sp,l*.30);A(B.hd,-l*.55);if(l<-.05){A(B.tL,l*.9);A(B.tR,l*.5)}}
    if(!s.air&&mv>.1&&!s.duck&&!s.act){const p=h.ph,sn=Math.sin(p),cs=Math.cos(p),k=mv*(s.aim?.3:1);
      // Ferse und Ballen rollen ab, Schultern gegen die Hüfte, Kopf ruhig
      A(B.kL,(.30*Math.max(0,sn)-.34*Math.max(0,-cs)*Math.max(0,-sn))*k);A(B.kR,(.30*Math.max(0,-sn)-.34*Math.max(0,cs)*Math.max(0,sn))*k);A(B.ch,run*.05*Math.abs(cs)*k,-sn*.10*k*run,0);A(B.sp,0,-sn*.05*k*run,-cs*.03*k);A(B.hd,-run*.03*Math.abs(cs),sn*.13*k*run,0);
      if(!s.aim&&!s.fight&&!(s.trag&&s.two)&&!s.reload){A(B.aL,-run*.10,0,.05*run);A(B.aR,-run*.10,0,-.05*run);A(B.fL,-run*.28*(.6+.4*sn));A(B.fR,-run*.28*(.6-.4*sn))}b[0].position.y+=run*.022*Math.abs(Math.sin(p))*k}
    // Sprung: abdrücken, anziehen, Beine nach unten, beim langen Fall rudern
    if(s.air){const t=h.airT=(h.airT||0)+dt,ab=1-smooth(.06,.22,t),hk=smooth(.10,.26,t)*(1-smooth(.42,.66,t)),fa=smooth(.45,.75,t),ru=smooth(.9,1.4,t);A(B.tL,ab*.75-hk*.45+fa*.35,0,0);A(B.sL,-ab*.95+hk*.55-fa*.55);A(B.tR,-ab*.55-hk*.35-fa*.15);A(B.sR,ab*.65+hk*.75+fa*.05);A(B.sp,-ab*.16+hk*.20);A(B.aL,-ab*1.3+fa*.3+ru*.9*Math.sin(t*13),0,hk*.25+fa*.75);A(B.aR,-ab*1.5+fa*.3+ru*.9*Math.cos(t*13),0,-hk*.25-fa*.75);A(B.fL,ab*.5+fa*.3);A(B.fR,ab*.5+fa*.3);A(B.hd,-ab*.2+fa*.25);h.fh=Math.min(1,.35+t*.75)}
    else if(h.airT){if(h.airT>.16){h.la=h.fh||.5;h.lt=0}h.airT=0}
    if(h.la){h.lt+=dt;const u=h.lt/.34,e=u>=1?0:h.la*(u<.22?smooth(0,.22,u):1-smooth(.22,1,u));if(u>=1)h.la=0;else{b[0].position.y-=e*.25;A(B.tL,-e*.85);A(B.tR,-e*.72);A(B.sL,e*1.45);A(B.sR,e*1.28);A(B.kL,-e*.55);A(B.kR,-e*.52);A(B.sp,e*.38);A(B.hd,-e*.22);A(B.aL,e*.25,0,e*.45);A(B.aR,e*.25,0,-e*.45)}}
    // Schläge: ausholen, durchziehen, nachschwingen; der dritte ist ein Drehkick
    if(s.punch>0){const q=s.punch,w=q<.13?Math.sin(q/.13*PI/2):1-smooth(.13,.24,q),t=smooth(.15,.29,q)*(1-smooth(.36,.85,q)),L=s.punchArm===1?-1:1;if(s.punchArm===2){const u=smooth(.02,.42,q);b[0].rotation.y+=u*TAU;A(B.hip,-.10*t,0,.26*t);A(B.sp,.05,0,-.30*t);b[0].position.y+=.07*t}else{A(B.hip,.06*t,-L*(w*.28-t*.30));A(B.sp,.04*t,-L*(w*.40-t*.28));A(B.ch,0,-L*(w*.30-t*.20));A(B.hd,0,L*(w*.45-t*.42));A(B.tL,-t*(L>0?.55:.05)+(L>0?0:t*.35));A(B.tR,-t*(L<0?.55:.05)+(L<0?0:t*.35));A(B.sL,t*(L>0?.55:.2));A(B.sR,t*(L<0?.55:.2));b[0].position.z=t*.16;b[0].position.y-=t*.05;h.pz=1;if(L<0){A(B.aL,-.35*t,0,0);A(B.fL,-.75*w)}else A(B.fR,-.75*w)}}
    else if(h.pz){h.pz=0;b[0].position.z=0}
    // Deckung im Kampf federt
    if(s.fight&&!s.aim&&!(s.punch>0)&&mv<.4){const t=h.t*5.2;b[0].position.y+=.018*Math.sin(t*2);A(B.sp,0,.06*Math.sin(t),.03*Math.sin(t));A(B.aL,.05*Math.sin(t*1.3));A(B.aR,.05*Math.cos(t*1.3))}}};
Jetzt.L.push(()=>Schwung.init());
