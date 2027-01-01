'use strict';
// ---------- Grundwerkzeuge ----------
const TAU=Math.PI*2, PI=Math.PI;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const wrap=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI};
const dampA=(a,b,k,dt)=>a+wrap(b-a)*(1-Math.exp(-k*dt));
const dist2=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let _rs=1986,_tn=0;const R=()=>{_rs=_rs+0x6D2B79F5|0;let s=_rs,t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};                       // Stadtaufbau: immer gleich
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)];
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
const _colCache={};
const C=h=>_colCache[h]||(_colCache[h]=new THREE.Color(h));
const shade=(h,f)=>{const c=h!==null&&typeof h==="object"?h:C(h);return{r:c.r*f,g:c.g*f,b:c.b*f}};
const fmt=n=>Math.round(n).toLocaleString('de-DE')+' €';
const $=id=>document.getElementById(id);

// ---------- Mesh-Baukasten: sammelt Flächen und macht daraus ein einziges Mesh ----------
// Wachsende Zahlenreihe mit festem Typ: braucht beim Bauen nur einen Bruchteil einer normalen Liste
// Nach dem Hochladen zur Grafikkarte braucht das Spiel die Kopie im Arbeitsspeicher nicht mehr
function frei(g,k){const t=g.attributes[k],b=t.isInterleavedBufferAttribute?t.data:t;b.onUpload(()=>{const gl=G.renderer.getContext();b.T=b.array.constructor;b.buf=gl.getParameter(gl.ARRAY_BUFFER_BINDING);b.array=null})}
// Löcher in Gebäuden (bresche.js)
let BRESCHE=null;
class Reihe{
  constructor(T,f=1){this.T=T;this.f=f;this.a=null;this.length=0}
  platz(k){const a=this.a,l=this.length;if(!a)this.a=new this.T(Math.max(96,k));else if(l+k>a.length){const b=new this.T(Math.max(l+k,Math.ceil(a.length*1.6)));b.set(l===a.length?a:a.subarray(0,l));this.a=b}}
  push(...v){this.platz(v.length);const a=this.a,f=this.f;let l=this.length;for(let k=0;k<v.length;k++)a[l++]=v[k]*f;this.length=l;return l}
  drei(x,y,z){this.platz(3);const a=this.a,f=this.f;let l=this.length;a[l]=x*f;a[l+1]=y*f;a[l+2]=z*f;this.length=l+3}
  zwei(x,y){this.platz(2);const l=this.length;this.a[l]=x;this.a[l+1]=y;this.length=l+2}
  aus(d=1){const o=new Float32Array(this.length),a=this.a;for(let k=0;k<o.length;k++)o[k]=a[k]/d;return o}
}
const NF=32767,CF=32767;
class MB{
  constructor(){this.leer();this.m=null}
  leer(){this.p=new Reihe(Float32Array);this.n=new Reihe(Int16Array,NF);this.u=new Reihe(Float32Array);this.c=new Reihe(Uint16Array,CF);this.i=new Reihe(Uint32Array)}
  v(x,y,z,nx,ny,nz,u,v,c){
    if(this.m){const e=this.m.elements;const X=e[0]*x+e[4]*y+e[8]*z+e[12],Y=e[1]*x+e[5]*y+e[9]*z+e[13],Z=e[2]*x+e[6]*y+e[10]*z+e[14];
      const NX=e[0]*nx+e[4]*ny+e[8]*nz,NY=e[1]*nx+e[5]*ny+e[9]*nz,NZ=e[2]*nx+e[6]*ny+e[10]*nz;const l=Math.hypot(NX,NY,NZ)||1;
      x=X;y=Y;z=Z;nx=NX/l;ny=NY/l;nz=NZ/l}
    this.p.drei(x,y,z);this.n.drei(nx,ny,nz);this.u.zwei(u,v);this.c.drei(Math.min(2,Math.max(0,c.r)),Math.min(2,Math.max(0,c.g)),Math.min(2,Math.max(0,c.b)));return this.p.length/3-1}
  // a unten links, b unten rechts, c oben rechts, d oben links (von vorn gesehen)
  quad(a,b,c,d,col,uv=[0,0,1,1],col2){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    if(typeof col==='number')col=C(col);const top2=col2||col;
    const i=this.v(...a,nx,ny,nz,uv[0],uv[1],col);this.v(...b,nx,ny,nz,uv[2],uv[1],col);this.v(...c,nx,ny,nz,uv[2],uv[3],top2);this.v(...d,nx,ny,nz,uv[0],uv[3],top2);
    this.i.push(i,i+1,i+2,i,i+2,i+3);return this}
  box(x0,y0,z0,x1,y1,z1,col,s=.25,skip=''){
    if(typeof col==='number')col=C(col);const w=(x1-x0)*s,h=(y1-y0)*s,d=(z1-z0)*s;
    this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col,[0,0,w,h]);
    this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col,[0,0,w,h]);
    this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col,[0,0,d,h]);
    this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col,[0,0,d,h]);
    if(!skip.includes('t'))this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],col,[0,0,w,d]);
    if(!skip.includes('b'))this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col,[0,0,w,d]);return this}
  add(g,mat,col){ // vorhandene Geometrie einbacken
    if(typeof col==='number')col=C(col);const old=this.m;this.m=mat?(old?old.clone().multiply(mat):mat):old;
    const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,cc=g.attributes.color,b=this.p.length/3;
    for(let k=0;k<p.count;k++)this.v(p.getX(k),p.getY(k),p.getZ(k),n.getX(k),n.getY(k),n.getZ(k),u?u.getX(k):0,u?u.getY(k):0,cc&&!col?{r:cc.getX(k),g:cc.getY(k),b:cc.getZ(k)}:col||C(0xffffff));
    if(g.index)for(let k=0;k<g.index.count;k++)this.i.push(b+g.index.getX(k));else for(let k=0;k<p.count;k++)this.i.push(b+k);
    this.m=old;return this}
  cyl(x,y,z,r0,r1,h,col,seg=10){return this.add(new THREE.CylinderGeometry(r1,r0,h,seg),T(x,y+h/2,z),col)}
  geometry(){const g=new THREE.BufferGeometry();
    const A=(k,a,n)=>g.setAttribute(k,new THREE.BufferAttribute(a,n));A('position',this.p.aus(),3);A('normal',this.n.aus(NF),3);A('uv',this.u.aus(),2);A('color',this.c.aus(CF),3);this.index(g);return g}
  index(g){const i=this.i,a=i.a?i.a.subarray(0,i.length):new Uint16Array(0);g.setIndex(new THREE.BufferAttribute(this.p.length/3<65536?new Uint16Array(a):new Uint32Array(a),1))}
  // Sparsame Fassung für die großen Stadtteile: kleine Zahlen, danach wird die Bauliste geleert
  knapp(){const g=new THREE.BufferGeometry(),N=this.p.length/3;g.setAttribute('position',new THREE.BufferAttribute(this.p.a.slice(0,N*3),3));
    const n=new Int8Array(N*4),c=new Uint16Array(N*4),b=this.n.a,d=this.c.a;for(let k=0;k<N;k++){const q=k*4,w=k*3;n[q]=b[w]/258;n[q+1]=b[w+1]/258;n[q+2]=b[w+2]/258;c[q]=Math.min(65535,d[w]*2);c[q+1]=Math.min(65535,d[w+1]*2);c[q+2]=Math.min(65535,d[w+2]*2);c[q+3]=65535}
    g.setAttribute('normal',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(n,4),3,0,true));g.setAttribute('color',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(c,4),3,0,true));g.setAttribute('uv',new THREE.BufferAttribute(this.u.a.slice(0,N*2),2));this.index(g);g.computeBoundingSphere();this.leer();frei(g,'normal');frei(g,'uv');const x=g.index;x.onUpload(()=>{const gl=G.renderer.getContext();x.T=x.array.constructor;x.buf=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);x.array=null});return g}
}
const T=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V3(sx,sy,sz));

// ---------- Leinwand-Texturen ----------
function tex(w,h,draw,o={}){const c=document.createElement('canvas'),kk=(IS_TOUCH&&h>2000?.62:1)*(window.SPAR&&w*h>400000?.6:1);c.width=Math.round(w*kk);c.height=Math.round(h*kk);const g=c.getContext('2d'),rs=_rs;_rs=9000+(++_tn)*77;if(kk!==1)g.scale(kk,kk);draw(g,w,h);_rs=rs;
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(!o.data)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=o.an||4;if(IS_TOUCH)t.onUpdate=()=>{t.onUpdate=null;setTimeout(()=>{c.width=c.height=1},2500)};return t}
function speckle(g,w,h,n,a,dark=0,light=255){for(let i=0;i<n;i++){const v=R()<.5?dark:light;g.fillStyle=`rgba(${v},${v},${v},${R()*a})`;const s=1+R()*2;g.fillRect(R()*w,R()*h,s,s)}}
function blotch(g,w,h,n,a,col='0,0,0',rmax=60){for(let i=0;i<n;i++){const x=R()*w,y=R()*h,r=10+R()*rmax;for(const ox of[-w,0,w])for(const oy of[-h,0,h]){if(x+ox+r<0||x+ox-r>w||y+oy+r<0||y+oy-r>h)continue;
  const q=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);g.fillStyle=q;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}}}

// ---------- Einstellungen & Spielstand ----------
let COMIC=true;try{COMIC=localStorage.getItem('syg.stil')!=='echt'}catch(e){}
const Store={get(k,d){try{const v=localStorage.getItem('neonkueste.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('neonkueste.'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('neonkueste.'+k)}catch(e){}}};
const IS_TOUCH=matchMedia('(pointer:coarse)').matches||/[?&#]touch/.test(location.href);
// Merkt sich, ob das Spiel beim letzten Mal abgestürzt ist (Handy hatte zu wenig Speicher), und startet dann sparsam
window.SPAR=0;try{const L=localStorage,t=+L.getItem('syg.lauf')||0;if(t&&Date.now()-t<36e5)L.setItem('syg.spar','1');window.SPAR=+L.getItem('syg.spar')||0;const an=()=>L.setItem('syg.lauf',Date.now()),aus=()=>L.removeItem('syg.lauf');if(IS_TOUCH){an();addEventListener('pagehide',aus);document.addEventListener('visibilitychange',()=>document.hidden?aus():an())}}catch(e){}
const SET=Object.assign({q:IS_TOUCH?'mittel':'hoch',vol:.8,music:.6,sens:1},Store.get('set',{}));

// ---------- Statische Kollision im Raster ----------
const CELL=20,Grid=new Map();
function gridAdd(o,x0,z0,x1,z1){for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++){const k=i*4096+j;let a=Grid.get(k);if(!a)Grid.set(k,a=[]);a.push(o)}}
const Boxes=[];let BASE=0;
function addBox(x0,z0,x1,z1,h=6,y0=0){h+=BASE;if(BASE&&!y0)y0=-90;const b={t:0,x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1),h,y0,on:true,s:0};Boxes.push(b);gridAdd(b,b.x0,b.z0,b.x1,b.z1);return b}
function addCirc(x,z,r,h=4,prop=null){h+=BASE;const c={t:1,x,z,r,h,prop,on:true,s:0};gridAdd(c,x-r,z-r,x+r,z+r);return c}
// Hausgrundriss mit beliebigen Ecken; außen liegt links der Kante a nach b
function addPoly(P,h=6,y0=-1){let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9,A=0;P.forEach((p,k)=>{const q=P[(k+1)%P.length];A+=p[0]*q[1]-q[0]*p[1];x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])});if(A>0)P=P.slice().reverse();const o={t:2,P,x0,z0,x1,z1,h,y0,on:true,s:0};gridAdd(o,x0,z0,x1,z1);return o}
function polyIn(P,x,z){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function randPoly(P,x,z){let bd=1e9,r=null;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1e-6,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,1),px=a[0]+dx*t,pz=a[1]+dz*t,d=(px-x)**2+(pz-z)**2;if(d<bd-1e-6){bd=d;r=[px,pz,-dz/Math.sqrt(l),dx/Math.sqrt(l)]}}r.push(Math.sqrt(bd));return r}
let _stamp=0;const _q=[];
function near(x,z,r){_q.length=0;_stamp++;const i1=Math.floor((x+r)/CELL),j1=Math.floor((z+r)/CELL);
  for(let i=Math.floor((x-r)/CELL);i<=i1;i++)for(let j=Math.floor((z-r)/CELL);j<=j1;j++){const a=Grid.get(i*4096+j);if(a)for(const o of a)if(o.s!==_stamp&&o.on){o.s=_stamp;_q.push(o)}}return _q}
// Strahl gegen Gebäude; liefert Entfernung oder Infinity
function rayStatic(x,y,z,dx,dy,dz,max,circ=false){let best=max;const steps=Math.ceil(max/CELL)+1;_stamp++;
  for(let s=0;s<=steps*2;s++){const t=Math.min(max,s*CELL/2),px=x+dx*t,pz=z+dz*t;if(t-CELL>best)break;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=Grid.get((Math.floor(px/CELL)+a)*4096+Math.floor(pz/CELL)+b);if(!l)continue;
      for(const o of l){if(o.s===_stamp||!o.on)continue;o.s=_stamp;
        if(o.t===2){const Q=o.P;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],ex=b[0]-a[0],ez=b[1]-a[1],D=dx*ez-dz*ex;if(Math.abs(D)<1e-9)continue;const t=((a[0]-x)*ez-(a[1]-z)*ex)/D,u=((a[0]-x)*dz-(a[1]-z)*dx)/D;if(t<0||t>=best||u<0||u>1)continue;const Y=y+dy*t;if(Y<o.h&&Y>o.y0&&!(BRESCHE&&BRESCHE.N&&BRESCHE.da(x+dx*t,Y,z+dz*t)))best=t}continue}
        if(o.t===0){let t0=0,t1=best;
          if(Math.abs(dx)<1e-7){if(x<o.x0||x>o.x1)continue}else{let a=(o.x0-x)/dx,b=(o.x1-x)/dx;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b)}
          if(Math.abs(dz)<1e-7){if(z<o.z0||z>o.z1)continue}else{let a=(o.z0-z)/dz,b=(o.z1-z)/dz;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b)}
          if(Math.abs(dy)<1e-7){if(y<o.y0||y>o.h)continue}else{let a=(o.y0-y)/dy,b=(o.h-y)/dy;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b)}
          if(t0<=t1&&t0<best&&!(BRESCHE&&BRESCHE.N&&BRESCHE.da(x+dx*t0,y+dy*t0,z+dz*t0)))best=t0;
        }else if(circ){const ex=o.x-x,ez=o.z-z,L=dx*dx+dz*dz;if(L<1e-6)continue;const tt=(ex*dx+ez*dz)/L;if(tt<0||tt>best)continue;const d=Math.hypot(ex-dx*tt,ez-dz*tt);if(d<o.r&&y+dy*tt<o.h)best=Math.min(best,Math.max(0,tt-o.r))}}}}
  return best>=max?Infinity:best}
let los=(ax,az,bx,bz,y=Player.y<-2.3?Player.y+1.4:1.4)=>{const d=dist2(ax,az,bx,bz);return d<.5||rayStatic(ax,y,az,(bx-ax)/d,0,(bz-az)/d,d)===Infinity};
// Kreis aus Hindernissen schieben
function pushOut(o,r){let hit=false;const loch=BRESCHE&&BRESCHE.N&&BRESCHE.da(o.x,(o.y||0)+.9,o.z);for(const s of near(o.x,o.z,r+.5)){if(loch&&!s.prop)continue;if(s.y0>(o.y||0)+1.9||(o.y||0)<-2.6&&!(s.y0<-2.6))continue;
  if(s.t===2){if((o.y||0)>2.5&&s.haus&&s.haus.o===s&&typeof Haken!=='undefined'&&o.y>Haken.dachH(Haken.roof(s),o.x,o.z)-.35)continue;if((o.y||0)>s.h-.05||o.x<s.x0-r||o.x>s.x1+r||o.z<s.z0-r||o.z>s.z1+r)continue;const q=randPoly(s.P,o.x,o.z),d=q[4],i=polyIn(s.P,o.x,o.z);if(!i&&d>=r)continue;hit=true;if(i||d<1e-4){o.x=q[0]+q[2]*r;o.z=q[1]+q[3]*r}else{o.x=q[0]+(o.x-q[0])/d*r;o.z=q[1]+(o.z-q[1])/d*r}continue}
  if(s.t===0){if((o.y||0)>s.h-.05)continue;const cx=clamp(o.x,s.x0,s.x1),cz=clamp(o.z,s.z0,s.z1);let dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz);
    if(d>=r)continue;hit=true;if(d>1e-4){o.x=cx+dx/d*r;o.z=cz+dz/d*r}else{const a=[o.x-s.x0,s.x1-o.x,o.z-s.z0,s.z1-o.z],m=Math.min(...a);if(m===a[0])o.x=s.x0-r;else if(m===a[1])o.x=s.x1+r;else if(m===a[2])o.z=s.z0-r;else o.z=s.z1+r}
  }else{const dx=o.x-s.x,dz=o.z-s.z,d=Math.hypot(dx,dz),m=r+s.r;if(d<m&&(o.y||0)<s.h){hit=true;if(d>1e-4){o.x=s.x+dx/d*m;o.z=s.z+dz/d*m}else o.x+=m}}}return hit}
