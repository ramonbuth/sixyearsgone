'use strict';
// ---------- Region westlich der Stadt: Gelände, Landstraßen und vier weitere Orte ----------
const REG={X0:-2080,X1:-407,Z0:-1240,Z1:1240,S:4,towns:[],nodes:[],edges:[],bridges:[],blocks:[],gate:{2:-1,6:-1},walkLines:[]};
{const f=(a,b)=>{const q=Math.sin(a*127.1+b*311.7)*43758.5453;return q-Math.floor(q)};
 const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,U=u*u*(3-2*u),V=v*v*(3-2*v);return lerp(lerp(f(i,j),f(i+1,j),U),lerp(f(i,j+1),f(i+1,j+1),U),V)};
 REG.ns=ns;REG.fb=(x,y)=>ns(x,y)*.52+ns(x*2.1+5,y*2.1+1)*.27+ns(x*4.3+2,y*4.3+9)*.14+ns(x*8.7,y*8.7+4)*.07}
const TOWN={
  erhardo:{name:'ErhardoTown',sub:'Glück auf! 8.412 Einwohner',x:-980,z:340,hx:200,hz:180,y:6,xs:[-1155,-1065,-975,-885,-805],zs:[190,270,350,430,495],cut:[[0,1,1,1],[3,3,4,3],[1,3,1,4]],tree:'laub',streets:['Zechenstraße','Erhardo-Allee','Am Förderturm','Brauhausgasse','Steigerweg'],cross:['Kumpelgasse','Marktstraße','Kaiserstraße','Hüttenweg','Lorenweg']},
  lumera:{name:'Santa Lumera',sub:'Die weiße Stadt am Meer',x:-840,z:-850,hx:190,hz:130,y:3.2,xs:[-1010,-935,-850,-765,-690],zs:[-945,-870,-800,-735],cut:[[2,0,3,0]],tree:'palme',streets:['Calle Blanca','Calle del Faro','Paseo Lumera','Calle Azul','Calle Sal'],cross:['Paseo del Mar','Calle Mayor','Plaza Nueva','Camino Viejo']},
  gold:{name:'Goldstaub',sub:'Hier gewinnt immer einer. Meistens Otto.',x:-1600,z:-420,hx:195,hz:115,y:18,xs:[-1770,-1680,-1595,-1510,-1430],zs:[-505,-420,-335],cut:[[3,1,3,2]],tree:'kaktus',streets:['Schürferweg','Nuggetstraße','Goldstaub Strip','Kaktusgasse','Rancherweg'],cross:['Minenstraße','Wüstenring','Geistergasse']},
  kiefern:{name:'Kiefernbach',sub:'Luftkurort, 611 Einwohner und ein Bär',x:-1560,z:650,hx:155,hz:120,y:46,xs:[-1690,-1610,-1530,-1440],zs:[560,650,735],cut:[[1,1,1,2]],tree:'kiefer',streets:['Tannensteig','Bachgasse','Kurpromenade','Seeweg'],cross:['Dorfstraße','Kiefernallee','Mühlenweg']}};
const CITYNAME='Mimosovic City';
REG.lake={x:-1330,z:760,rx:74,rz:52,y:42.6};
REG.inside=(x,z)=>x<REG.X1;
REG.townAt=(x,z,m=0)=>{for(const k in TOWN){const t=TOWN[k];if(Math.abs(x-t.x)<t.hx+m&&Math.abs(z-t.z)<t.hz+m)return t}return null};
// Höhe: Brücke, dann Gitter, dann Gehweg
REG.h=function(x,z){const S=this.S,u=clamp((x-this.X0)/S,0,this.nx-1.001),v=clamp((z-this.Z0)/S,0,this.nz-1.001),i=u|0,j=v|0,a=u-i,b=v-j,H=this.H,k=j*this.nx+i;return (H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+this.nx]*(1-a)+H[k+this.nx+1]*a)*b};
REG.y=function(x,z){for(const b of this.bridges)if(Math.abs(z-b.z)<b.w&&x>b.x0&&x<=b.x1){if(b.flat)return b.flat;const t=(x-b.x0)/(b.x1-b.x0);return lerp(b.y0,0,smooth(0,1,t))+b.arch*Math.sin(t*PI)}
  if(x>-416.5&&Math.abs(z)<416.5)return Math.abs(Math.abs(z)-200)<10?0:CURB;
  let h=this.h(x,z);for(const t of this.townL)if(Math.abs(x-t.x)<t.hx&&Math.abs(z-t.z)<t.hz){for(const b of t.blocks)if(x>b[0]&&x<b[2]&&z>b[1]&&z<b[3])return h+.13;break}return h};
REG.wet=function(x,z){if(x>-407&&Math.abs(x)<420)return false;const h=this.y(x,z),L=this.lake;return h<-1.1||(x<-2062||Math.abs(z)>1228)||(h<L.y-1&&dist2(x,z,L.x,L.z)<L.rx+12)};
const _g0=groundY;groundY=function(x,z){return x<-407&&REG.H?REG.y(x,z):_g0(x,z)};
const _d0=district;district=function(x,z){if(x>=-420)return _d0(x,z);const t=REG.townAt(x,z,15);if(t)return t.name;return x>-560?'Blauer Kanal':z<-930?'Nordküste':z>950?'Südkap':x<-1300&&z<-120?'Goldstaub-Wüste':x<-1220&&z>380?'Kiefernwald':z>40?'Kohlental':'Lindenfelder'};

// ---------- Straßennetz ----------
REG.plan=function(){const N=this.nodes,E=this.edges;const node=(x,z,o={})=>{const n=Object.assign({x,z,id:N.length,e:[]},o);N.push(n);return n};
  const edge=(a,b,ctrl,o)=>{let P=[];const raw=[V3(a.x,0,a.z),...ctrl.map(c=>V3(c[0],0,c[1])),V3(b.x,0,b.z)];if(raw.length===2){const L=dist2(a.x,a.z,b.x,b.z),n=Math.max(2,Math.round(L/8));for(let k=0;k<=n;k++)P.push([lerp(a.x,b.x,k/n),lerp(a.z,b.z,k/n)])}
    else{const c=new THREE.CatmullRomCurve3(raw,false,'centripetal'),L=c.getLength(),n=Math.round(L/8);P=c.getSpacedPoints(n).map(p=>[p.x,p.z])}
    const e=Object.assign({a,b,P,id:E.length,hw:5,L:0},o);e.D=[0];for(let k=1;k<P.length;k++)e.D.push(e.D[k-1]+dist2(...P[k-1],...P[k]));e.L=e.D[P.length-1];a.e.push([e,1]);b.e.push([e,-1]);E.push(e);return e};
  this.townL=[];const TN={};
  for(const key in TOWN){const t=TOWN[key];t.key=key;t.blocks=[];this.townL.push(t);const g=TN[key]=[];const off=(i,j,k,l)=>t.cut.some(c=>c[0]===i&&c[1]===j&&c[2]===k&&c[3]===l);
    t.xs.forEach((x,i)=>{g.push([]);t.zs.forEach((z,j)=>g[i].push(node(x,z,{t})))});
    for(let i=0;i<t.xs.length;i++)for(let j=0;j<t.zs.length;j++){if(i+1<t.xs.length&&!off(i,j,i+1,j))edge(g[i][j],g[i+1][j],[],{hw:6,t,nm:t.cross[j]});if(j+1<t.zs.length&&!off(i,j,i,j+1))edge(g[i][j],g[i][j+1],[],{hw:6,t,nm:t.streets[i]})}
    // Häuserblöcke; fehlende Straßen verbinden Nachbarn
    const seen={};for(let i=0;i+1<t.xs.length;i++)for(let j=0;j+1<t.zs.length;j++){if(seen[i+','+j])continue;let i1=i+1,j1=j+1;if(off(i,j1,i+1,j1)&&j1+1<t.zs.length){seen[i+','+j1]=1;j1++}else if(off(i1,j,i1,j+1)&&i1+1<t.xs.length){seen[i1+','+j]=1;i1++}
      const b=[t.xs[i]+6,t.zs[j]+6,t.xs[i1]-6,t.zs[j1]-6];b.i=i;b.j=j;b.big=i1-i>1||j1-j>1;t.blocks.push(b)}}
  const g1=node(-400,200,{gate:6}),g2=node(-400,-200,{gate:2});this.gate={6:g1,2:g2};
  const b1=node(-560,200),b2=node(-560,-200),k1=node(-645,205),k2=node(-650,-330);
  for(const[a,b]of[[g1,b1],[g2,b2]]){edge(a,b,[],{hw:5,bridge:1,nm:'Kanalbrücke'});this.bridges.push({x0:-560,x1:-407,z:a.z,w:7.2,y0:3,arch:3.4})}
  edge(b1,k1,[],{nm:'Kohlentalstraße'});edge(b2,k2,[[-600,-215],[-638,-260]],{nm:'Küstenstraße'});
  edge(k1,TN.erhardo[4][2],[[-700,235],[-745,310],[-775,350]],{nm:'Kohlentalstraße'});
  edge(k1,k2,[[-640,120],[-596,20],[-640,-90],[-712,-190],[-700,-285]],{nm:'Kanalweg'});
  edge(k2,TN.lumera[3][3],[[-690,-440],[-645,-540],[-700,-640],[-765,-690]],{nm:'Küstenstraße'});
  const w1=node(-1010,-170);edge(TN.erhardo[2][0],w1,[[-975,120],[-930,40],[-985,-70]],{nm:'Lindenallee'});edge(w1,k2,[[-920,-235],[-800,-230],[-720,-300]],{nm:'Lindenallee'});
  edge(w1,TN.gold[4][1],[[-1100,-150],[-1190,-250],[-1290,-290],[-1360,-400]],{nm:'Wüstenstraße'});
  edge(TN.erhardo[0][2],TN.kiefern[3][1],[[-1210,350],[-1270,420],[-1240,520],[-1310,590],[-1375,560],[-1400,640]],{nm:'Passstraße'});
  edge(TN.kiefern[2][0],TN.gold[2][2],[[-1530,500],[-1590,410],[-1500,320],[-1560,220],[-1670,170],[-1720,40],[-1640,-60],[-1690,-170],[-1610,-250]],{nm:'Adlerpass'});
  edge(TN.gold[2][0],TN.lumera[0][2],[[-1595,-570],[-1530,-660],[-1400,-690],[-1310,-790],[-1190,-800],[-1090,-835]],{nm:'Nordstraße'});
  const c1=node(-820,850),c2=node(-820,925);edge(TN.erhardo[3][4],c1,[[-885,560],[-830,650],[-880,760]],{nm:'Kapstraße'});edge(c1,c2,[[-783,888]],{nm:'Kap Mimo'});edge(c1,c2,[[-857,888]],{nm:'Kap Mimo'})};
REG.terrain=function(){const S=this.S,nx=this.nx=Math.round((this.X1-this.X0)/S)+2,nz=this.nz=Math.round((this.Z1-this.Z0)/S)+1,H=this.H=new Float32Array(nx*nz),D=this.D=new Float32Array(nx*nz).fill(1e3),RH=new Float32Array(nx*nz);
  const coast=(x,z)=>{const w=this.fb(x*.0034+1,3)*150-75,w2=this.fb(x*.016,7)*34-17,ve=this.fb(9,z*.007)*60-30,lu=smooth(150,260,Math.abs(x+850));const n=smooth(-1068-(w+w2)*lu,-985-(w+w2)*lu*.9,z),s=smooth(1050+w*1.1+w2,930+w*1.1+w2,z),br=smooth(20,90,Math.min(Math.abs(z-200),Math.abs(z+200))),e=smooth(-500+(ve-14)*br,-585+(ve-14)*br,x);return Math.min(n,s,e)};
  const base=(x,z)=>{const c=coast(x,z);let m=this.fb(x*.0042+9,z*.0042+2);const west=smooth(-1720,-2060,x),mid=smooth(-1150,-1450,x)*(1-smooth(-1720,-1800,x));let h=4+m*13+Math.pow(this.fb(x*.011,z*.011),2)*10;
    // Wald- und Passgebirge
    const f=smooth(-1150,-1330,x)*smooth(-60,240,z);h+=f*(24+Math.pow(1-Math.abs(this.fb(x*.0052+3,z*.0052)*2-1),1.6)*74);const gl=smooth(-1180,-1380,x)*smooth(60,-160,z);h+=gl*(6+m*9);const mesa=smooth(.56,.60,this.fb(x*.0068+20,z*.0068+4))*gl;h+=mesa*26;
    h+=west*(60+130*this.fb(x*.004,z*.004+7));const L=this.lake,ld=Math.hypot((x-L.x)/L.rx,(z-L.z)/L.rz);if(ld<2)h=lerp(ld<1?L.y-4.5*(1-ld*ld)-.4:L.y+1.6,h,smooth(1.0,1.9,ld));return lerp(-7,h,c)};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)H[j*nx+i]=base(this.X0+i*S,this.Z0+j*S);
  const tl=(x,z)=>{for(const t of this.townL){const dx=Math.max(0,Math.abs(x-t.x)-t.hx),dz=Math.max(0,Math.abs(z-t.z)-t.hz),d=Math.hypot(dx,dz);if(d<90)return[t.y,d]}return null};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=this.X0+i*S,z=this.Z0+j*S,q=tl(x,z);if(q)H[j*nx+i]=lerp(q[0],H[j*nx+i],smooth(4,88,q[1]))}
  const h0=H.slice(),at=(x,z)=>{const i=clamp(Math.round((x-this.X0)/S),0,nx-1),j=clamp(Math.round((z-this.Z0)/S),0,nz-1);return h0[j*nx+i]};
  for(const n of this.nodes)n.y=n.gate?0:n.t?n.t.y:Math.max(2.6,at(n.x,n.z));for(const n of this.nodes)if(n.x===-560)n.y=3;const fixd=n=>n.gate||n.t||n.x===-560;for(let r=0;r<20;r++)for(const e of this.edges){if(e.t||e.bridge)continue;const m=.095*Math.max(0,e.L-40);if(!fixd(e.b))e.b.y=clamp(e.b.y,e.a.y-m,e.a.y+m);if(!fixd(e.a))e.a.y=clamp(e.a.y,e.b.y-m,e.b.y+m)}
  for(const e of this.edges){if(e.bridge){e.Y=e.P.map((p,k)=>p[0]>-407?0:this.y0b(p[0]));continue}let Y=e.P.map(p=>Math.max(2.4,at(...p)));const n=Y.length;for(let it=0;it<(e.t?0:26);it++){const Q=Y.slice();for(let k=0;k<n;k++){let s=0,c=0;for(let q=-3;q<=3;q++){const w=clamp(k+q,0,n-1);s+=Y[w];c++}Q[k]=s/c}Q[0]=e.a.y;Q[n-1]=e.b.y;Y=Q}if(!e.t){for(let r=0;r<3;r++){for(let k=0;k<n;k++){const a=Math.max(0,e.D[k]-18)*.11,b=Math.max(0,e.L-e.D[k]-18)*.11;Y[k]=clamp(clamp(Y[k],e.a.y-a,e.a.y+a),e.b.y-b,e.b.y+b)}for(let k=1;k<n;k++)Y[k]=clamp(Y[k],Y[k-1]-.9,Y[k-1]+.9);for(let k=n-2;k>=0;k--)Y[k]=clamp(Y[k],Y[k+1]-.9,Y[k+1]+.9)}}Y[0]=e.a.y;Y[n-1]=e.b.y;e.Y=Y;
    for(let k=0;k<n-1;k++){const[ax,az]=e.P[k],[bx,bz]=e.P[k+1];for(let s=0;s<3;s++){const u=s/3,x=lerp(ax,bx,u),z=lerp(az,bz,u),y=lerp(Y[k],Y[k+1],u),R0=e.t?14:46;const i0=Math.max(0,Math.floor((x-R0-this.X0)/S)),i1=Math.min(nx-1,Math.ceil((x+R0-this.X0)/S)),j0=Math.max(0,Math.floor((z-R0-this.Z0)/S)),j1=Math.min(nz-1,Math.ceil((z+R0-this.Z0)/S));
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(this.X0+i*S-x,this.Z0+j*S-z),q=j*nx+i;if(d<D[q]){D[q]=d;RH[q]=y}}}}}
  for(let q=0;q<H.length;q++)if(D[q]<46&&!(D[q]>13&&tl(this.X0+(q%nx)*S,this.Z0+Math.floor(q/nx)*S)?.[1]===0))H[q]=lerp(RH[q],H[q],smooth(8.5,44,D[q]));
  for(const[x,z,r0,,s4]of this.spots){const nb=this.near(x,z),y=nb.d<r0+14||s4?this.h(nb.x,nb.z):this.h(x,z);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const d=Math.max(Math.abs(this.X0+i*S-x),Math.abs(this.Z0+j*S-z)),q=j*nx+i;if(d>r0+26||D[q]<8.5)continue;H[q]=lerp(y,H[q],smooth(r0,r0+25,d)*smooth(8,14,D[q])+(D[q]<14?0:0))}}};
REG.tankL=[[-612,184.5,1],[-1378,-431,1]];REG.hofL=[[-770,60],[-1130,40],[-840,-330],[-1090,-420]];REG.klub=[-1255,-238];REG.spots=[[REG.klub[0],REG.klub[1]+6,27,1],...REG.tankL.map(p=>[p[0]+4,p[1],22,.8]),...REG.hofL.map(p=>[p[0]+8,p[1],38,1]),[-735,705,82,1,1]];
REG.y0b=x=>{const t=(x+560)/153;return lerp(3,0,smooth(0,1,t))+3.4*Math.sin(clamp(t,0,1)*PI)};

// ---------- Wegsuche ----------
REG.near=function(x,z,not){let b=null,bd=1e9;for(const e of this.edges){if(e===not)continue;for(let k=0;k<e.P.length-1;k++){const[ax,az]=e.P[k],[bx,bz]=e.P[k+1],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=clamp(((x-ax)*dx+(z-az)*dz)/l,0,1),px=ax+dx*t,pz=az+dz*t,d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;b={e,s:e.D[k]+Math.sqrt(l)*t,x:px,z:pz}}}}b.d=Math.sqrt(bd);return b};
REG.sub=function(e,s0,s1){const o=[],f=s1>=s0;const at=s=>{let k=0;while(k<e.D.length-2&&e.D[k+1]<s)k++;const t=(s-e.D[k])/(e.D[k+1]-e.D[k]);return[lerp(e.P[k][0],e.P[k+1][0],t),lerp(e.P[k][1],e.P[k+1][1],t)]};const n=Math.max(1,Math.round(Math.abs(s1-s0)/(e.t?60:22)));for(let k=0;k<=n;k++)o.push(at(lerp(s0,s1,k/n)));return o};
REG.dij=function(src){const N=this.nodes.length,d=new Float64Array(N).fill(1e12),pv=new Array(N),done=new Uint8Array(N);for(const[n,c]of src)d[n.id]=c;for(;;){let b=-1;for(let k=0;k<N;k++)if(!done[k]&&(b<0||d[k]<d[b]))b=k;if(b<0||d[b]>1e11)break;done[b]=1;const n=this.nodes[b];for(const[e,s]of n.e){const m=s>0?e.b:e.a,c=d[b]+e.L;if(c<d[m.id]){d[m.id]=c;pv[m.id]=[n,e,s]}}if(n.gate){const m=this.gate[8-n.gate],c=d[b]+430;if(c<d[m.id]){d[m.id]=c;pv[m.id]=[n,null,0]}}}return{d,pv}};
REG.route=function(x,z,X,Z){const inA=x<-407,inB=X<-407;let A=inA?this.near(x,z):null,B=inB?this.near(X,Z):null;
  if(A&&B&&A.e===B.e)return[...this.sub(A.e,A.s,B.s),[X,Z]];
  const src=A?[[A.e.a,A.s],[A.e.b,A.e.L-A.s]]:[2,6].map(j=>[this.gate[j],Math.abs(x+400)+Math.abs(z-ZR[j])]);const{d,pv}=this.dij(src);const ends=B?[[B.e.a,B.s],[B.e.b,B.e.L-B.s]]:[2,6].map(j=>[this.gate[j],Math.abs(X+400)+Math.abs(Z-ZR[j])]);
  let e=ends[0];for(const q of ends)if(d[q[0].id]+q[1]<d[e[0].id]+e[1])e=q;let n=e[0],P=[];if(B)P=this.sub(B.e,n===B.e.a?0:B.e.L,B.s);while(pv[n.id]){const[m,ed,s]=pv[n.id];const seg=ed?this.sub(ed,s>0?0:ed.L,s>0?ed.L:0):[[m.x,m.z],[n.x,n.z]];P=[...seg.slice(0,-1),...(P.length?P:[[n.x,n.z]])];n=m}
  if(A)P=[...this.sub(A.e,A.s,n===A.e.a?0:A.e.L).slice(0,-1),...(P.length?P:[[n.x,n.z]])];else P=[..._route0(x,z,n.x,n.z).slice(0,-1),...P];
  if(B)P.push([X,Z]);else{const g=e[0];P=[...P,..._route0(g.x,g.z,X,Z).slice(1)]}return P};

// ---------- Verkehr außerhalb des Rasters ----------
REG.lane=function(a,e,dir,from){const o=2.5,trim=e.t?8.5:e.bridge?16:13,s0=dir>0?trim:e.L-trim,s1=dir>0?e.L-trim:trim,L=Math.abs(s1-s0),n=Math.max(2,Math.ceil(L/2.5));const P=[];for(let k=0;k<=n;k++){const s=lerp(s0,s1,k/n);let q=0;while(q<e.D.length-2&&e.D[q+1]<s)q++;const t=(s-e.D[q])/(e.D[q+1]-e.D[q]),dx=(e.P[q+1][0]-e.P[q][0])*dir,dz=(e.P[q+1][1]-e.P[q][1])*dir,l=Math.hypot(dx,dz);P.push({x:lerp(e.P[q][0],e.P[q+1][0],t)-dz/l*o,z:lerp(e.P[q][1],e.P[q+1][1],t)+dx/l*o,v:e.t?10.5:17,a:Math.atan2(dx,dz)})}
  for(let k=1;k<P.length-1;k++){const c=Math.abs(wrap(P[k+1].a-P[k-1].a));if(c>.02)P[k].v=Math.min(P[k].v,Math.max(7,Math.sqrt(3.4*5/c)))}const w=P.length;for(let k=0;k<6;k++)if(P[w-1-k])P[w-1-k].v=Math.min(P[w-1-k].v,7+k*.9);
  if(from!==undefined&&a.path.length){const p=a.path[a.path.length-1],q=P[0],d=dist2(p.x,p.z,q.x,q.z),m=Math.max(3,Math.round(d/2.2));const ux=Math.sin(from),uz=Math.cos(from),vx=Math.sin(q.a),vz=Math.cos(q.a),c1=[p.x+ux*d*.42,p.z+uz*d*.42],c2=[q.x-vx*d*.42,q.z-vz*d*.42];for(let k=1;k<m;k++){const t=k/m,u=1-t;a.path.push({x:u*u*u*p.x+3*u*u*t*c1[0]+3*u*t*t*c2[0]+t*t*t*q.x,z:u*u*u*p.z+3*u*u*t*c1[1]+3*u*t*t*c2[1]+t*t*t*q.z,v:Math.abs(wrap(q.a-from))>.5?4.8:8.5,jn:1})}}
  for(const p of P)a.path.push(p);a.g={e,dir,h:P[P.length-1].a}};
REG.extend=function(a){const g=a.g,n=g.dir>0?g.e.b:g.e.a;if(n.gate){a.g=null;a.i=0;a.j=n.gate;a.dx=1;a.dz=0;a.k=0;a.nr=1;Traffic.extend(a);a.nr=0;return}
  const o=n.e.filter(([e])=>e!==g.e);if(!o.length){this.lane(a,g.e,-g.dir,g.h);return}const w=o.map(([e,s])=>{const q=s>0?e.P[1]:e.P[e.P.length-2];return Math.abs(wrap(Math.atan2(q[0]-n.x,q[1]-n.z)-g.h))<.6?3:1.4});let r=Math.random()*w.reduce((x,y)=>x+y,0),k=0;while(k<o.length-1&&(r-=w[k])>0)k++;this.lane(a,o[k][0],o[k][1],g.h)};
REG.enter=function(a){const n=this.gate[a.j],[e,s]=n.e[0];const h=Math.atan2(a.dx,a.dz);this.lane(a,e,s,h)};
REG.pickEdge=function(px,pz,r){for(let q=0;q<14;q++){const e=pick(this.edges);const k=Math.floor(rnd(e.P.length));if(dist2(...e.P[k],px,pz)<r)return e}return null};
REG.spawn=function(px,pz){const L=this.edges.filter(e=>e.P.some(p=>dist2(p[0],p[1],px,pz)<185));for(let q=0;q<14&&L.length;q++){const e=pick(L),dir=Math.random()<.5?1:-1,a={path:[],k:0,idx:0,stuck:0,ign:0,stun:0,panic:0,i:0,j:0,dx:0,dz:0};this.lane(a,e,dir);const id=Math.floor(rnd(1,Math.max(2,a.path.length-7))),p=a.path[id];if(!p)continue;const d=dist2(p.x,p.z,px,pz);if(d>190||d<62||d<140&&G.inView(p.x,p.z)||Cars.some(c=>dist2(c.x,c.z,p.x,p.z)<14))continue;return{a,id,p}}return null};
// Fußgänger laufen um ihren Häuserblock und wechseln manchmal die Straßenseite
REG.pedSpawn=function(px,pz){const t=this.townAt(px,pz,90);if(!t)return null;for(let q=0;q<12;q++){const b=pick(t.blocks),s=Math.floor(rnd(4)),u=Math.random(),m=2.4,x0=b[0]+m,z0=b[1]+m,x1=b[2]-m,z1=b[3]-m;const x=s===0?lerp(x0,x1,u):s===1?x1:s===2?lerp(x1,x0,u):x0,z=s===0?z0:s===1?lerp(z0,z1,u):s===2?z1:lerp(z1,z0,u);const d=dist2(x,z,px,pz);if(d<14||d>115||d<62&&G.started&&G.inView(x,z))continue;if(near(x,z,.6).some(o=>o.t===0?x>o.x0-.4&&x<o.x1+.4&&z>o.z0-.4&&z<o.z1+.4:dist2(x,z,o.x,o.z)<o.r+.4))continue;return{x,z,b,t}}return null};
REG.pedStep=function(p,dt){let n=p.rn;const m=2.4,cor=(b,k)=>[k===0||k===3?b[0]+m:b[2]-m,k<2?b[1]+m:b[3]-m];if(!n){const t=this.townAt(p.x,p.z,60);if(!t){p.want=0;p.st='idle';p.t=5;return}let bb=null,bd=1e9,bk=0;for(const b of t.blocks)for(let k=0;k<4;k++){const c=cor(b,k),d=dist2(...c,p.x,p.z);if(d<bd){bd=d;bb=b;bk=k}}n=p.rn={t,b:bb,k:bk,d:Math.random()<.5?1:3}}
  const c=cor(n.b,n.k);const d=p.goTo(c[0],c[1],p.sp*(n.x?1.35:1),dt);if(d<1){n.x=0;if(Math.random()<.35){let o=[];for(const b of n.t.blocks)if(b!==n.b)for(let k=0;k<4;k++){const q=cor(b,k),D=dist2(...q,p.x,p.z);if(D<21&&(Math.abs(q[0]-p.x)<2||Math.abs(q[1]-p.z)<2))o.push([b,k])}if(o.length){const q=pick(o);n.b=q[0];n.k=q[1];n.x=1;return}}n.k=(n.k+n.d)%4;if(Math.random()<.12){p.st='idle';p.t=rnd(2,6)}}else if(p.stuck>1.4){p.stuck=0;n.d=4-n.d;n.k=(n.k+n.d)%4}};

REG.plan();REG.terrain();
