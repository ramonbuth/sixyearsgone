'use strict';
// ---------- Sichtbare Kugeln, Patronenhülsen, dicke Granaten und ein Panzer, der etwas aushält ----------
const Kugel={B:[],H:[],
  init(scene){const m=new MB;m.add(new THREE.SphereGeometry(.5,8,6),T(0,0,0,0,0,0,1,1,1),0xffe27a);const bm=new THREE.MeshBasicMaterial({color:COMIC?0xffd23a:0xffe6a0});if(!COMIC)bm.color.setScalar(2.2);this.n=IS_TOUCH?40:80;const mk=(g,t,n)=>{const e=new THREE.InstancedMesh(g,t,n);e.count=0;e.frustumCulled=false;scene.add(e);return e};
    this.k=mk(new THREE.CapsuleGeometry(.5,1,3,8).rotateX(PI/2),bm,this.n);
    // Leuchtspur dahinter: läuft spitz aus
    this.s=mk(new THREE.ConeGeometry(.5,1,6,1,true).rotateX(-PI/2).translate(0,0,-.5),new THREE.MeshBasicMaterial({color:0xff9a2a,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}),this.n);
    this.h=mk(new THREE.CylinderGeometry(.5,.5,1,6).rotateX(PI/2),new THREE.MeshStandardMaterial({color:0xe0a83a,roughness:.3,metalness:.7}),40);
    const o=Fx.tracer;Fx.tracer=(x,y,z,X,Y,Z)=>{const l=Math.hypot(X-x,Y-y,Z-z);if(l<.6)return;if(this.B.length>=this.n)this.B.shift();this.B.push({x,y,z,dx:(X-x)/l,dy:(Y-y)/l,dz:(Z-z)/l,l,s:Math.min(l*.3,.4),t:0})};
    const f=Kampf.feuer;Kampf.feuer=function(x,y,z,s,c,w,wer){const r=f.call(this,x,y,z,s,c,w,wer);if(dist2(x,z,G.cam.position.x,G.cam.position.z)<26&&w!=='rocket')Kugel.huelse(x-s*.55,y,z-c*.55,s,c,/shot/.test(w)?1.7:1);return r};
    const u=Fx.update;Fx.update=function(dt){u.call(this,dt);Kugel.bild(dt)};
    // Granaten des Panzers und Raketen: groß, mit Rauchfahne
    const ra=Waffen.rakete;Waffen.rakete=function(P,m,t){const r=ra.call(this,P,m,t),e=this.ra[this.ra.length-1];if(e&&P&&P.car){e.dick=P.car.t.panzer?1:0;e.m.scale.setScalar(P.car.t.panzer?3.4:2.4)}else if(e)e.m.scale.setScalar(1.6);return r};
    this.panzer()},
  huelse(x,y,z,s,c,g){if(this.H.length>=40)this.H.shift();const v=rnd(1.6,2.8);this.H.push({x,y,z,vx:-c*v+rnd(-.4,.4),vz:s*v+rnd(-.4,.4),vy:rnd(1.8,3),a:rnd(TAU),w:rnd(-18,18),g,t:0})},
  bild(dt){const V=COMIC?95:170,q=this.q||(this.q=new THREE.Quaternion()),v=this.v||(this.v=V3(0,0,1)),d=this.d||(this.d=V3(0,0,1)),p=this.p||(this.p=V3(0,0,0)),sc=this.sv||(this.sv=V3(1,1,1)),M=this.M||(this.M=new THREE.Matrix4());let n=0;const cam=G.cam.position;
    for(let k=this.B.length-1;k>=0;k--){const b=this.B[k];b.s+=V*dt;b.t+=dt;if(b.s>=b.l){this.B.splice(k,1);continue}}
    for(const b of this.B){d.set(b.dx,b.dy,b.dz);q.setFromUnitVectors(v,d);p.set(b.x+b.dx*b.s,b.y+b.dy*b.s,b.z+b.dz*b.s);const e=clamp(p.distanceTo(cam)*.0065,.045,.26)*(COMIC?1.25:.8);M.compose(p,q,sc.set(e,e,e*2.6));this.k.setMatrixAt(n,M);M.compose(p,q,sc.set(e*.95,e*.95,Math.min(b.s,COMIC?3.6:5.5)));this.s.setMatrixAt(n,M);n++}
    for(const e of[this.k,this.s]){e.count=n;e.visible=n>0;if(n)e.instanceMatrix.needsUpdate=true}
    let m=0;for(let k=this.H.length-1;k>=0;k--){const h=this.H[k];h.t+=dt;if(h.t>2.2){this.H.splice(k,1);continue}h.vy-=13*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.z+=h.vz*dt;h.a+=h.w*dt;const g=(G.inside?0:groundY(h.x,h.z))+.03;if(h.y<g){h.y=g;h.vy=h.vy<-1.2?-h.vy*.35:0;h.vx*=.5;h.vz*=.5;h.w*=.5}}for(const h of this.H){const e=.022*h.g*(COMIC?1.4:1);this.h.setMatrixAt(m++,T(h.x,h.y,h.z,h.a,h.a*.7,0,e,e,e*3))}this.h.count=m;this.h.visible=m>0;if(m)this.h.instanceMatrix.needsUpdate=true},
  // ---------- Schutz im Fahrzeug ----------
  panzer(){const dick=c=>c&&!c.dead&&(c.t.panzer?1:c.t.heli?2:0);
    // Kugeln und Explosionen treffen den Fahrer nicht mehr durch die Panzerung
    const hp=G.hurtPlayer;G.hurtPlayer=function(d,x,z,k){const w=dick(Player.car);if(w===1)return;if(w===2)d*=.2;else if(Player.car&&k==='gun')d*=.45;return hp.call(this,d,x,z,k)};
    const dc=G.damageCar;G.damageCar=function(c,d,by){const w=dick(c);if(w===1){if(by==='player'&&c===Player.car)return;d*=.32;c.trefT=G.time}else if(w===2){if(by==='player'&&c===Player.car)return;d*=c.t.mil?.3:.5;c.trefT=G.time}const a=c.hp,r=dc.call(this,c,d,by);if(c===Player.car&&w&&c.hp<a)Kugel.anzeige(c);return r};
    // Aus Panzer und fliegendem Hubschrauber holt dich keiner heraus
    const pu=Police.update;Police.update=function(dt){const r=pu.call(this,dt);if(dick(Player.car)){this.bustNear=false;this.bust=0}return r};const bu=G.busted;G.busted=function(){if(dick(Player.car)){Police.bust=0;return}return bu.call(this)};
    // Pause ohne Treffer: die Mannschaft flickt
    const b=document.createElement('div');b.id='pzl';b.innerHTML='<b>Panzerung</b><i><u></u></i>';const st=document.createElement('style');st.textContent='#pzl{position:absolute;left:50%;top:12px;transform:translateX(-50%);display:none;text-align:center;font:700 14px/1 "Barlow Condensed",sans-serif;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none}#pzl.on{display:block}#pzl i{display:block;width:170px;height:10px;margin-top:4px;background:rgba(10,12,16,.6);border:2px solid #14141c;border-radius:6px;overflow:hidden}#pzl u{display:block;height:100%;background:#7bd34a;width:100%}body.touch #pzl{left:auto;right:14px;top:206px;transform:none}body.touch #pzl i{width:104px;height:8px}#hud:has(#pzl.on) #msg{top:52px}body.touch #hud:has(#pzl.on) #msg{top:12px}';document.head.append(st);$('hud').append(b);this.el=b;this.ba=b.querySelector('u');
    const gt=Gross.tick;Gross.tick=function(dt){gt.call(this,dt);const c=Player.car,w=dick(c);if(w&&c.hp<100&&G.time-(c.trefT||0)>5){c.hp=Math.min(100,c.hp+dt*4);if(c.hp>30)c.fire=0;Kugel.anzeige(c)}if(!!w!==Kugel.an){Kugel.an=!!w;Kugel.el.classList.toggle('on',!!w);if(w)Kugel.anzeige(c)}}},
  anzeige(c){this.ba.style.width=Math.max(0,c.hp)+'%';this.ba.style.background=c.hp>55?'#7bd34a':c.hp>25?'#f0b43a':'#e2482e'}};
