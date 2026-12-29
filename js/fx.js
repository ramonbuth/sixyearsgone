'use strict';
// ---------- Leuchtpunkte, Rauch, Funken, Reifenspuren, Leuchtspur ----------
const Fx={parts:[],
  init(scene){this.scene=scene;const mk=(max,add)=>{const g=new THREE.BufferGeometry();const p=new Float32Array(max*3),c=new Float32Array(max*4),s=new Float32Array(max);for(const[k,a,n]of[['position',p,3],['col',c,4],['size',s,1]]){const b=new THREE.BufferAttribute(a,n);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b)}
      const m=new THREE.ShaderMaterial({uniforms:{map:{value:World.glowTex},h:{value:600}},transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,vertexShader:`attribute vec4 col;attribute float size;varying vec4 c;uniform float h;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);p.z+=min(.4,-p.z*.2);gl_Position=projectionMatrix*p;gl_PointSize=min(size*h/-p.z,420.);}`,fragmentShader:`uniform sampler2D map;varying vec4 c;
#define GK ${add?'1.5':'1.'}
void main(){float a=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(c.rgb*GK,c.a*a);\n#include <colorspace_fragment>\n}`});
      const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=add?6:5;if(add)o.layers.enable(1);scene.add(o);return{o,p,c,s,n:0,max,g,m}};
    this.add=mk(1400,true);this.alp=mk(560,false);
    const S=this.sk={max:900,n:0,p:new Float32Array(900*12),a:new Float32Array(900*4)};const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(S.p,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('al',new THREE.BufferAttribute(S.a,1).setUsage(THREE.DynamicDrawUsage));const ix=[];for(let k=0;k<900;k++)ix.push(k*4,k*4+1,k*4+2,k*4+2,k*4+1,k*4+3);g.setIndex(ix);
    S.m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,side:THREE.DoubleSide,vertexShader:`attribute float al;varying float a;void main(){a=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying float a;void main(){gl_FragColor=vec4(.03,.03,.035,a);}`}));S.m.frustumCulled=false;S.m.renderOrder=1;scene.add(S.m);S.g=g;
    this.tr=[];const tg=new THREE.BufferGeometry();this.tp=new Float32Array(32*6);this.tc=new Float32Array(32*6);tg.setAttribute('position',new THREE.BufferAttribute(this.tp,3).setUsage(THREE.DynamicDrawUsage));tg.setAttribute('color',new THREE.BufferAttribute(this.tc,3).setUsage(THREE.DynamicDrawUsage));this.tl=new THREE.LineSegments(tg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));this.tl.frustumCulled=false;scene.add(this.tl);
    // weiche Bodenschatten
    const sh=this.sh=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-PI/2),blobMat,90);blobMat.map=World.glowTex;sh.frustumCulled=false;sh.renderOrder=1;scene.add(sh)},
  put(L,x,y,z,s,r,g,b,a){if(L.n>=L.max)return;const k=L.n++;L.p[k*3]=x;L.p[k*3+1]=y;L.p[k*3+2]=z;L.c[k*4]=r;L.c[k*4+1]=g;L.c[k*4+2]=b;L.c[k*4+3]=a;L.s[k]=s},
  glow(x,y,z,s,c,a){if(Gfx.on)a*=.7;this.put(this.add,x,y,z,s,c.r,c.g,c.b,a)},
  part(o){if(this.parts.length>1000)this.parts.shift();o.t=0;o.vx=o.vx||0;o.vy=o.vy||0;o.vz=o.vz||0;this.parts.push(o)},
  smoke(x,y,z,o={}){this.part(Object.assign({x,y,z,vx:rnd(-.5,.5),vy:rnd(.4,1),vz:rnd(-.5,.5),l:rnd(.7,1.3),s:.5,s2:2.2,a:.28,c:[.85,.85,.86],g:0},o))},
  sparks(x,y,z,n,sp=5,c=[1,.75,.3]){for(let k=0;k<n;k++)this.part({x,y,z,vx:rnd(-sp,sp),vy:rnd(.5,sp),vz:rnd(-sp,sp),l:rnd(.2,.55),s:.09,s2:.03,a:1,c,g:13,add:1})},
  debris(x,y,z,n,c,sp=4){for(let k=0;k<n;k++)this.part({x,y,z,vx:rnd(-sp,sp),vy:rnd(1,sp),vz:rnd(-sp,sp),l:rnd(.5,1.1),s:.14,s2:.1,a:.95,c,g:12})},
  boom(x,y,z){for(let k=0;k<26;k++)this.part({x:x+rnd(-1,1),y:y+rnd(0,1),z:z+rnd(-1,1),vx:rnd(-6,6),vy:rnd(1,9),vz:rnd(-6,6),l:rnd(.35,.9),s:rnd(1.5,3),s2:rnd(3,5),a:.95,c:[1,rnd(.35,.7),.12],g:-1,add:1});for(let k=0;k<22;k++)this.smoke(x+rnd(-1.5,1.5),y+rnd(0,2),z+rnd(-1.5,1.5),{l:rnd(1.5,3.4),s:1.5,s2:6,a:.55,c:[.12,.11,.12],vy:rnd(1.5,4.5),vx:rnd(-2,2),vz:rnd(-2,2)});this.sparks(x,y,z,30,13);G.shake=Math.max(G.shake,1.2*clamp(1-dist2(x,z,G.player.x,G.player.z)/50,0,1))},
  skid(c,dt){const s=Math.sin(c.yaw),k=Math.cos(c.yaw);const on=(c.slip>.1||c.wheelspin>.25||c.in.hb&&c.speed>4||c.brake&&c.in.br>.9&&c.speed>9)&&c.x<318;const L=c.skL||(c.skL=[null,null]);for(let q=0;q<2;q++){const X=(q?1:-1)*(c.W2-c.t.tw/2),Z=-c.t.wb/2,px=c.x+X*k+Z*s,pz=c.z-X*s+Z*k,y=groundY(px,pz)+.025;if(!on){L[q]=null;continue}
      const l=L[q];if(!l){L[q]=[px,y,pz];continue}const d=dist2(px,pz,l[0],l[2]);if(d<.35)continue;const nx=-(pz-l[2])/d*.12,nz=(px-l[0])/d*.12,S=this.sk,i=S.n++%S.max,a=.62;if(d<4){S.p.set([l[0]+nx,l[1],l[2]+nz,l[0]-nx,l[1],l[2]-nz,px+nx,y,pz+nz,px-nx,y,pz-nz],i*12);S.a.fill(a,i*4,i*4+4);S.dirty=1}L[q]=[px,y,pz];
      if(Math.random()<.8)this.smoke(px+rnd(-.15,.15),y+.12,pz+rnd(-.15,.15),{l:rnd(1.1,2.6),a:.30*clamp(c.slip*3+c.wheelspin,.25,1),s:.45,s2:rnd(2.8,4.4),vx:c.vx*.15,vz:c.vz*.15})}},
  tracer(x,y,z,X,Y,Z){this.tr.push({a:[x,y,z,X,Y,Z],t:0});if(this.tr.length>30)this.tr.shift()},
  shadow(k,x,y,z,w,l,yaw){_mm.compose(_v1.set(x,y,z),_q1.setFromAxisAngle(_ax.set(0,1,0),yaw),V3(w,1,l));this.sh.setMatrixAt(k,_mm)},
  update(dt){const cam=G.cam.position;this.add.n=0;this.alp.n=0;const day=(1-World.night*.72)*(.32+.68*clamp(World.sun.intensity/3,World.night,1));
    for(let k=this.parts.length-1;k>=0;k--){const p=this.parts[k];p.t+=dt;if(p.t>p.l){this.parts.splice(k,1);continue}p.vy-=(p.g||0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.g>5&&p.y<groundY(p.x,p.z)+.03){p.y=groundY(p.x,p.z)+.03;p.vy*=-.3;p.vx*=.5;p.vz*=.5}else if(!p.g){p.vx*=Math.exp(-1.2*dt);p.vz*=Math.exp(-1.2*dt)}const f=p.t/p.l,d=p.add?1:day;this.put(p.add?this.add:this.alp,p.x,p.y,p.z,lerp(p.s,p.s2,Math.sqrt(f)),p.c[0]*d,p.c[1]*d,p.c[2]*d,p.a*(1-f)*(f<.1&&!p.add?f*10:1))}
    // Lichter der Stadt
    const n=World.night,r=SET.q==='niedrig'?110:190;if(n>.03){const lc=C(0xffb868);for(const l of World.lamps){if(l.p&&l.p.down)continue;const d=Math.abs(l.x-cam.x)+Math.abs(l.z-cam.z);if(d<r)this.glow(l.x,l.y-.15,l.z,2.1,lc,n*.8)}
      for(const l of World.glowSpots){if(l.blink&&(G.time%2)>1)continue;const d=dist2(l.x,l.z,cam.x,cam.z);if(d<r*(l.blink?4:1.1))this.glow(l.x,l.y,l.z,l.s,l.cc||(l.cc=C(l.c)),n*(l.blink?.9:.30))}}
    const W=C(0xfff0cc),Rd=C(0xff2018),Bl=C(0x3a6aff);let sk=0;
    for(const c of Cars){const d=dist2(c.x,c.z,cam.x,cam.z);if(d<65&&sk<60)this.shadow(sk++,c.x,c.y+.03,c.z,c.t.W*1.5,c.t.L*1.3,c.yaw);if(d>170||c.dead)continue;const on=c.driver&&(n>.15||c.lightsOn);const fr=c.t.L/2+.04;const q=(X,Y,Z,s,cc,a)=>{const w=c.world(X,Z);this.glow(w[0],c.y+Y,w[1],s,cc,a)};
      if(on){const hx=curve(c.t.plan,fr)-.24;q(hx,c.t.lh,fr+.05,.8,W,.5);q(-hx,c.t.lh,fr+.05,.8,W,.5)}if(c.brake&&c.driver||on){const rx=curve(c.t.plan,-fr)-.28,b=c.brake;q(rx,c.t.lt,-fr-.05,b?.75:.42,Rd,b?.6:.28);q(-rx,c.t.lt,-fr-.05,b?.75:.42,Rd,b?.6:.28)}
      if(c.siren){const f=(G.time*3.4)%1<.5;q(.3,1.62,-.23,f?2.6:.5,Bl,f?.95:.2);q(-.3,1.62,-.23,f?.5:2.6,Rd,f?.2:.95)}}
    for(const h of G.humans()){if(sk>=88)break;if(dist2(h.x,h.z,cam.x,cam.z)<40)this.shadow(sk++,h.x,Math.max(groundY(h.x,h.z),0)+.02,h.z,.85,.85,0)}this.sh.count=sk;this.sh.instanceMatrix.needsUpdate=true;
    for(const L of[this.add,this.alp]){L.g.setDrawRange(0,L.n);for(const k of['position','col','size'])L.g.attributes[k].needsUpdate=true;L.m.uniforms.h.value=G.renderer.domElement.height/(2*Math.tan(G.cam.fov*PI/360))}
    if(this.sk.dirty){this.sk.dirty=0;this.sk.g.attributes.position.needsUpdate=true;this.sk.g.attributes.al.needsUpdate=true}
    this.tc.fill(0);for(let k=this.tr.length-1;k>=0;k--){const t=this.tr[k];t.t+=dt;if(t.t>.09){this.tr.splice(k,1);continue}}this.tr.forEach((t,k)=>{this.tp.set(t.a,k*6);this.tc.set([1,.85,.5,1,.6,.2],k*6)});this.tl.geometry.attributes.position.needsUpdate=true;this.tl.geometry.attributes.color.needsUpdate=true}
};
