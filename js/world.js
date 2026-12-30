'use strict';
// ---------- Stadtplan ----------
const XR=[-400,-300,-200,-100,0,100,200,300], ZR=[-400,-300,-200,-100,0,100,200,300,400];
const AVX=4,AVZ=4;                                   // breite Alleen
const hwX=i=>i===AVX?13:7, hwZ=j=>j===AVZ?13:7;
const MED=2.4, CURB=.15, SW=4.5;
const nearIdx=(a,v)=>{let b=0;for(let i=1;i<a.length;i++)if(Math.abs(a[i]-v)<Math.abs(a[b]-v))b=i;return b};
function onRoadX(x){const i=nearIdx(XR,x);return Math.abs(x-XR[i])<hwX(i)?i:-1}
function onRoadZ(z){const j=nearIdx(ZR,z);return Math.abs(z-ZR[j])<hwZ(j)?j:-1}
let groundY=function(x,z){
  if(x>318)return x>420?-2:.15-(x-318)*.018-Math.max(0,x-352)*.02;
  const i=onRoadX(x),j=onRoadZ(z);
  if(i<0&&j<0)return CURB;
  if(i===AVX&&j<0&&Math.abs(x)<MED)return CURB;
  if(j===AVZ&&i<0&&Math.abs(z)<MED)return CURB;
  return 0};
const WATER_Y=-.62;
const BX=i=>[XR[i]+hwX(i),XR[i+1]-hwX(i+1)], BZ=j=>[ZR[j]+hwZ(j),ZR[j+1]-hwZ(j+1)];
const TYPE=(i,j)=>{
  if(i===6)return'beach';
  if(i===0&&j>=5||i===1&&j>=6)return'dock';
  if(i===4&&j===5||i===2&&j===6||i===5&&j===2)return'park';
  if(j===0||i<=1&&j<=1||i===5&&j===7)return'villa';
  if(i>=1&&i<=3&&j>=2&&j<=5)return'tower';
  return'deco'};
let district=function(x,z){
  if(x>318)return'Perlmuttstrand';if(x>193)return'Ocean Row';
  if(Math.abs(x)<14)return'Avenida Solana';if(Math.abs(z)<14&&x<90)return'Unter dem Skyway';
  const i=clamp(Math.floor((x+400)/100),0,6),j=clamp(Math.floor((z+400)/100),0,7),t=TYPE(i,j);
  return{dock:'Kaiviertel',park:'Flamingo-Park',villa:'Villa Coral',tower:'Mirage Center',deco:z>0?'Calle Mango':'Palmetto Heights',beach:'Ocean Row'}[t]};

// Besondere Orte: Block, Straßenseite
const PLACES={
  garage:{i:4,j:4,s:'S',kind:'bay',label:'Garage',sign:'GARAGE',col:0xb98a70,acc:0x2f4a48,blip:'G',bc:'#ff7ac0'},
  lack:{i:5,j:3,s:'S',kind:'bay',label:'Lackiererei',sign:'LACK & GLANZ',col:0xb9bfb8,acc:0x7a3a30,blip:'L',bc:'#54e6d8'},
  schrott:{i:0,j:6,s:'E',kind:'bay',label:'Schrottplatz',sign:'SCHROTT-KAI',col:0xa8957a,acc:0x5a4632,blip:'S',bc:'#ffb04a'},
  waffen:{i:3,j:5,s:'E',kind:'shop',label:'Eisenwaren Otero',sign:'EISENWAREN',col:0xcdbfa8,acc:0x4a3a5a,blip:'W',bc:'#ff5a5a'},
  autohaus:{i:4,j:3,s:'W',kind:'shop',label:'Autohaus Flamingo',sign:'AUTOHAUS',col:0xe6e0d6,acc:0x5a2a3a,blip:'A',bc:'#ffd23a'},
  klinik:{i:3,j:6,s:'E',kind:'shop',label:'Klinik Solana',sign:'KLINIK',col:0xf4f4ee,acc:0xe8475a,blip:'+',bc:'#ffffff'},
  wache:{i:3,j:2,s:'E',kind:'shop',label:'Polizeiwache',sign:'POLIZEI',col:0xb8bec6,acc:0x2a3a5a,blip:'P',bc:'#5aa0ff'},
  kiosk1:{i:5,j:5,s:'W',kind:'shop',label:'Spätkauf Mango',sign:'SPÄTKAUF',col:0xdccfae,acc:0x7a3444,blip:'$',bc:'#7dffb0'},
  kiosk2:{i:4,j:2,s:'W',kind:'shop',label:'Spätkauf Palma',sign:'SPÄTKAUF',col:0xc4ccbc,acc:0x9a5a30,blip:'$',bc:'#7dffb0'},
  kiosk3:{i:6,j:1,s:'W',kind:'shop',label:'Spätkauf Ola',sign:'SPÄTKAUF',col:0xc2ccd4,acc:0x8a4458,blip:'$',bc:'#7dffb0'},
};
const World={night:0,neonK:0,lamps:[],glowSpots:[],props:[],dyn:[],signals:[],parks:[],palms:[]};

function buildWorld(scene){
  const M=World.mat={};World.doors=[];
  // --- Texturen ---
  const asphalt=tex(1024,1024,(g,w,h)=>{g.fillStyle='#626161';g.fillRect(0,0,w,h);blotch(g,w,h,70,.12,'0,0,0',130);blotch(g,w,h,46,.09,'255,246,228',110);for(let k=0;k<(IS_TOUCH?90000:260000);k++){const v=R()<.55?0:255;g.fillStyle=`rgba(${v},${v},${v},${R()*.20})`;g.fillRect(R()*w,R()*h,1,1)}blotch(g,w,h,16,.16,'14,12,10',22);
    g.strokeStyle='rgba(20,20,24,.35)';for(let i=0;i<16;i++){let x=R()*w,y=R()*h;g.lineWidth=.8+R()*1.6;g.beginPath();g.moveTo(x,y);for(let k=0;k<10;k++){x+=(R()-.5)*70;y+=(R()-.3)*50;g.lineTo(x,y)}g.stroke()}
    for(let i=0;i<5;i++){g.fillStyle='rgba(30,30,34,.25)';g.fillRect(R()*w,R()*h,60+R()*140,40+R()*90)}},{an:8});
  const walk=tex(512,512,(g,w,h)=>{g.fillStyle='#b4b0a8';g.fillRect(0,0,w,h);blotch(g,w,h,40,.12,'60,54,46',90);for(let k=0;k<26;k++){g.fillStyle='rgba(40,36,32,.35)';g.beginPath();g.arc(R()*w,R()*h,1+R()*2.4,0,TAU);g.fill()}blotch(g,w,h,20,.10,'255,255,250',70);speckle(g,w,h,14000,.10);
    g.strokeStyle='rgba(60,50,45,.75)';g.lineWidth=3;g.strokeRect(0,0,w,h);g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke()},{an:8});
  const stucco=tex(256,256,(g,w,h)=>{g.fillStyle='#f3f1ec';g.fillRect(0,0,w,h);blotch(g,w,h,22,.07,'80,70,60',50);speckle(g,w,h,5000,.08)});
  const grass=tex(512,512,(g,w,h)=>{g.fillStyle='#66743a';g.fillRect(0,0,w,h);blotch(g,w,h,40,.2,'36,48,16',60);blotch(g,w,h,34,.18,'170,156,96',50);for(let i=0;i<9000;i++){g.strokeStyle=`rgba(${70+R()*90|0},${88+R()*70|0},${34+R()*36|0},.5)`;const x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(R()-.5)*5,y-3-R()*6);g.stroke()}});
  const sand=tex(512,512,(g,w,h)=>{g.fillStyle='#d9c6a0';g.fillRect(0,0,w,h);blotch(g,w,h,50,.10,'170,120,60',60);speckle(g,w,h,16000,.12);g.strokeStyle='rgba(160,120,70,.13)';g.lineWidth=5;for(let y=0;y<h;y+=32){g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,y+Math.sin(x/w*TAU*3+y)*5);g.stroke()}});
  // Fassaden: 4x4 Felder; Farbe, Leuchten bei Nacht, Rauheit
  function facade(kind){const S=IS_TOUCH?1024:2048,k0=S/1024,cs=256;
    const wins=(x,y,f)=>{if(kind==='deco')f(x+64,y+52,128,158);else if(kind==='ribbon'){f(x+22,y+58,92,146);f(x+142,y+58,92,146)}else f(x+10,y+34,236,176)};
    const map=tex(S,S,(g,w0,h0)=>{g.scale(k0,k0);const w=1024,h=1024;
      if(kind==='ribbon'){g.fillStyle='#b9aca2';g.fillRect(0,0,w,h);for(let y=0,r=0;y<h;y+=8,r++)for(let x=-12;x<w;x+=24){const v=R();g.fillStyle=`rgb(${205+v*50|0},${188+v*50|0},${176+v*50|0})`;g.fillRect(x+(r%2)*12,y,22.6,6.8)}}
      else if(kind==='deco'){g.fillStyle='#e6e2da';g.fillRect(0,0,w,h);for(let y=0,r=0;y<h;y+=32,r++)for(let x=-64;x<w;x+=64){const v=R();g.fillStyle=`rgb(${226+v*26|0},${222+v*26|0},${212+v*26|0})`;g.fillRect(x+(r%2)*32+.8,y+.8,62.4,30.4)}g.fillStyle='rgba(70,62,52,.20)';for(let y=0,r=0;y<h;y+=32,r++){g.fillRect(0,y,w,1.4);for(let x=0;x<w;x+=64)g.fillRect(x+(r%2)*32,y,1.4,32)}}
      else{g.fillStyle='#e4e4e2';g.fillRect(0,0,w,h);for(let c=0;c<4;c++){g.fillStyle='rgba(60,60,64,.28)';g.fillRect(c*cs-1,0,3,h);g.fillRect(0,c*cs+240,w,3)}}
      blotch(g,w,h,60,.07,'70,62,50',120);blotch(g,w,h,24,.06,'255,252,244',90);speckle(g,w,h,26000,.10);
      for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=c*cs,y=r*cs;wins(x,y,(a,b,ww,hh)=>{
          // Schmutzfahnen unter der Fensterbank
          for(let q=0;q<7;q++){const X=a+R()*ww,L=20+R()*46,Q=g.createLinearGradient(0,b+hh+10,0,b+hh+10+L);Q.addColorStop(0,'rgba(50,44,36,.22)');Q.addColorStop(1,'rgba(50,44,36,0)');g.fillStyle=Q;g.fillRect(X,b+hh+10,2+R()*6,L)}
          if(kind==='deco'){g.fillStyle='rgba(60,52,44,.30)';g.fillRect(a-15,b-17,ww+32,hh+34);g.fillStyle='#f3efe7';g.fillRect(a-14,b-14,ww+28,hh+24);g.fillStyle='rgba(80,72,60,.28)';g.fillRect(a-8,b-8,ww+16,2);g.fillRect(a-8,b-8,2,hh+10);g.fillRect(a+ww+6,b-8,2,hh+10);g.fillStyle='#faf7f0';g.fillRect(a-20,b-26,ww+40,11);g.fillStyle='rgba(50,44,36,.45)';g.fillRect(a-20,b-15,ww+40,3);g.fillStyle='#fbf8f1';g.fillRect(a-19,b+hh,ww+38,9);g.fillStyle='rgba(50,44,36,.45)';g.fillRect(a-19,b+hh+9,ww+38,4);g.fillStyle='#f6f2ea';g.beginPath();g.moveTo(a+ww/2-10,b-30);g.lineTo(a+ww/2+10,b-30);g.lineTo(a+ww/2+6,b-2);g.lineTo(a+ww/2-6,b-2);g.fill()}
          else if(kind==='ribbon'){g.fillStyle='#e9e4d8';g.fillRect(a-7,b-16,ww+14,15);g.fillStyle='rgba(40,34,30,.4)';g.fillRect(a-7,b-1,ww+14,2);g.fillStyle='#ece7dc';g.fillRect(a-6,b+hh,ww+12,8);g.fillStyle='rgba(40,34,30,.45)';g.fillRect(a-6,b+hh+8,ww+12,4)}
          g.clearRect(a,b,ww,hh); // Rahmen halbdurchsichtig = liegt in der Laibung
          g.fillStyle=kind==='tower'?'rgba(58,62,66,.5)':'rgba(232,228,218,.5)';const F=kind==='tower'?3:5;g.fillRect(a,b,ww,F);g.fillRect(a,b+hh-F,ww,F);g.fillRect(a,b,F,hh);g.fillRect(a+ww-F,b,F,hh);const nx=kind==='tower'?3:2;for(let q=1;q<nx;q++)g.fillRect(a+ww*q/nx-F/2,b,F,hh);if(kind!=='tower')g.fillRect(a,b+hh*.46,ww,F);else g.fillRect(a,b+hh*.72,ww,F)})}},{an:8});
    const m=new THREE.MeshStandardMaterial({map,roughness:.93,metalness:0,vertexColors:true});Gfx.facades(m,kind);return m}
  M.deco=facade('deco');M.tower=facade('tower');M.ribbon=facade('ribbon');
  // Ladenfronten: 8 Läden à 8 m
  {const N=8,W0=2048,H0=256,cw=W0/N;const goods=[];for(let k=0;k<N;k++)goods.push(pick(['#ffd9a0','#bff0ff','#ffb8dc','#d8ffc8','#ffe9b8'],R));
   const front=(g,em)=>{const r=rng(77);for(let k=0;k<N;k++){const x=k*cw;
      if(!em){g.fillStyle='#efece4';g.fillRect(x,0,cw,H0);g.fillStyle='rgba(60,50,60,.25)';g.fillRect(x,H0-34,cw,34)}
      const dx=x+(k%2?16:cw-70);
      const pane=(a,ww)=>{g.fillStyle='#e9e4da';g.fillRect(a-9,34,ww+18,194);g.fillStyle='#2c2732';g.fillRect(a-5,38,ww+10,186);g.clearRect(a,43,ww,176);g.fillStyle='#2c2732';g.fillRect(a+ww/2-2,43,4,176);g.fillRect(a,84,ww,4);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(a-9,226,ww+18,4)};
      if(k%2)pane(x+82,cw-100);else pane(x+18,cw-100);
      if(!em){g.fillStyle='#2a2028';g.fillRect(dx-4,60,62,196);g.fillStyle=['#8a5a3a','#2f6f7a','#a83a5a','#3a4a7a'][k%4];g.fillRect(dx,64,54,192);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(dx+6,192,42,3);g.fillRect(dx+6,236,42,3);g.clearRect(dx+8,74,38,110);g.fillStyle='#e8d8a0';g.fillRect(dx+44,176,4,18)}
      else{g.fillStyle='rgba(255,220,170,.8)';g.fillRect(dx+8,74,38,110)}}};
   const map=tex(W0,H0,g=>{front(g,0)});
   M.shop=new THREE.MeshStandardMaterial({map,roughness:.9,vertexColors:true});Gfx.shops(M.shop)}
  // Schilder
  const SIGNS=['GARAGE','LACK & GLANZ','SCHROTT-KAI','EISENWAREN','KLINIK','POLIZEI','SPÄTKAUF','HOTEL CORALINA','CAFÉ PELIKAN','DISCO VOLTA','HOTEL MARLIN','VIDEO 2001','TROPICANA BAR','PALMA MODE','FISCH & LIMÓN','ARKADE X','HOTEL SIROCCO','PIZZA NAPO','RADIO WELLE','TANZPALAST','AUTOHAUS','ZECHE ERHARDO','ERHARDOTOWN','BOLZPLATZ','ERHARDO BRÄU','KIOSK KALLE','CASINO GOLDSTAUB','MOTEL KAKTUS','SALOON OTTO','BÄRENWIRT','TANKSTELLE','EISENGEIER MC','DA NONNA','KOBRA KELLER','KOHLENRING'];
  const SR=35,signCol=['#ff5ab4','#46f0e6','#ffb040','#ff6a5a','#ff5a6a','#6ab4ff','#b8ff6a','#ff5ab4','#ffd24a','#c07aff','#46f0e6','#6ab4ff','#ff8a3a','#ff8ad0','#5affc0','#ff5a9a','#ffd24a','#ff6a5a','#7ae0ff','#c07aff','#ffd24a','#ffd24a','#ffb040','#b8ff6a','#ffb040','#46f0e6','#ffd24a','#5affc0','#ff8a3a','#ffb040','#ff6a5a','#ff8a2a','#ff5a5a','#3ad06e','#5aa0e0'];
  {const w=1024,h=SR*96;const mk=(em)=>tex(w,h,g=>{g.fillStyle=em?'#000':'#1b1626';g.fillRect(0,0,w,h);SIGNS.forEach((s,k)=>{const y=k*96;if(!em){g.fillStyle=['#1d1730','#132430','#2a1424'][k%3];g.fillRect(0,y,w,96)}
      g.strokeStyle=signCol[k];g.lineWidth=5;g.strokeRect(9,y+9,w-18,78);g.font='italic 800 62px "Barlow Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';
      if(em){g.shadowColor=signCol[k];g.shadowBlur=14}g.fillStyle=em?signCol[k]:'#fff6ee';g.fillText(s.split('').join('\u200a'),w/2,y+51);if(!em){g.fillStyle=signCol[k];g.globalAlpha=.35;g.fillText(s.split('').join('\u200a'),w/2,y+51);g.globalAlpha=1}g.shadowBlur=0})});
   M.sign=new THREE.MeshStandardMaterial({map:mk(0),emissiveMap:mk(1),emissive:0xffffff,emissiveIntensity:.25,roughness:.6,vertexColors:true})}
  M.plain=new THREE.MeshStandardMaterial({map:stucco,roughness:.9,vertexColors:true});
  M.neon=new THREE.MeshBasicMaterial({vertexColors:true,fog:true});
  M.walk=new THREE.MeshStandardMaterial({map:walk,roughness:.93,vertexColors:true});
  M.grass=new THREE.MeshStandardMaterial({map:grass,roughness:1,vertexColors:true});
  M.sand=new THREE.MeshStandardMaterial({map:sand,roughness:1,vertexColors:true});
  M.road=new THREE.MeshStandardMaterial({map:asphalt,roughness:.88,vertexColors:true});
  M.mark=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  const glowTex=tex(128,128,(g,w)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.42)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,w)});
  World.glowTex=glowTex;
  M.pool=new THREE.MeshBasicMaterial({map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,vertexColors:true,opacity:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});Gfx.still(M.pool);

  for(const[k,q]of[['road',2.2],['walk',2.6],['plain',1.6],['grass',2.4],['sand',2]]){M[k].normalMap=Gfx.normalFrom(M[k].map,q);M[k].normalScale.set(.8,.8)}
  M.road.normalScale.set(.45,.45);
  for(const k of['deco','tower','ribbon']){M[k].normalMap=Gfx.normalFrom(M[k].map,1.1);M[k].normalScale.set(.55,.55)}
  Gfx.echt(M.plain,1);Gfx.echt(M.sand,2);Gfx.echt(M.grass,2);
  Gfx.wetten(M.road,[.5,.5],'road');Gfx.wetten(M.mark,[.3,.3],'mark');Gfx.wetten(M.walk,[.16,.4],'walk');
  // --- Minikarte ---
  const MAPS=1024,MAPR=460;const mc=World.map=document.createElement('canvas');mc.width=mc.height=MAPS;const mg=mc.getContext('2d');const mp=v=>(v+MAPR)/(2*MAPR)*MAPS,ml=v=>v/(2*MAPR)*MAPS;World.mp=mp;World.ml=ml;
  const mrect=(x0,z0,x1,z1,c)=>{mg.fillStyle=c;mg.fillRect(mp(x0),mp(z0),ml(x1-x0),ml(z1-z0))};
  mrect(-460,-460,460,460,'#3b5f74');mrect(-413,-413,318,413,'#c4c6c7');mrect(312,-413,372,413,'#cdbb90');

  _rs=502101782; // gleicher Stadtplan auf jedem Gerät
  // --- Chunks ---
  const chunks={};const ck=(i,j)=>{const k=(i>>1)+','+(j>>1);return chunks[k]||(chunks[k]={deco:new MB,tower:new MB,ribbon:new MB,shop:new MB,sign:new MB,plain:new MB,neon:new MB,walk:new MB,grass:new MB,pool:new MB})};
  const STONE=[[0xd9cfbc,0x2f4a38],[0xc9bda6,0x6a2f2a],[0xe4ddcf,0x2a3a52],[0xb8a88e,0x3a3f3c],[0xd2c4b0,0x7a5a30],[0xeae6dc,0x2f4a38],[0xc4beb2,0x44505a]],BRICK=[[0x9c5a44,0x2f4a38],[0x86503f,0xd8d0c0],[0xa86c50,0x2a3a52],[0x7a5546,0x6a2f2a],[0xb08a6c,0x33383a]],COAST=[[0xe6cfc0,0x5a8a86],[0xd3dcd2,0xb0785a],[0xe9dfc4,0x7a6a58],[0xcfd8de,0x54707e],[0xead9c8,0x9a5a4a],[0xe8e6de,0x4a7a74],[0xdccbb4,0x6a7a86]],GLAS=[[0xb9bcbc,0x44484c],[0xcac4b8,0x3c4248],[0xa8aeb2,0x34393e],[0xd4cfc4,0x50483e]];
  const PAL=[...STONE,...COAST];
  const NEON=[0xff3fa4,0x2ff2ea,0xffa028,0xb05aff,0x4d8dff,0xff4a5e];
  const inst={palmA:[],palmB:[],lamp:[],bin:[],hyd:[],bench:[],bush:[],news:[],mast:[],sig:[],parasol:[],lounger:[],box:[],stop:[]};
  World.inst=inst;
  const noProp=[];                                        // Zufahrten freihalten
  const wall=(mb,xa,za,xb,zb,y0,y1,col,uv,col0)=>mb.quad([xa,y0,za],[xb,y0,zb],[xb,y1,zb],[xa,y1,za],col0||col,uv,col0?(typeof col==='number'?C(col):col):undefined);
  const faces=(x0,z0,x1,z1)=>[['S',x0,z1,x1,z1],['N',x1,z0,x0,z0],['E',x1,z1,x1,z0],['W',x0,z0,x0,z1]];
  const nrm={S:[0,1],N:[0,-1],E:[1,0],W:[-1,0]};
  function facadeBox(ch,mat,x0,z0,x1,z1,y0,floors,fh,col){for(const f of faces(x0,z0,x1,z1)){const L=Math.hypot(f[3]-f[1],f[4]-f[2]),n=Math.max(1,Math.round(L/4)),o=Math.floor(R()*4),v=Math.floor(R()*4);
      wall(ch[mat],f[1],f[2],f[3],f[4],y0,y0+floors*fh,col,[o/4,v/4,(o+n)/4,(v+floors)/4])}return y0+floors*fh}
  function roofClutter(ch,x0,z0,x1,z1,y,n=3){for(let k=0;k<n;k++){const a=lerp(x0+1.5,x1-3.5,R()),b=lerp(z0+1.5,z1-3.5,R()),h=.8+R()*1.2;if(x1-x0>6&&z1-z0>6)ch.plain.box(a,y,b,a+1.4+R()*1.6,y+h,b+1.2+R()*1.4,pick([0xb8bcc0,0x9aa2a8,0xd0cdc4],R),.25,'b')}}
  const neonLine=(ch,x0,y0,z0,x1,y1,z1,c)=>ch.neon.box(Math.min(x0,x1)-.06,Math.min(y0,y1)-.06,Math.min(z0,z1)-.06,Math.max(x0,x1)+.06,Math.max(y0,y1)+.06,Math.max(z0,z1)+.06,c);
  function signOn(ch,k,cx,y,cz,s,w){const n=nrm[s],tx=n[1],tz=-n[0],h=w*96/1024*1.35,o=.28; // tx,tz: rechts, von vorn gesehen
    const a=[cx-tx*w/2+n[0]*o,y,cz-tz*w/2+n[1]*o],b=[cx+tx*w/2+n[0]*o,y,cz+tz*w/2+n[1]*o];
    const v1=1-k/SR,v0=1-(k+1)/SR;ch.plain.box(cx-Math.abs(tx)*w/2-(n[0]?.26:.05),y-.06,cz-Math.abs(tz)*w/2-(n[1]?.26:.05),cx+Math.abs(tx)*w/2+(n[0]?.26:.05),y+h+.06,cz+Math.abs(tz)*w/2+(n[1]?.26:.05),0x2a2230);
    ch.sign.quad(a,b,[b[0],y+h,b[2]],[a[0],y+h,a[2]],0xffffff,[0,v0,1,v1]);
    const c=C(signCol[k]);ch.pool.quad([cx-7,.19,cz+7],[cx+7,.19,cz+7],[cx+7,.19,cz-7],[cx-7,.19,cz-7],{r:c.r*.5,g:c.g*.5,b:c.b*.5});World.glowSpots.push({x:cx+n[0]*.5,y:y+h/2,z:cz+n[1]*.5,c:signCol[k],s:w*.9})}
  function shopRow(ch,f,col,acc,h=4.2,o={}){const L=Math.hypot(f[3]-f[1],f[4]-f[2]),n=Math.max(1,Math.round(L/8)),off=Math.floor(R()*8),nn=nrm[f[0]];
    wall(ch.shop,f[1],f[2],f[3],f[4],0,h,col,[off/8,0,(off+n)/8,1],((q)=>({r:q.r*.72,g:q.g*.72,b:q.b*.72}))(typeof col==='number'?C(col):col));
    const dx=(f[3]-f[1])/L,dz=(f[4]-f[2])/L;
    if(!o.noAwn)for(let q=0;q<n;q++){const u=(q+((off+q)%8%2?.168:.832))*L/n,px=f[1]+dx*u,pz=f[2]+dz*u,d=Innen.tuer({x:px+nn[0]*.55,z:pz+nn[1]*.55,yaw:Math.atan2(nn[0],nn[1]),src:'stadt',nm:o.sign!==undefined?SIGNS[o.sign]:null});World.doors.push(d);const bx=(m,a,y0,b,y1,e,c)=>{const X=[px+dx*a,px+dx*b,px+dx*a+nn[0]*e,px+dx*b+nn[0]*e],Z=[pz+dz*a,pz+dz*b,pz+dz*a+nn[1]*e,pz+dz*b+nn[1]*e];ch[m].box(Math.min(...X),y0,Math.min(...Z),Math.max(...X),y1,Math.max(...Z),c)};
      bx('plain',-.75,.0,.75,.17,.5,0x9a948a);if(d.k==='bar'){const c=NEON[Math.floor(d.s*6)];for(const s of[-1,1])bx('neon',s*.82-.03,.2,s*.82+.03,2.75,.12,c);bx('neon',-.85,2.7,.85,2.76,.12,c)}else if(d.k==='rest'){for(const s of[-1,1]){bx('plain',s*.95-.06,2.0,s*.95+.06,2.3,.22,0x2a2018);bx('neon',s*.95-.045,2.04,s*.95+.045,2.24,.24,0xffb050)}}else if(d.k==='wohnung'){bx('plain',-.7,2.62,.7,2.7,.55,0x3a342e);bx('neon',-.08,2.52,.08,2.6,.3,0xffc878);bx('plain',.62,1.5,.82,1.66,.05,0x2a4a7a)}else if(d.k==='buero')bx('plain',.58,1.35,.98,1.62,.05,0xc8a050)}
    for(let k=0;k<n;k++)if(R()<.5&&!o.noAwn){const m=(k+.5)*L/n,w=Math.min(6,L/n*.72),ax=f[1]+dx*(m-w/2),az=f[2]+dz*(m-w/2),bx=f[1]+dx*(m+w/2),bz=f[2]+dz*(m+w/2),d=1.5,c1=C(acc),c2=C(0xe8e2d4),S=8,strp=R()<.18;
      for(let q=0;q<S;q++){const p=q/S,p2=(q+1)/S,l=(a,b,t)=>a+(b-a)*t,cc=q%2||!strp?c1:c2;ch.plain.quad([l(ax,bx,p)+nn[0]*d,2.75,l(az,bz,p)+nn[1]*d],[l(ax,bx,p2)+nn[0]*d,2.75,l(az,bz,p2)+nn[1]*d],[l(ax,bx,p2),3.6,l(az,bz,p2)],[l(ax,bx,p),3.6,l(az,bz,p)],cc);
        ch.plain.quad([l(ax,bx,p)+nn[0]*d,2.45,l(az,bz,p)+nn[1]*d],[l(ax,bx,p2)+nn[0]*d,2.45,l(az,bz,p2)+nn[1]*d],[l(ax,bx,p2)+nn[0]*d,2.75,l(az,bz,p2)+nn[1]*d],[l(ax,bx,p)+nn[0]*d,2.75,l(az,bz,p)+nn[1]*d],cc)}
      // Unterseite
      ch.plain.quad([ax,3.58,az],[bx,3.58,bz],[bx+nn[0]*d,2.73,bz+nn[1]*d],[ax+nn[0]*d,2.73,az+nn[1]*d],shade(acc,.6))}}
  function band(ch,x0,z0,x1,z1,y,h,o,col){ch.plain.box(x0-o,y,z0-o,x1+o,y+h,z1+o,col)}
  // Gesims aus mehreren Stufen
  const cornice=(ch,x0,z0,x1,z1,y,c,k=1)=>{band(ch,x0,z0,x1,z1,y,.16*k,.12*k,shade(c,.93));band(ch,x0,z0,x1,z1,y+.16*k,.2*k,.3*k,c);band(ch,x0,z0,x1,z1,y+.36*k,.13*k,.46*k,shade(c,1.04))};
  function deco(ch,x0,z0,x1,z1,street,fl,pal,o={}){
    const coast=o.coast,brick=!pal&&!coast&&R()<.34,[col,acc]=pal||pick(coast?COAST:brick?BRICK:STONE,R),w=x1-x0,d=z1-z0,trim=brick?0xd8cfbe:shade(col,1.12);mrect(x0,z0,x1,z1,'#3d4144');
    const base=brick?0xcfc5b4:shade(col,.96);for(const f of faces(x0,z0,x1,z1)){if(street.includes(f[0]))shopRow(ch,f,o.sign!==undefined?col:base,acc,4.2,o);else wall(ch.plain,f[1],f[2],f[3],f[4],0,4.2,base,[0,0,6,1],typeof base==='number'?shade(base,.7):{r:base.r*.7,g:base.g*.7,b:base.b*.7})}
    cornice(ch,x0,z0,x1,z1,4.02,trim);
    let y=facadeBox(ch,brick?'ribbon':'deco',x0,z0,x1,z1,4.5,fl,3.4,col);
    if(!brick&&R()<.5&&fl>1)band(ch,x0,z0,x1,z1,4.5+3.4-.1,.18,.14,trim);
    // Ecklisenen und Pilaster geben den Fassaden Tiefe
    if(R()<.75)for(const f of faces(x0,z0,x1,z1)){if(!street.includes(f[0]))continue;const L=Math.hypot(f[3]-f[1],f[4]-f[2]),n=Math.max(1,Math.round(L/8)),dx=(f[3]-f[1])/L,dz=(f[4]-f[2])/L,nn=nrm[f[0]];for(let k=0;k<=n;k++){const m=clamp(k*L/n,.38,L-.38),px=f[1]+dx*m,pz=f[2]+dz*m,hw=.38,e=.16;const X=[px-dx*hw,px+dx*hw,px+nn[0]*e,px-nn[0]*.02],Z=[pz-dz*hw,pz+dz*hw,pz+nn[1]*e,pz-nn[1]*.02];ch.plain.box(Math.min(...X),4.5,Math.min(...Z),Math.max(...X),y,Math.max(...Z),brick?shade(col,.95):shade(col,1.05),.25,'tb')}}
    // Feuertreppen an Backsteinhäusern, Klimageräte und Wäscheleinen
    for(const f of faces(x0,z0,x1,z1)){const q=hs(f[1],f[2],9),L=Math.hypot(f[3]-f[1],f[4]-f[2]),dx=(f[3]-f[1])/L,dz=(f[4]-f[2])/L,nn=nrm[f[0]];if(!street.includes(f[0]))continue;const bx=(a,y0,e0,b,y1,e1,c)=>{const X=[f[1]+dx*a+nn[0]*e0,f[1]+dx*b+nn[0]*e1],Z=[f[2]+dz*a+nn[1]*e0,f[2]+dz*b+nn[1]*e1];ch.plain.box(Math.min(...X),y0,Math.min(...Z),Math.max(...X),y1,Math.max(...Z),c)};
      if(brick&&L>11&&fl>1&&q<.75){const m=L*(.35+.3*q),w=2.1,ir=0x26221f;for(let k=1;k<=fl;k++){const Y=4.5+(k-1)*3.4+.55;bx(m-w,Y,.0,m+w,Y+.06,1.15,ir);for(const h of[.5,.95])bx(m-w,Y+h,1.1,m+w,Y+h+.04,1.15,ir);for(const s of[-w,w-.05]){bx(m+s,Y,1.1,m+s+.05,Y+.95,1.15,ir);bx(m+s,Y+.93,.0,m+s+.05,Y+.98,1.15,ir)}for(let u=1;u<4;u++)bx(m-w+u*w/2,Y,1.11,m-w+u*w/2+.03,Y+.95,1.14,ir);if(k<fl){const a=k%2?m-w*.7:m+w*.7,b=k%2?m+w*.75:m-w*.75,P=(t,e,y)=>[f[1]+dx*t+nn[0]*e,y,f[2]+dz*t+nn[1]*e];for(const e of[.35,.95]){ch.plain.quad(P(a,e,Y),P(b,e,Y+3.3),P(b,e,Y+3.5),P(a,e,Y+.2),ir);ch.plain.quad(P(b,e,Y+3.3),P(a,e,Y),P(a,e,Y+.2),P(b,e,Y+3.5),ir)}for(let u=1;u<9;u+=2){const t=lerp(a,b,u/9);bx(Math.min(t,t+.3),Y+u*.37,.35,Math.max(t,t+.3),Y+.04+u*.37,.95,ir)}}}bx(m-w+.2,2.6,.6,m-w+.24,5.05,.64,ir);bx(m-w+.6,2.6,.6,m-w+.64,5.05,.64,ir);for(let u=0;u<4;u++)bx(m-w+.2,2.8+u*.6,.6,m-w+.64,2.84+u*.6,.64,ir)}
      else for(let k=0;k<L/8;k++)if(hs(f[1]+k,f[2],k+3)<.4){const a=2+k*8+(hs(k,f[1])>.5?0:4),Y=4.5+Math.floor(hs(k,f[2])*fl)*3.4+.35;if(a<L-1.4){bx(a-.42,Y,.0,a+.42,Y+.5,.5,0xb8b4aa);bx(a-.34,Y+.06,.5,a+.34,Y+.44,.51,0x5a5852)}}}
    cornice(ch,x0,z0,x1,z1,y-.05,trim,1.7);band(ch,x0,z0,x1,z1,y+.78,.75,-.05,shade(col,.95));band(ch,x0,z0,x1,z1,y+1.5,.12,.08,trim);ch.plain.quad([x0,y+1.0,z1],[x1,y+1.0,z1],[x1,y+1.0,z0],[x0,y+1.0,z0],0x8f8a82);
    if(coast&&R()<.5){const nc=pick(NEON,R),yy=y+1.68;for(const[a,b,c,e]of[[x0,z0,x1,z0],[x0,z1,x1,z1],[x0,z0,x0,z1],[x1,z0,x1,z1]])neonLine(ch,a,yy,b,c,yy,e,nc)}
    for(const s of street){const n=nrm[s],cx=n[0]?(n[0]>0?x1:x0):(x0+x1)/2,cz=n[1]?(n[1]>0?z1:z0):(z0+z1)/2,L=n[0]?d:w;
      const fin=!!coast&&R()<.35&&L>11&&!o.noFin;if(fin){const hw=1.1,top3=y+3;const a=n[0]?[cx-(n[0]>0?.2:.6),cz-hw,cx+(n[0]>0?.6:.2),cz+hw]:[cx-hw,cz-(n[1]>0?.2:.6),cx+hw,cz+(n[1]>0?.6:.2)];
        ch.plain.box(a[0],4.55,a[1],a[2],top3,a[3],trim,.25,'b');const c2=pick(NEON,R),e=.66;for(const q of[-.7,.7]){const px=n[0]?cx+n[0]*e:cx+q,pz=n[0]?cz+q:cz+n[1]*e;neonLine(ch,px,5.4,pz,px,top3-.4,pz,c2)}
        World.glowSpots.push({x:cx+n[0]*1.2,y:(5+top3)/2,z:cz+n[1]*1.2,c:'#'+c2.toString(16).padStart(6,'0'),s:7})}
      if(o.sign!==undefined&&s===street[0])signOn(ch,o.sign,cx,4.75,cz,s,Math.min(8,L*.62));
      else if(R()<.42){const q=fin?(R()<.5?-1:1)*L*.29:(R()-.5)*L*.3;signOn(ch,7+Math.floor(R()*13),cx+(n[0]?0:q),4.72,cz+(n[0]?q:0),s,Math.min(5,L*.36))}}
    roofClutter(ch,x0,z0,x1,z1,y+1.0,4);const b=addBox(x0,z0,x1,z1,y+1.6);return b}
  function tower(ch,x0,z0,x1,z1,street){const[col,acc]=pick(GLAS,R),mat=pick(['tower','deco','tower'],R),c2=mat==='deco'?0xd6cdbc:col;
    let y=4.6;mrect(x0,z0,x1,z1,'#34383b');for(const f of faces(x0,z0,x1,z1)){if(street.includes(f[0]))shopRow(ch,f,0xcfc8ba,acc,4.6);else wall(ch.plain,f[1],f[2],f[3],f[4],0,4.6,col,[0,0,6,1],shade(col,.7))}
    band(ch,x0,z0,x1,z1,4.4,.6,.3,acc);
    let a=[x0,z0,x1,z1];const st=1+Math.floor(R()*3),nc=pick(NEON,R);y=5;
    for(let k=0;k<st;k++){const fl=7+Math.floor(R()*11);y=facadeBox(ch,mat,...a,y,fl,3.4,c2);band(ch,...a,y,.8,.15,shade(c2,.9));
      if(R()<.16){neonLine(ch,a[0]-.2,y+.9,a[1]-.2,a[2]+.2,y+.9,a[1]-.2,nc);neonLine(ch,a[0]-.2,y+.9,a[3]+.2,a[2]+.2,y+.9,a[3]+.2,nc);neonLine(ch,a[0]-.2,y+.9,a[1]-.2,a[0]-.2,y+.9,a[3]+.2,nc);neonLine(ch,a[2]+.2,y+.9,a[1]-.2,a[2]+.2,y+.9,a[3]+.2,nc)}
      y+=.4;if(k<st-1)a=[a[0]+2.5,a[1]+2.5,a[2]-2.5,a[3]-2.5]}
    ch.plain.quad([a[0],y,a[3]],[a[2],y,a[3]],[a[2],y,a[1]],[a[0],y,a[1]],0xa8a29c);roofClutter(ch,...a,y,4);
    if(R()<.5){const cx=(a[0]+a[2])/2,cz=(a[1]+a[3])/2;ch.plain.cyl(cx,y,cz,.3,.06,11,0xd8d8d8,6);World.glowSpots.push({x:cx,y:y+11,z:cz,c:'#ff2a2a',s:4,blink:1})}
    addBox(x0,z0,x1,z1,y+1)}
  function bay(ch,p,x0,z0,x1,z1){ // Halle mit offener Einfahrt
    const s=p.s,n=nrm[s];const cx=(x0+x1)/2,cz=(z0+z1)/2,H=5.4,D=13,Wd=16,op=3.7;const fx=n[0]?(n[0]>0?x1:x0):cx,fz=n[1]?(n[1]>0?z1:z0):cz;
    p.x=fx;p.z=fz;p.yaw=Math.atan2(n[0],n[1]);const mt=T(fx,0,fz,0,p.yaw,0);
    ch.plain.m=mt;const b=(a,y0,c,d,y1,e,col)=>ch.plain.box(a,y0,c,d,y1,e,col);
    b(-Wd/2,.1,-D,-op,H,0,p.col);b(op,.1,-D,Wd/2,H,0,p.col);b(-op,.1,-D,op,H,-D+.5,shade(p.col,.8));b(-op,4,-D,op,H,0,p.col);b(-Wd/2-.2,H,-D-.2,Wd/2+.2,H+.6,.25,p.acc);
    b(-op-.35,.1,-.05,-op,4,.12,p.acc);b(op,.1,-.05,op+.35,4,.12,p.acc);b(-op,4,-.05,op,4.3,.12,p.acc);
    ch.plain.quad([-op,.18,0],[op,.18,0],[op,.18,-D+.5],[-op,.18,-D+.5],0x8a8580);ch.plain.quad([-op,3.98,-D+.5],[op,3.98,-D+.5],[op,3.98,0],[-op,3.98,0],0x9a948c);
    for(let k=0;k<6;k++)b(-op+.1,.2+k*.45,-D+.5,-op+1.3,.2+k*.45+.36,-D+1.6,[0xe0483a,0x2f8fd0,0xf0b030][k%3]);
    for(let k=0;k<7;k++){ch.plain.quad([-op-.0+k*1.057,.2,SW*0+2.2],[-op+k*1.057+.5,.2,2.2],[-op+k*1.057+.9,.2,.3],[-op+k*1.057+.4,.2,.3],0xffd84a)}
    ch.plain.m=null;ch.neon.m=mt;ch.neon.box(-op-.1,4.35,.12,op+.1,4.45,.24,p.acc===0x7a4a2a?0xffa028:0x2ff2ea);ch.neon.box(-2,3.9,-6,2,3.96,-5.6,0xfff0d0);ch.neon.m=null;
    signOn(ch,SIGNS.indexOf(p.sign),fx,4.65,fz,s,8);
    const tr=(a,c,d,e)=>{const c1=Math.cos(p.yaw),s1=Math.sin(p.yaw);const X=(u,v)=>fx+u*c1+v*s1,Z=(u,v)=>fz-u*s1+v*c1;addBox(X(a,c),Z(a,c),X(d,e),Z(d,e),H+.6)};
    tr(-Wd/2,-D,-op,0);tr(op,-D,Wd/2,0);tr(-op,-D,op,-D+.5);
    p.ix=fx-n[0]*1.2;p.iz=fz-n[1]*1.2;p.sx=fx-n[0]*6;p.sz=fz-n[1]*6;p.ox=fx+n[0]*13;p.oz=fz+n[1]*13;noProp.push([fx+n[0]*3,fz+n[1]*3,10]);
    mrect(cx-8,cz-7,cx+8,cz+7,p.bc);return[Wd,D]}

  const lamp=(x,z,yaw)=>{inst.lamp.push([x,z,yaw]);};
  const free=(x,z,r=0)=>noProp.every(q=>dist2(q[0],q[1],x,z)>q[2]+r);
  // --- Blöcke ---
  for(let i=0;i<7;i++)for(let j=0;j<8;j++){
    const ch=ck(i,j),[x0,x1]=BX(i),[z0,z1]=BZ(j),ty=TYPE(i,j);
    // Platte mit runden Ecken
    const r=4,pts=[];for(const[cx,cz,a0]of[[x1-r,z1-r,0],[x0+r,z1-r,1],[x0+r,z0+r,2],[x1-r,z0+r,3]])for(let k=0;k<=5;k++){const a=(a0+k/5)*PI/2;pts.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}
    const mx=(x0+x1)/2,mz=(z0+z1)/2,wc=C(0xffffff),mb=ch.walk;const c0=mb.v(mx,CURB,mz,0,1,0,mx/5,mz/5,wc);const b0=mb.p.length/3;
    pts.forEach(p=>mb.v(p[0],CURB,p[1],0,1,0,p[0]/5,p[1]/5,wc));pts.forEach((p,k)=>{const k2=(k+1)%pts.length;mb.i.push(c0,b0+k2,b0+k)});
    pts.forEach((p,k)=>{const q=pts[(k+1)%pts.length];mb.quad([q[0],-.02,q[1]],[p[0],-.02,p[1]],[p[0],CURB,p[1]],[q[0],CURB,q[1]],0xb8b2a8)});
    mg.fillStyle='#55595c';mg.fillRect(mp(x0),mp(z0),ml(x1-x0),ml(z1-z0));
    const L=[x0+SW,z0+SW,x1-SW,z1-SW];
    const flat=(m,a,b,c,d,y,col,s=.18)=>ch[m].quad([a,y,d],[c,y,d],[c,y,b],[a,y,b],col,[a*s,-d*s,c*s,-b*s]);
    if(ty==='park'){
      flat('grass',L[0],L[1],L[2],L[3],CURB+.03,0xffffff);mrect(...L,'#5c7a4a');
      const pw=2;flat('walk',L[0],mz-pw,L[2],mz+pw,CURB+.05,0xcfc4b4,.2);flat('walk',mx-pw,L[1],mx+pw,L[3],CURB+.052,0xcfc4b4,.2);
      // Brunnen mit Flamingo-Skulptur
      ch.plain.cyl(mx,.15,mz,5,5,.7,0xf6d8d0,24);ch.neon.add(new THREE.CircleGeometry(4.6,24),T(mx,.87,mz,-PI/2),0x4fb8d8);
      ch.plain.cyl(mx,.15,mz,1.1,.9,1.6,0xf0e4da,12);const fl=0xff7fa8;ch.plain.cyl(mx+.15,1.7,mz,.07,.07,1.5,fl,6);ch.plain.cyl(mx-.15,1.7,mz,.07,.07,1.5,fl,6);
      ch.plain.add(new THREE.SphereGeometry(.62,14,10),T(mx,3.5,mz,0,0,0,1.5,1,.8),fl);const cv=new THREE.CatmullRomCurve3([V3(.7,3.7,0),V3(1.25,4.2,0),V3(.85,4.9,0),V3(1.1,5.5,0),V3(1.5,5.35,0)]);ch.plain.add(new THREE.TubeGeometry(cv,18,.13,8),T(mx,0,mz),fl);ch.plain.add(new THREE.ConeGeometry(.12,.5,8),T(mx+1.68,5.12,mz,0,0,-2.6),0x2a2028);
      addCirc(mx,mz,5.1,3);
      for(let k=0;k<16;k++){const a=lerp(L[0]+4,L[2]-4,R()),b=lerp(L[1]+4,L[3]-4,R());if(Math.abs(a-mx)<4||Math.abs(b-mz)<4||dist2(a,b,mx,mz)<9)continue;(k%3?inst.palmA:inst.palmB).push([a,b]);}
      for(let k=0;k<22;k++){const a=lerp(L[0]+2,L[2]-2,R()),b=lerp(L[1]+2,L[3]-2,R());if(Math.abs(a-mx)<4||Math.abs(b-mz)<4||dist2(a,b,mx,mz)<8)continue;inst.bush.push([a,b,.8+R()*.6])}
      for(const q of[-1,1]){inst.bench.push([mx+q*9,mz-2.6,0]);inst.bench.push([mx+q*9,mz+2.6,PI]);}
    }else if(ty==='villa'){
      flat('grass',L[0],L[1],L[2],L[3],CURB+.03,0xffffff);mrect(...L,'#6f7f5e');
      for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const hx=lerp(L[0]+12,L[2]-12,a),hz=lerp(L[1]+12,L[3]-12,b),w=8+R()*2,d=6.5+R()*2;const[col,acc]=pick(PAL,R);const hh=R()<.4?6.4:3.6;
        for(const f of faces(hx-w,hz-d,hx+w,hz+d)){const n=Math.round(Math.hypot(f[3]-f[1],f[4]-f[2])/4),o=Math.floor(R()*4);wall(ch.deco,f[1],f[2],f[3],f[4],.15,.15+hh,col,[o/4,0,(o+n)/4,hh>5?.5:.25])}
        const y=.15+hh,e=.8,rh=2.2,rc=pick([0xd0724a,0xc8603f,0xe08a5a,0x5a8f96],R),X0=hx-w-e,X1=hx+w+e,Z0=hz-d-e,Z1=hz+d+e,rr=d*.8;
        ch.plain.quad([X0,y,Z1],[X1,y,Z1],[X1-rr,y+rh,hz],[X0+rr,y+rh,hz],rc);ch.plain.quad([X1,y,Z0],[X0,y,Z0],[X0+rr,y+rh,hz],[X1-rr,y+rh,hz],rc);
        ch.plain.quad([X1,y,Z1],[X1,y,Z0],[X1-rr,y+rh,hz],[X1-rr,y+rh,hz],shade(rc,.9));ch.plain.quad([X0,y,Z0],[X0,y,Z1],[X0+rr,y+rh,hz],[X0+rr,y+rh,hz],shade(rc,.9));ch.plain.quad([X0,y,Z0],[X1,y,Z0],[X1,y,Z1],[X0,y,Z1],0xe8e0d4);
        const ds=b?1:-1;ch.plain.box(hx-.7,.15,hz+ds*d-.08,hx+.7,2.5,hz+ds*d+.08,acc);World.doors.push(Innen.tuer({x:hx,z:hz+ds*(d+.6),yaw:ds>0?0:PI,src:'villa'}));ch.plain.box(hx-1.6,2.6,hz+ds*(d+.8)-.8,hx+1.6,2.8,hz+ds*(d+.8)+.8,0xfaf6ee);
        mrect(hx-w,hz-d,hx+w,hz+d,'#3d4144');addBox(hx-w,hz-d,hx+w,hz+d,y+1.2);
        // Pool im Garten
        const px=hx,pz=hz-ds*(d+5.5);ch.plain.box(px-4.2,.1,pz-2.4,px+4.2,.24,pz+2.4,0xf4ead8);ch.neon.quad([px-3.6,.26,pz+1.8],[px+3.6,.26,pz+1.8],[px+3.6,.26,pz-1.8],[px-3.6,.26,pz-1.8],0x35b7d8);
        inst.palmA.push([hx-w-2.4,hz+ds*(d+2)]);inst.palmA.push([px+6,pz]);for(let k=0;k<5;k++)inst.bush.push([hx-w+k*w/2.2,hz+ds*(d+1.2),.55+R()*.3])
        World.walkways=1;ch.walk.quad([hx-1,.2,b?L[3]:hz-d],[hx+1,.2,b?L[3]:hz-d],[hx+1,.2,b?hz+d:L[1]],[hx-1,.2,b?hz+d:L[1]],0xf0e6d6,[0,0,.4,2])}
    }else{
      const flc=ty==='dock'?0x8c8880:0xa8a2a0;flat('walk',L[0],L[1],L[2],L[3],CURB+.02,flc,.1);
      const sp=Object.values(PLACES).filter(p=>p.i===i&&p.j===j);
      if(ty==='dock'&&!0)for(const p of sp)bay(ch,p,...(p.s==='E'?[L[2]-14,mz-8,L[2],mz+8]:[mx-8,L[3]-14,mx+8,L[3]]));
      if(ty==='dock'){
        const cols=[0xd0533a,0x2f7f9f,0xe0a030,0x5a8a4a,0xb0567a,0xd8d4c8];
        const wh=(a,b,c,d)=>{const col=pick([0xb7c4c8,0xd8c2a0,0xa9b8a0,0xc8a8a0],R);for(const f of faces(a,b,c,d))wall(ch.plain,f[1],f[2],f[3],f[4],0,8,col,[0,0,8,2],shade(col,.7));band(ch,a,b,c,d,8,.5,.3,shade(col,.7));ch.plain.quad([a,8.2,d],[c,8.2,d],[c,8.2,b],[a,8.2,b],0x8a8a88);
          for(let k=a+4;k<c-6;k+=9){ch.plain.box(k,0,d-.05,k+5,4.6,d+.12,shade(col,.55));ch.plain.box(k,0,b-.12,k+5,4.6,b+.05,shade(col,.55))}mrect(a,b,c,d,'#3d4144');addBox(a,b,c,d,8.5)};
        wh(L[0]+3,L[1]+3,L[0]+36,L[1]+25);if(!sp.length)wh(L[0]+42,L[3]-24,L[2]-3,L[3]-3);
        for(let k=0;k<11;k++){const a=L[0]+4+(k%4)*8.5,b=L[1]+36+Math.floor(k/4)*13,ht=1+Math.floor(R()*3);for(let q=0;q<ht;q++){const cc=pick(cols,R);ch.plain.box(a,.15+q*2.6,b,a+6.1,.15+q*2.6+2.5,b+2.5,cc,.6);ch.plain.box(a-.03,.15+q*2.6,b+.2,a,.15+q*2.6+2.4,b+2.3,shade(cc,.6))}addBox(a,b,a+6.1,b+2.5,ht*2.6);mrect(a,b,a+6.1,b+2.5,'#a06a5a')}
        for(let k=0;k<8;k++){const a=lerp(L[0]+44,L[2]-18,R()),b=lerp(L[1]+6,mz-4,R());inst.box.push([a,b,R()*3])}
      }else{
        const D=ty==='tower'?26:ty==='beach'?21:18+Math.floor(R()*3);
        const row=(s)=>{const hor=s==='N'||s==='S',a0=hor?L[0]:L[1]+D+(R()<.5?4:0),a1=hor?L[2]:L[3]-D-(R()<.5?4:0);
          const spec=sp.filter(p=>p.s===s);let segs=[[a0,a1]];
          if(spec.length){const p=spec[0],w=p.kind==='bay'?16:14,c=(a0+a1)/2;segs=[[a0,c-w/2],[c+w/2,a1]];
            const rect=s==='S'?[c-w/2,L[3]-14,c+w/2,L[3]]:s==='N'?[c-w/2,L[1],c+w/2,L[1]+14]:s==='E'?[L[2]-14,c-w/2,L[2],c+w/2]:[L[0],c-w/2,L[0]+14,c+w/2];
            if(p.kind==='bay')bay(ch,p,...rect);else{deco(ch,...rect,[s],p.label.includes('wache')?3:2,[p.col,p.acc],{sign:SIGNS.indexOf(p.sign),noFin:true,noAwn:true});const n=nrm[s];
              p.x=n[0]?(n[0]>0?rect[2]:rect[0]):c;p.z=n[1]?(n[1]>0?rect[3]:rect[1]):c;p.yaw=Math.atan2(n[0],n[1]);p.x+=n[0]*1.6;p.z+=n[1]*1.6;p.ox=p.x+n[0]*8;p.oz=p.z+n[1]*8;noProp.push([p.x,p.z,4])}}
          for(const[q0,q1]of segs){let q=q0;while(q1-q>7){let w=ty==='tower'?22+R()*8:12+Math.floor(R()*4)*2.5;if(q1-q-w<9)w=q1-q;
              const g=R()<.22&&w>14&&q1-q-w>0?2.4:0;const e=q+w-g;const rc=s==='S'?[q,L[3]-D,e,L[3]]:s==='N'?[q,L[1],e,L[1]+D]:s==='E'?[L[2]-D,q,L[2],e]:[L[0],q,L[0]+D,e];
              const st=[s];if(hor){if(q===L[0])st.push('W');if(e===L[2])st.push('E')}
              if(ty==='tower'&&R()<.8)tower(ch,...rc,st);else deco(ch,...rc,st,ty==='beach'?3+Math.floor(R()*3):ty==='tower'?4+Math.floor(R()*3):2+Math.floor(R()*3),undefined,{coast:ty==='beach'});q+=w}}};
        row('N');row('S');row('E');row('W');
        // Hof
        flat('grass',L[0]+D+3,L[1]+D+3,L[2]-D-3,L[3]-D-3,CURB+.04,0xe8f0d8);for(let k=0;k<3;k++)inst.palmA.push([lerp(L[0]+D+5,L[2]-D-5,R()),lerp(L[1]+D+5,L[3]-D-5,R())]);if(ty==='tower'){inst.palmA.splice(-3);MEGA(ch,i,j,L,D,{faces,wall,band,mrect})}
      }}
    // Straßenmöbel am Bordstein
    const edge=[['N',x0,z0,x1,z0,0,1],['S',x0,z1,x1,z1,0,-1],['W',x0,z0,x0,z1,1,0],['E',x1,z0,x1,z1,-1,0]];
    for(const[s,ax,az,bx,bz,ix,iz]of edge){const len=Math.hypot(bx-ax,bz-az);let c=0;for(let d=9;d<len-8;d+=6.6,c++){const t=d/len,x=ax+(bx-ax)*t+ix*.95,z=az+(bz-az)*t+iz*.95;if(!free(x,z))continue;
        const yaw=Math.atan2(-ix,-iz);
        if(c%4===1)lamp(x,z,yaw);
        else if(c%4===3){if(ty!=='dock')(ty==='beach'||ty==='tower'?inst.palmB:inst.palmA).push([x,z])}
        else{const q=R();if(q<.22)inst.bin.push([x,z,yaw]);else if(q<.36)inst.hyd.push([x,z,yaw]);else if(q<.52)inst.bench.push([x+ix*.2,z+iz*.2,yaw+PI]);else if(q<.62)inst.news.push([x,z,yaw]);else if(q<.76&&ty!=='dock')inst.bush.push([x,z,.6])
          else if(q<.80&&ty!=='dock'&&c>2)inst.stop.push([x+ix*.9,z+iz*.9,yaw])}}}
  }
  // --- Fahrbahn ---
  const road=new MB,mark=new MB,wh=0xdcd9d0,ye=0xd8a531;
  for(let a=-414;a<318;a+=61)for(let b=-414;b<414;b+=69)road.quad([a,0,b+69],[a+61,0,b+69],[a+61,0,b],[a,0,b],0xffffff,[a/15.25,-(b+69)/17.25,(a+61)/15.25,-b/17.25]);
  const mq=(x0,z0,x1,z1,c)=>mark.quad([x0,.012,z1],[x1,.012,z1],[x1,.012,z0],[x0,.012,z0],c);
  const med=new MB,medG=new MB;
  const segsZ=j=>[ZR[j]+hwZ(j),ZR[j+1]-hwZ(j+1)],segsX=i=>[XR[i]+hwX(i),XR[i+1]-hwX(i+1)];
  World.streetSign=[];
  for(let i=0;i<XR.length;i++)for(let j=0;j<ZR.length-1;j++){const x=XR[i],[a,b]=segsZ(j),hw=hwX(i);
    if(hw>10){med.box(x-MED,-.02,a+5,x+MED,CURB,b-5,0xd8d2c8,.2,'b');medG.quad([x-MED+.35,CURB+.02,b-5.35],[x+MED-.35,CURB+.02,b-5.35],[x+MED-.35,CURB+.02,a+5.35],[x-MED+.35,CURB+.02,a+5.35],0xffffff,[0,0,.8,14]);
      for(let z=a+9;z<b-7;z+=11.3){inst.palmB.push([x,z,1.25]);inst.bush.push([x,z+5,.75]);inst.bush.push([x+.7,z+3.6,.5])}
      for(let z=a+6;z<b-6;z+=9)for(const s of[-1,1])mq(x+s*6.4-.07,z,x+s*6.4+.07,z+4,wh);for(const s of[-1,1])mq(x+s*10-.05,a+6,x+s*10+.05,b-6,wh)}
    else{for(let z=a+6;z<b-6;z+=8)mq(x-.08,z,x+.08,z+3.6,ye);for(const s of[-1,1])mq(x+s*4.75-.05,a+7,x+s*4.75+.05,b-7,wh)}
    for(const[q,s]of[[a,1],[b,-1]]){for(let k=-hw+.7;k<hw-.5;k+=1.15)mq(x+k,q+s*.6,x+k+.6,q+s*3.6,wh);const rx=s>0?-1:1;
      if(hw>10)mq(Math.min(x+rx*MED,x+rx*hw),q+s*4.4,Math.max(x+rx*MED,x+rx*hw),q+s*4.85,wh);else mq(Math.min(x,x+rx*hw),q+s*4.4,Math.max(x,x+rx*hw),q+s*4.85,wh)}}
  for(let j=0;j<ZR.length;j++)for(let i=0;i<XR.length-1;i++){const z=ZR[j],[a,b]=segsX(i),hw=hwZ(j);
    if(hw>10){med.box(a+5,-.02,z-MED,b-5,CURB,z+MED,0xd8d2c8,.2,'b');if(i>=5||1)medG.quad([a+5.35,CURB+.02,z+MED-.35],[b-5.35,CURB+.02,z+MED-.35],[b-5.35,CURB+.02,z-MED+.35],[a+5.35,CURB+.02,z-MED+.35],i<5?0x9aa890:0xffffff,[0,0,14,.8]);
      if(i>=5)for(let x=a+9;x<b-7;x+=11.3){inst.palmB.push([x,z,1.2]);inst.bush.push([x+5,z,.7])}else for(let x=a+9;x<b-7;x+=7)inst.bush.push([x,z+(R()-.5),.5]);
      for(let x=a+6;x<b-6;x+=9)for(const s of[-1,1])mq(x,z+s*6.4-.07,x+4,z+s*6.4+.07,wh);for(const s of[-1,1])mq(a+6,z+s*10-.05,b-6,z+s*10+.05,wh)}
    else{for(let x=a+6;x<b-6;x+=8)mq(x,z-.08,x+3.6,z+.08,ye);for(const s of[-1,1])mq(a+7,z+s*4.75-.05,b-7,z+s*4.75+.05,wh)}
    for(const[q,s]of[[a,1],[b,-1]]){for(let k=-hw+.7;k<hw-.5;k+=1.15)mq(Math.min(q+s*.6,q+s*3.6),z+k,Math.max(q+s*.6,q+s*3.6),z+k+.6,wh);const rz=s>0?1:-1;
      mq(Math.min(q+s*4.4,q+s*4.85),Math.min(z+(hw>10?rz*MED:0),z+rz*hw),Math.max(q+s*4.4,q+s*4.85),Math.max(z+(hw>10?rz*MED:0),z+rz*hw),wh)}}
  const arrow=(x,z,dx,dz,kind)=>{const rx=-dz,rz=dx,P=(f,q)=>[x+dx*f+rx*q,.013,z+dz*f+rz*q],Q=(a,b,c,d)=>mark.quad(a,b,c,d,wh);const F=(f0,q0,f1,q1)=>Q(P(f0,q1),P(f0,q0),P(f1,q0),P(f1,q1));F(-2,-.09,kind?.5:1.0,.09);if(!kind||kind===2){Q(P(.9,.42),P(.9,-.42),P(2.1,-.01),P(2.1,.01))}if(kind){const s=kind===1?1:-1;F(.34,Math.min(0,s*.8),.54,Math.max(0,s*.8));const A=P(.44+.4,s*.7),B2=P(.44-.4,s*.7),D=P(.44,s*1.5);s>0?Q(A,B2,D,D):Q(B2,A,D,D)}};
  for(let i=0;i<0;i++)for(let j=0;j<ZR.length;j++)for(const[dx,dz]of[[0,1],[0,-1],[1,0],[-1,0]]){if(!(i-dx>=0&&j-dz>=0&&i-dx<XR.length&&j-dz<ZR.length))continue;const vert=dz!==0,L=(vert?i===AVX:j===AVZ)?[4.6,8.2]:[2.4],h=(vert?hwZ(j):hwX(i))+13;L.forEach((o,k)=>arrow(XR[i]-dx*h-dz*o,ZR[j]-dz*h+dx*o,dx,dz,L.length>1?(k?1:2):0))}
  // Uferkante N/W/S
  const rim=new MB;const sea=0xcfc6b8;
  for(const[a,b]of[[-416,-210],[-190,190],[210,416]])rim.box(-416,-3,a,-407,CURB,b,sea,.2);rim.box(-407,-3,-416,318,CURB,-407,sea,.2);rim.box(-407,-3,407,318,CURB,416,sea,.2);
  const rail=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/6);for(let k=0;k<=n;k++){const x=lerp(x0,x1,k/n),z=lerp(z0,z1,k/n);rim.box(x-.12,CURB,z-.12,x+.12,1.2,z+.12,0xf7f3ea,.2,'b')}for(const y of[.62,1.12])rim.box(Math.min(x0,x1)-.06,y,Math.min(z0,z1)-.06,Math.max(x0,x1)+.06,y+.1,Math.max(z0,z1)+.06,0xf7f3ea,.2)};
  rail(-414.5,-414.5,-414.5,-210);rail(-414.5,-190,-414.5,190);rail(-414.5,210,-414.5,414.5);rim.box(-416,-3,-210,-407,-.01,-190,sea,.2);rim.box(-416,-3,190,-407,-.01,210,sea,.2);rail(-414.5,-414.5,318,-414.5);rail(-414.5,414.5,318,414.5);
  for(const[a,b]of[[-440,-210],[-190,190],[210,440]])addBox(-418,a,-414.3,b,1.2);addBox(-440,-440,460,-414.3,1.2);addBox(-440,414.3,460,440,1.2);
  // Promenade + Strand
  const prom=new MB;prom.box(307,-.02,-416,318,CURB,416,0xd6cabb,.2,'b');for(let z=-404;z<404;z+=8)prom.quad([310.5,CURB+.012,z+4],[314.5,CURB+.012,z+4],[314.5,CURB+.012,z],[310.5,CURB+.012,z],0xb9ab98,[0,0,1,1]);
  const beach=new MB;for(let z=-414;z<414;z+=46){let px=318;for(const x of[330,341,352,362,374,392]){beach.quad([px,groundY(px+.01,z)-.0,z+46],[x,groundY(x,z),z+46],[x,groundY(x,z),z],[px,groundY(px+.01,z),z],x>360?0xd8c090:0xffffff,[px/9,-(z+46)/9,x/9,-z/9]);px=x}}
  for(let z=-390;z<400;z+=22){lamp(309,z,-PI/2);if(R()<.8)inst.palmA.push([316.8,z+11])}
  inst.tuft=[];{const r=rng(31);for(let j=0;j<8;j++)for(let k=0;k<(IS_TOUCH?34:95);k++)inst.tuft.push([(r()-.5)*3.6,lerp(ZR[j]+hwZ(j)+6,ZR[j+1]-hwZ(j+1)-6,r()),r()*6,.6+r()*.7])}
  for(let z=-392;z<396;z+=8.5){if(R()<.7){const x=326+R()*22;inst.parasol.push([x,z,R()*6]);inst.lounger.push([x+1.4,z+.8,-PI/2+(R()-.5)*.3]);if(R()<.6)inst.lounger.push([x+1.4,z-1.2,-PI/2+(R()-.5)*.3])}}
  // Rettungstürme
  const tw=new MB;World.towers=[];for(const[z,c1,c2]of[[-300,0xff7fae,0x5ad8d0],[-90,0xffd060,0xff6f61],[120,0x7fd8ff,0xffe08a],[310,0xc79af0,0x6fe0b0]]){const x=346;tw.m=T(x,groundY(x,z),z,0,PI/2,0);
    for(const a of[-1.4,1.4])for(const b of[-1.2,1.2])tw.box(a-.1,-.5,b-.1,a+.1,2,b+.1,0xf5eee0);tw.box(-1.9,1.9,-1.8,1.9,2.05,2.6,0xf5eee0);tw.box(-1.5,2.05,-1.5,1.5,4.2,1.2,c1);tw.box(-1.52,2.7,1.15,1.52,3.7,1.25,0x24343c);tw.box(-1.9,4.2,-1.9,1.9,4.4,2.2,c2);tw.box(-.4,4.4,-.5,.4,5.4,.3,c2);for(let k=0;k<6;k++)tw.box(-.6,.1+k*.33,2.6+(5-k)*.32,.6,.18+k*.33,2.95+(5-k)*.32,0xf5eee0);
    tw.m=null;addBox(x-2,z-2,x+2.4,z+2,5)}
  // Skyway
  const sky=new MB,skyN=new MB;{const w=8.5,y=8.6,xe=93,x0=-462;sky.box(x0,y,-w,xe,y+1.3,w,0xcfc8c0,.12);sky.box(x0,y+1.3,-w,xe,y+2.2,-w+.35,0xe4ded4,.12);sky.box(x0,y+1.3,w-.35,xe,y+2.2,w,0xe4ded4,.12);sky.box(xe-.4,y+1.3,-w,xe,y+2.6,w,0xff8a3a,.3);
    skyN.box(-420,y+.1,-w-.08,xe,y+.24,-w,0xff3fa4);skyN.box(-420,y+.1,w,xe,y+.24,w+.08,0x2ff2ea);
    for(let i=0;i<5;i++){const[a,b]=segsX(i);const n=2;for(let k=0;k<=n;k++){const x=lerp(a+12,b-12,k/n);if(x>xe-2)continue;sky.cyl(x,0,0,1,1,7.2,0xc4bcb2,14);sky.box(x-1,7,-6.5,x+1,8.65,6.5,0xc4bcb2,.2);addCirc(x,0,1.05,8);inst.bush.push&&0}}
    for(let x=-440;x>-450;x-=40)sky.box(x-1.2,-4,-5,x+1.2,8.7,5,0xb8b0a8,.2);
    mg.fillStyle='rgba(235,236,238,.5)';mg.fillRect(mp(-460),mp(-w),ml(460+xe),ml(2*w))}
  // Kräne am Kai
  const cr=new MB;for(const z of[150,250]){const x=-411;for(const a of[0,7])for(const b of[-6,6])cr.box(x-3.8+a-.3,.1,z+b-.3,x-3.8+a+.3,17,z+b+.3,0xe8673a,.2);cr.box(x-22,17,z-1,x+20,18.4,z+1,0xe8673a,.2);cr.box(x-4.5,16,z-6.6,x+4,17.2,z+6.6,0xd05a30,.2);cr.box(x-1.5,18.4,z-1,x+1.5,26,z+1,0xe8673a,.2);cr.box(x-15,8,z-.05,x-14.9,17,z+.05,0x333333);World.glowSpots.push({x,y:26.5,z,c:'#ff2a2a',s:3,blink:1});for(const a of[0,7])for(const b of[-6,6])addCirc(x-3.8+a,z+b,.5,17)}
  REG.build({scene,M,inst,deco,tower,shopRow,facadeBox,wall,faces,band,cornice,signOn,SIGNS,noProp});
  // Drehorte freihalten
  for(const k of['lamp','bench','bin','news','hyd','box','parasol','lounger'])inst[k]=inst[k].filter(e=>dist2(e[0],e[1],-306,352)>9&&dist2(e[0],e[1],-308.6,343)>5&&dist2(e[0],e[1],336,107)>13);
  // --- Instanzen ---
  const lib=World.lib={};
  { // Palmen: gebogener Stamm, Wedel mit Alphatextur
    const frond=tex(512,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.scale(2,2);w=256;h=128;for(let s=-1;s<=1;s+=2)for(let k=0;k<62;k++){const x=6+k*3.9,l=(k%3?58:44)*Math.sin(Math.min(1,(k+6)/22)*PI/2)*(1-Math.pow(k/64,3)*.75);const v=(k*7%13)/13;g.strokeStyle=`rgb(${62+R()*46+v*20|0},${80+R()*38+v*14|0},${36+R()*22|0})`;g.lineWidth=2.9;g.beginPath();g.moveTo(x,h/2);g.quadraticCurveTo(x+9,h/2+s*l*.6,x+22,h/2+s*l);g.stroke()}g.strokeStyle='#7d8548';g.lineWidth=3.4;g.beginPath();g.moveTo(0,h/2);g.lineTo(w-8,h/2);g.stroke()});
    M.frond=new THREE.MeshStandardMaterial({map:frond,alphaTest:.38,side:THREE.DoubleSide,roughness:.75,vertexColors:true,emissive:0x141a08,emissiveIntensity:.3});Gfx.laub(M.frond,.02);
    const crown=(n,len,dead=0)=>{const mb=new MB;const rr=rng(5);for(let k=0;k<n+dead;k++){const D=k>=n,a=k*2.39996+rr()*.3,up=D?-1.05-rr()*.3:lerp(1.35,-.55,Math.pow(k/n,.85)),L=len*(D?.5:.86+rr()*.26),S=IS_TOUCH?5:7;let x=D?.16:0,y=D?-.05:0,ang=up;const P=[];for(let q=0;q<=S;q++){P.push([x,y]);x+=Math.cos(ang)*L/S;y+=Math.sin(ang)*L/S;ang-=D?.06:(.17+q*.035)*7/S*1.12}
        const ca=Math.cos(a),sa=Math.sin(a),w=(D?.34:.56)*len/2.8;for(let q=0;q<S;q++){for(const s of[-1,1]){const pt=(u,v)=>{const[r,yy]=P[u];return[ca*r-sa*v*s*w,yy-Math.abs(v)*.26,sa*r+ca*v*s*w]};const c=D?shade(0xb08a5a,.5+.2*rr()):shade(0xffffff,.62+.34*q/S+(k<n/2?.10:-.12));const v0=.5,v1=s>0?1:0;
          mb.quad(pt(q,0),pt(q+1,0),pt(q+1,1),pt(q,1),c,[q/S,v0,(q+1)/S,v1])}}}
      const g=mb.geometry(),nn=g.attributes.normal;for(let q=0;q<nn.count;q++){const px=g.attributes.position.getX(q),pz=g.attributes.position.getZ(q),l=Math.hypot(px,pz)+.4;nn.setXYZ(q,px/l*.5,.85,pz/l*.5)}return g};
    const trunk=(H,r0,r1,bend,c)=>{const mb=new MB,S=IS_TOUCH?13:26,N=IS_TOUCH?8:12;const pos=t=>[bend*t*t,H*t];for(let s=0;s<S;s++){const t0=s/S,t1=(s+1)/S,a=pos(t0),b=pos(t1),ra=lerp(r0,r1,t0)*(s===0?1.35:1.035),rb=lerp(r0,r1,t1)*.99;for(let k=0;k<N;k++){const u=k/N*TAU,v=(k+1)/N*TAU;mb.quad([a[0]+Math.cos(v)*ra,a[1],Math.sin(v)*ra],[a[0]+Math.cos(u)*ra,a[1],Math.sin(u)*ra],[b[0]+Math.cos(u)*rb,b[1],Math.sin(u)*rb],[b[0]+Math.cos(v)*rb,b[1],Math.sin(v)*rb],shade(c,s%2?1:.7),[k/N,t0*4,(k+1)/N,t1*4],shade(c,.78))}}return mb.geometry()};
    const Q=IS_TOUCH?.62:1;lib.palmA=[trunk(6.8,.23,.17,.8,0x8a7660),crown(28*Q|0,3.1,8*Q|0),.8,6.8];lib.palmB=[trunk(9.6,.40,.30,.2,0x857260),crown(44*Q|0,3.9,14*Q|0),.2,9.6]}
  const put=(geo,mat,list,mtx,shadow=true,o={})=>{ // räumlich aufgeteilte Instanzen
    const groups={};list.forEach((e,k)=>{const g=Math.floor((e[0]+500)/220)+','+Math.floor((e[1]+500)/220);(groups[g]=groups[g]||[]).push([e,k])});const out=[];
    for(const g in groups){const L=groups[g],m=new THREE.InstancedMesh(geo,mat,L.length);L.forEach(([e,k],q)=>{m.setMatrixAt(q,mtx(e,k));out[k]=[m,q];if(o.col)m.setColorAt(q,C(o.col(e,k)))});m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);m.big=list===inst.palmA||list===inst.palmB||geo===lib.palmA?.[1]||geo===lib.palmB?.[1];(World.far=World.far||[]).push(m)}return out};
  World.put=put;
  for(const k in inst)if(Array.isArray(inst[k]))inst[k]=inst[k].filter(e=>e[1]>1350);
  for(const k of['palmA','palmB']){const[tg,cg,bend,H]=lib[k];inst[k]=inst[k].filter(e=>free(e[0],e[1]));const mt=e=>{e.a=e.a??R()*TAU;e.s=(e[2]||1)*(.88+R()*.26);return T(e[0],groundY(e[0],e[1]),e[1],0,e.a,0,e.s)};inst[k].forEach(e=>e.m=mt(e));
    World['slot_'+k]=[put(tg,M.plain,inst[k],e=>e.m),put(cg,M.frond,inst[k],e=>e.m.clone().multiply(T(bend,H,0)))];inst[k].forEach(e=>e.col=addCirc(e[0],e[1],k==='palmB'?.34:.26,8+groundY(e[0],e[1])))}
  const breakable=(key,geo,r,h,mass,mtx,o={})=>{const list=inst[key];geo=blend(key)||geo;const h2=put(geo,o.mat||M.plain,list,mtx,true,o);list.forEach((e,k)=>{if(!h2[k])return;const p={key,mesh:h2[k][0],idx:h2[k][1],x:e[0],z:e[1],yaw:e[2]||0,m0:mtx(e,k),mass,h,down:false};p.col=addCirc(e[0],e[1],r,h+groundY(e[0],e[1]),p);World.props.push(p);e.p=p})};
  {const m=new MB;m.cyl(0,0,0,.2,.16,.5,0x5a6a6e,10);m.cyl(0,.5,0,.09,.06,6.8,0xdfe3e2,8);m.box(-.05,7.1,0,.05,7.22,2.3,0xdfe3e2);m.box(-.17,7.02,1.6,.17,7.2,2.5,0x8a9496);const g=m.geometry();
   breakable('lamp',g,.16,7,120,e=>T(e[0],groundY(e[0],e[1]),e[1],0,e[2],0));
   const n=new MB;n.box(-.14,6.96,1.65,.14,7.03,2.45,0xfff0c8);World.lampHeads=put(n.geometry(),M.lampHead=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true}),inst.lamp,e=>T(e[0],groundY(e[0],e[1]),e[1],0,e[2],0),false);
   inst.lamp.forEach((e,k)=>{const l={x:e[0]+Math.sin(e[2])*2.1,z:e[1]+Math.cos(e[2])*2.1,y:7.1+groundY(e[0],e[1]),p:e.p};World.lamps.push(l);if(l.x<-407){const g=groundY(e[0],e[1]),s=9.5,c=REG.ck(l.x,l.z);if(Math.abs(groundY(l.x-s,l.z)-g)+Math.abs(groundY(l.x+s,l.z)-g)<.5)c.pool.quad([l.x-s,g+.07,l.z+s],[l.x+s,g+.07,l.z+s],[l.x+s,g+.07,l.z-s],[l.x-s,g+.07,l.z-s],{r:.5,g:.39,b:.25});if(e.p)e.p.att=[[...World.lampHeads[k],e.p.m0]];return}const i=clamp(Math.floor((l.x+400)/100),0,6),j=clamp(Math.floor((l.z+400)/100),0,7),s=Math.abs(l.x)<16||Math.abs(l.z)<16?12:9.5;ck(i,j).pool.quad([l.x-s,.17,l.z+s],[l.x+s,.17,l.z+s],[l.x+s,.17,l.z-s],[l.x-s,.17,l.z-s],{r:.5,g:.39,b:.25});if(e.p)e.p.att=[[...World.lampHeads[k],e.p.m0]]})}
  {const m=new MB;m.cyl(0,0,0,.27,.3,.85,0x3a4a42,12);m.cyl(0,.85,0,.32,.2,.16,0x2c3a34,12);breakable('bin',m.geometry(),.3,1,25,e=>T(e[0],groundY(e[0],e[1]),e[1],0,e[2],0))}
  {const m=new MB;m.cyl(0,0,0,.16,.14,.62,0xf2b01e,10);m.add(new THREE.SphereGeometry(.15,10,8),T(0,.66,0),0xe89a10);m.add(new THREE.CylinderGeometry(.06,.06,.5,8),T(0,.45,0,0,0,PI/2),0xe89a10);breakable('hyd',m.geometry(),.2,.8,60,e=>T(e[0],groundY(e[0],e[1]),e[1],0,e[2],0))}
  World.benches=inst.bench;{const m=new MB;for(let k=0;k<4;k++)m.box(-.9,.42,-.25+k*.14,.9,.47,-.14+k*.14,0xb07a4a);for(let k=0;k<3;k++)m.box(-.9,.6+k*.15,-.3,.9,.71+k*.15,-.25,0xb07a4a);for(const s of[-.75,.75])m.box(s-.05,0,-.28,s+.05,.95,.26,0x3a4a4e);breakable('bench',m.geometry(),.55,1,45,e=>T(e[0],groundY(e[0],e[1]),e[1],0,e[2],0))}
  {const m=new MB;m.box(-.28,0,-.22,.28,1.05,.22,0xffffff);m.box(-.2,.55,.22,.2,.95,.235,0x222831);breakable('news',m.geometry(),.32,1.1,20,e=>T(e[0],groundY(e[0],e[1]),e[1],0,e[2],0),{col:(e,k)=>[0xe0483a,0x2f7fd0,0xf0b030,0x32a87a][k%4]})}
  {const m=new MB;m.box(-.5,0,-.5,.5,1,.5,0xc49a62);m.box(-.54,.1,-.54,.54,.22,.54,0x9a7440);m.box(-.54,.78,-.54,.54,.9,.54,0x9a7440);breakable('box',m.geometry(),.6,1,18,e=>T(e[0],groundY(e[0],e[1]),e[1],0,e[2],0))}
  {const m=new MB,S=10;for(let k=0;k<S;k++){const a=k/S*TAU,b=(k+1)/S*TAU,c=k%2?0xffffff:0xffe9d8;m.quad([Math.sin(a)*1.7,2.05,Math.cos(a)*1.7],[Math.sin(b)*1.7,2.05,Math.cos(b)*1.7],[0,2.6,0],[0,2.6,0],c);m.quad([Math.sin(b)*1.7,2.05,Math.cos(b)*1.7],[Math.sin(a)*1.7,2.05,Math.cos(a)*1.7],[0,2.58,0],[0,2.58,0],shade(c,.6))}m.cyl(0,0,0,.035,.035,2.6,0xf0ece0,6);
   breakable('parasol',m.geometry(),.15,2.5,8,e=>T(e[0],groundY(e[0],e[1]),e[1],.08,e[2],0),{col:(e,k)=>[0xff5a78,0x35c0c8,0xffc23a,0xff8a4a,0x9a6ae0][k%5]})}
  {const m=new MB;m.box(-.32,.25,-.9,.32,.33,.5,0xfbf6ea);m.add(new THREE.BoxGeometry(.64,.08,.75),T(0,.5,.78,-.7),0xfbf6ea);for(const a of[-.28,.28])for(const b of[-.8,.45])m.box(a-.03,0,b-.03,a+.03,.28,b+.03,0xd8c8a8);breakable('lounger',m.geometry(),.5,.6,12,e=>T(e[0],groundY(e[0],e[1]),e[1],0,e[2],0))}
  {const m=new MB;for(const s of[-1.7,1.7])m.box(s-.05,0,-.7,s+.05,2.5,-.6,0x6a7a7e);m.box(-1.8,2.5,-.8,1.8,2.62,.75,0xf4efe6);m.box(-1.75,.3,-.7,1.75,2.4,-.66,0x9fc4cc);m.box(-1.2,.45,-.6,1.2,.52,-.2,0xb07a4a);
   put(blend('stop')||m.geometry(),M.plain,inst.stop,e=>T(e[0],groundY(e[0],e[1]),e[1],0,e[2],0));for(const e of inst.stop){const s=Math.sin(e[2]),c=Math.cos(e[2]);const X=(a,b)=>e[0]+a*c+b*s,Z=(a,b)=>e[1]-a*s+b*c;addBox(X(-1.8,-.8),Z(-1.8,-.8),X(1.8,-.6),Z(1.8,-.6),2.6)}}
  {const m=new MB,rr=rng(9);for(let k=0;k<26;k++){const a=rr()*TAU,t=.35+rr()*.75,L=.75+rr()*.45,w=.1;const c=Math.cos(a),s=Math.sin(a),x=c*Math.sin(t)*L,z=s*Math.sin(t)*L,y=Math.cos(t)*L+.1;m.quad([-s*w,0,c*w],[s*w,0,-c*w],[x+s*w*.1,y,z-c*w*.1],[x-s*w*.1,y,z+c*w*.1],shade(0x55683a,.55+rr()*.7));if(k%4===0)m.add(new THREE.OctahedronGeometry(.09),T(x,y+.04,z),pick([0xb8465a,0xc8a070,0xd8d0c0],rr))}
   put(m.geometry(),new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.8}),inst.bush,(e,k)=>T(e[0],groundY(e[0],e[1]),e[1],0,k*1.7,0,e[2]),false)}
  {const m=new MB,rr=rng(3);for(let k=0;k<11;k++){const a=rr()*TAU,x=(rr()-.5)*.3,z=(rr()-.5)*.3,h=.16+rr()*.2,w=.013,l=.1+rr()*.1;m.quad([x-Math.cos(a)*w,0,z+Math.sin(a)*w],[x+Math.cos(a)*w,0,z-Math.sin(a)*w],[x+Math.sin(a)*l,h,z+Math.cos(a)*l],[x+Math.sin(a)*l,h,z+Math.cos(a)*l],shade(0x76803f,.7+rr()*.6))}put(m.geometry(),new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.9}),inst.tuft,e=>T(e[0],groundY(e[0],e[1]),e[1],0,e[2],0,e[3]),false)}
  // Ampeln: Mast an der rechten hinteren Ecke, Arm über der Fahrbahn
  {const m=new MB;m.cyl(0,0,0,.24,.2,.4,0x6a7476,10);m.cyl(0,.4,0,.12,.09,6.2,0xb8bfbe,8);m.box(-.06,6.1,0,.06,6.24,7.2,0xb8bfbe);
    const heads=[4,6.8];for(const h of heads)m.box(-.18,5.25,h-.2,.18,6.5,h+.2,0x1c2024);m.box(-.03,6.35,1.6,.03,6.7,3.2,0x1f7a4a);const masts=[],disc=[];
    for(let i=0;i<XR.length;i++)for(let j=0;j<ZR.length;j++)for(const[dx,dz]of[[0,1],[0,-1],[1,0],[-1,0]]){ // Fahrtrichtung
        const pi=i-dx,pj=j-dz;if(pi<0||pj<0||pi>=XR.length||pj>=ZR.length)continue;const rx=-dz,rz=dx; // rechts
        const hx=hwX(i)+1.0,hz=hwZ(j)+1.0;const x=XR[i]+(dx?dx*hx:rx*hx),z=ZR[j]+(dz?dz*hz:rz*hz);
        const yaw=Math.atan2(-rx,-rz);masts.push([x,z,yaw]);
        for(const h of heads)for(let q=0;q<3;q++){const px=x-rx*h-dx*.2,pz=z-rz*h-dz*.2;disc.push([px,pz,Math.atan2(-dx,-dz),6.28-q*.38,q,dz!==0,(i+j)%2])}}
    inst.mast=masts;inst.sig=disc;const g=m.geometry();breakable('mast',g,.18,6.5,260,e=>T(e[0],groundY(e[0],e[1]),e[1],0,e[2],0));
    World.sigMat=new THREE.MeshBasicMaterial();const h=put(new THREE.CircleGeometry(.14,12),World.sigMat,disc,e=>T(e[0],e[3]+.1,e[1],0,e[2],0),false,{col:()=>0x222222});World.sigInst=disc.map((e,k)=>[...h[k],e]);World.sigState=[-1,-1];masts.forEach((e,k)=>{if(e.p)e.p.att=disc.slice(k*6,k*6+6).map((d,q)=>[...h[k*6+q],T(d[0],d[3]+.1,d[1],0,d[2],0)])})}
  // --- Meshes ---
  const mesh=(mb,mat,o={})=>{if(!mb.i.length)return;const m=new THREE.Mesh(mb.knapp(),mat);if(o.l)m.layers.enable(1);m.castShadow=!!o.c;m.receiveShadow=o.r!==false;m.matrixAutoUpdate=false;scene.add(m);return m};
  REG.finish();World.cityCk=[];
  const alt0=mesh;for(const b of[road,mark,med,medG,rim,prom,beach,tw,sky,skyN,cr])b.leer();
  for(const k in {}){const c=chunks[k];const[ci,cj]=k.split(',').map(Number),co={x:-300+ci*200,z:-300+cj*200,s:[],b:[]};World.cityCk.push(co);const mesh0=mesh,keep=(a,m)=>{if(m)a.push(m);return m};for(const q of['deco','tower','ribbon','shop','plain'])keep(co.b,mesh(c[q],M[q],{c:1,l:1}));keep(co.s,mesh(c.sign,M.sign,{l:1}));keep(co.b,mesh(c.neon,M.neon,{r:false,l:1}));keep(co.b,mesh(c.walk,M.walk));keep(co.b,mesh(c.grass,M.grass));const p=keep(co.s,mesh(c.pool,M.pool,{r:false}));if(p)p.renderOrder=2}
  mesh(med,M.plain);mesh(medG,M.grass);mesh(rim,M.plain,{c:1});mesh(prom,M.walk);mesh(beach,M.sand);mesh(tw,M.plain,{c:1});mesh(sky,M.plain,{c:1,l:1});mesh(skyN,M.neon,{r:false,l:1});mesh(cr,M.plain,{c:1});
  // --- Meer ---
  World.waterU={t:{value:0},sunD:{value:V3(0,1,0)},sunC:{value:new THREE.Color()},hor:{value:new THREE.Color()},topc:{value:new THREE.Color()},fogN:{value:200},fogF:{value:1500},day:{value:1}};
  const water=new THREE.Mesh(new THREE.PlaneGeometry(7000,7000,1,1).rotateX(-PI/2),new THREE.ShaderMaterial({uniforms:World.waterU,vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
   fragmentShader:`precision highp float;varying vec3 w;uniform float t,fogN,fogF,day;uniform vec3 sunD,sunC,hor,topc;
   float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float wv(vec2 p){return n(p*.22+vec2(-t*.25,t*.1))*1.6+n(p*.7+vec2(t*.5,-t*.3))*.6+n(p*2.1+vec2(-t*.9,t*.7))*.2;}
   void main(){vec3 v=cameraPosition-w;float d=length(v);v/=d;float k=1./(1.+d*.02);vec2 p=w.xz;float e=.35;float a=wv(p);vec3 N=normalize(vec3((a-wv(p+vec2(e,0.)))*k*.9,1.,(a-wv(p+vec2(0.,e)))*k*.9));
   float f=pow(1.-max(dot(N,v),0.),4.);vec3 shal=vec3(.10,.42,.46),deep=vec3(.02,.13,.24);float sh=smoothstep(1650.,900.,length((p-vec2(-1705.,2190.))*vec2(.78,1.25)));
   vec3 c=mix(deep,shal,sh*.85+.12)*(.12+.88*day);vec3 r=reflect(-v,N);c=mix(c,mix(hor,topc,clamp(r.y,0.,1.)),f*.55+.05);c+=sunC*pow(max(dot(r,sunD),0.),180.)*1.6;
   float shore=p.x-361.-sin(t*.6+p.y*.03)*2.5-n(p*.15+t*.1)*3.;float fo=smoothstep(3.5,0.,abs(shore))*smoothstep(.35,.7,n(p*1.3+t*.4));float fo2=smoothstep(1.6,0.,abs(p.x-374.-sin(t*.5+p.y*.05)*3.))*smoothstep(.45,.75,n(p*.9-t*.3));
   c=mix(c,vec3(1.)*(.2+.8*day),(fo*.85+fo2*.6)*step(300.,p.x));c=mix(c,hor,smoothstep(fogN,fogF,d)*.96);${COMIC?`{float q=wv(p),w1=smoothstep(.0,.03,abs(fract(q*1.05)-.5)-.44)*smoothstep(260.,40.,d);c=mix(vec3(.05,.36,.62),vec3(.10,.62,.78),sh*.9)*(.16+.84*day);c=mix(c,vec3(.85,.97,1.)*(.2+.8*day),w1*.8);c=mix(c,hor,smoothstep(fogN,fogF,d)*.9);}`:''}gl_FragColor=vec4(c,1.-.35*step(.05,dot(sunC,vec3(1.)))*pow(max(dot(r,sunD),0.),180.));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}));water.position.set(-1700,WATER_Y,2200);scene.add(water);World.meer=water;World.nurRegion=World.nurRegion||[];
  // --- Himmel ---
  World.skyU={topc:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunC:{value:new THREE.Color()},sunD:{value:V3(0,1,0)},night:{value:0},t:{value:0},rain:Gfx.U.rain,moonD:{value:V3(-.45,.62,-.4).normalize()}};
  const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:World.skyU,vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
   fragmentShader:`precision highp float;varying vec3 d;uniform vec3 topc,hor,sunC,sunD,moonD;uniform float night,t,rain;
   float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.14+n(p*8.9)*.09;}
   void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,topc,pow(y,.40));float s=max(dot(v,sunD),0.);c+=sunC*(pow(s,900.)*7.+pow(s,40.)*.28+pow(s,6.)*.12)*(1.-night);
   ${COMIC?`
   {c=mix(hor,topc,smoothstep(0.,.62,y));c=mix(c,mix(hor,topc,floor(smoothstep(0.,.62,y)*7.+.5)/7.),.55);float sd=acos(clamp(dot(v,sunD),-1.,1.));c=mix(c,vec3(1.,.93,.45),(1.-night)*smoothstep(.135,.13,sd)*.30*step(0.,sunD.y));c=mix(c,vec3(1.,.97,.72),(1.-night)*smoothstep(.075,.072,sd)*step(-.05,sunD.y));
    float fwA=max(fwidth(v.x),max(fwidth(v.y),fwidth(v.z)));float a=atan(v.x,v.z)/6.28318+.5+t*.00045,e=asin(clamp(v.y,-1.,1.));float K=0.,S=0.,R=0.;for(int L=0;L<2;L++){float N=L==0?9.:15.;float u=a*N,id=floor(u);for(int j=-1;j<=1;j++){float k=mod(id+float(j),N)+float(L)*31.;float z=h(vec2(k,3.7));if(z<.22)continue;float g=(L==0?.052:.026)*(.75+.6*h(vec2(k,9.1))),ey=(L==0?.30+.34*h(vec2(k,5.3)):.10+.10*h(vec2(k,5.3)));vec2 p=vec2((u-id-float(j)-.5-(h(vec2(k,1.9))-.5)*.5)/N*6.28318*cos(ey),e-ey)/g;if(abs(p.x)>3.3||p.y>1.7||p.y<-.5)continue;float m=9.;
      for(int i=0;i<6;i++){float q=float(i),r=.62+.5*h(vec2(k,q+20.))-abs(q-2.5)*.13;m=min(m,length(p-vec2((q-2.5)*.78,.32*h(vec2(k,q+40.))-abs(q-2.5)*.10))-r);}m=max(m,-p.y-.34);float w=min(fwA/g,.05)+.012;K=max(K,smoothstep(w,-w,m));float b=9.;for(int i=0;i<6;i++){float q=float(i),r=.62+.5*h(vec2(k,q+20.))-abs(q-2.5)*.13;b=min(b,length(p-vec2((q-2.5)*.78+.10,.32*h(vec2(k,q+40.))-abs(q-2.5)*.10+.22))-r);}S=max(S,smoothstep(w,-w,m)*smoothstep(-w,w,b));R=max(R,smoothstep(w,-w,m)*smoothstep(-.075-w,-.075+w,m));}}
    vec3 cw=mix(vec3(1.),vec3(.20,.22,.38),night),cs2=mix(vec3(.72,.86,.98),vec3(.13,.14,.28),night);cw=mix(cw,cw*mix(vec3(1.),vec3(1.,.80,.72),clamp(hor.r-hor.b,0.,1.)),.9*(1.-night));vec3 cc=mix(cw,cs2,S);cc=mix(cc,mix(topc*.55,vec3(.05,.05,.12),night),R*.75);c=mix(c,cc,K);
    if(night>.02){vec2 g=floor(v.xz/(v.y+.35)*90.);vec2 fr=fract(v.xz/(v.y+.35)*90.)-.5;float st=step(.975,h(g));float sr=smoothstep(.34,.2,(abs(fr.x)+abs(fr.y))+abs(fr.x*fr.y)*14.);c+=vec3(1.,.96,.8)*st*sr*night*(1.-K)*(.5+.5*h(g+4.));}}
   if(false){vec2 q=v.xz/(v.y+.13);`:'if(v.y>.015){vec2 q=v.xz/(v.y+.13);'}float f=fb(q*1.15+vec2(t*.006,t*.003));float cl=mix(smoothstep(.62,.92,f)*.55,smoothstep(.2,.55,f),rain);float lt=clamp((f-fb(q*1.15+sunD.xz*.16+vec2(t*.006,t*.003)))*3.+.75,0.,1.2);vec3 cc=mix(mix(hor*.75,topc,.35),vec3(1.)*.35+sunC*.42+hor*.35,lt);cc=mix(cc,topc*.9+hor*.35,night);c=mix(c,cc,cl*smoothstep(.015,.2,v.y)*.85);
    if(night>.02){vec2 g=floor(v.xz/(v.y+.35)*300.);float st=step(.9982,h(g))*h(g+9.);c+=vec3(.9,.95,1.)*st*night*(1.-cl)*(1.-rain)*(.5+.5*h(g+4.));}}
   float m=dot(v,moonD);c+=night*(vec3(1.,.96,.86)*smoothstep(.9991,.9994,m)*.95+vec3(.3,.35,.55)*pow(max(m,0.),60.)*.4);
   gl_FragColor=vec4(c,1.-clamp(pow(s,900.)*(1.-night)+night*.35*smoothstep(.9991,.9994,m),0.,1.));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`});
  const dome=World.dome=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),skyMat);dome.frustumCulled=false;dome.renderOrder=900;dome.layers.enable(1);scene.add(dome);
  // --- Licht ---
  World.sun=new THREE.DirectionalLight(0xffffff,3);World.sun.castShadow=true;const sc=World.sun.shadow;sc.bias=-.0004;sc.normalBias=.06;scene.add(World.sun,World.sun.target);
  World.sun.layers.enable(1);if(SET.q!=='niedrig')Gfx.fern(scene);World.hemi=new THREE.HemisphereLight(0xffffff,0x888888,1);World.hemi.layers.enable(1);scene.add(World.hemi);scene.fog=new THREE.Fog(0xffffff,180,2900);
  World.pts=[];
}
// Tageszeit-Schlüssel: Stunde, Zenit, Horizont, Lichtfarbe, Lichtstärke, Hemi oben, Hemi unten, Hemi-Stärke
const KEYS=[[0,0x04070f,0x1a2130,0x9fb4e0,1.2,0x5c6c8c,0x3a3634,1.95],[5.2,0x070c18,0x2a2c3c,0x9fb4e0,1.0,0x5c6c8c,0x3a3634,1.85],[5.9,0x2c4066,0xb88a78,0xffb080,.05,0x7a8298,0x605850,1.6],[6.8,0x3a68a4,0xd8b498,0xffc490,3.2,0x9fb0cc,0x8a7a68,1.35],[8.5,0x174ea4,0x9fc0da,0xffe6c2,6.0,0xb4c0d0,0xa8977c,1.35],[13,0x0e4192,0x86b0d2,0xfff1da,6.6,0xb4c2d4,0xb0a084,1.35],[16.8,0x17489a,0xa8c2d2,0xffdca4,6.2,0xb4bccc,0xac957a,1.35],[18.2,0x34588e,0xe2b88c,0xffa858,4.8,0xa8a8b4,0x9c8068,1.35],[19.1,0x34406c,0xd08c68,0xff8a4c,1.6,0x8a86a0,0x78645a,1.5],[19.6,0x1c2446,0x96685e,0xff8060,.05,0x646a88,0x5a5050,1.65],[20.5,0x090e1c,0x2c3040,0x9fb4e0,1.1,0x606e8c,0x3c3836,1.85],[24,0x04070f,0x1a2130,0x9fb4e0,1.2,0x5c6c8c,0x3a3634,1.95]];
const _c1=new THREE.Color(),_c2=new THREE.Color();
function setTime(h){let k=0;while(k<KEYS.length-2&&KEYS[k+1][0]<=h)k++;const a=KEYS[k],b=KEYS[k+1],t=clamp((h-a[0])/(b[0]-a[0]),0,1);const mix=(i,o)=>o.copy(C(a[i])).lerp(C(b[i]),t);
  const U=World.skyU,S=World.sun;mix(1,U.topc.value);mix(2,U.hor.value);mix(3,S.color);S.intensity=lerp(a[4],b[4],t);mix(5,World.hemi.color);mix(6,World.hemi.groundColor);World.hemi.intensity=lerp(a[7],b[7],t);
  const night=World.night=h>12?smooth(18.6,20.2,h):1-smooth(5.2,6.7,h);U.night.value=night;
  const isDay=h>5.9&&h<19.6;const q=(h-6)/13.4*PI;World.sunDir=World.sunDir||V3(0,1,0);
  if(isDay)World.sunDir.set(Math.cos(q)*.95,Math.max(.12,Math.sin(q)*1.05),.5).normalize();else World.sunDir.copy(U.moonD.value);
  U.sunD.value.set(Math.cos(q)*.95,Math.sin(q)*1.05,.5).normalize();U.sunC.value.copy(S.color).multiplyScalar(isDay?1:0);
  const W=World.waterU;W.hor.value.copy(U.hor.value);W.topc.value.copy(U.topc.value);W.sunD.value.copy(World.sunDir);W.sunC.value.copy(S.color).multiplyScalar(Math.min(1.4,S.intensity));W.day.value=1-night*.85;
  const M=World.mat;Gfx.faU.night.value=night;const hd=Gfx.on;M.sign.emissiveIntensity=.3+night*(hd?2.4:1.3);M.pool.opacity=night*.6;M.neon.color.setScalar(hd?.95+night*2.7:.5+night*.75);M.lampHead.color.setScalar(.45+night*(hd?5.5:1.2));if(World.sigMat)World.sigMat.color.setScalar(hd?1.35+night*1.5:1);
  M.frond.emissiveIntensity=.35*(1-night);
  if(COMIC)Comic.licht(night,isDay);if(World.fog){World.fog.color.copy(U.hor.value)}}
// Ampelphasen
const SIG_T=22;
function sigPhase(group,ns,time){let t=(time+(group?11:0))%SIG_T;if(!ns)t=(t+11)%SIG_T;return t<8.2?0:t<10?1:2} // 0 grün, 1 gelb, 2 rot
function updateSignals(time){const dc=[0x1b2a1b,0x2a2a18,0x2c1614],lc=[0x3dff7a,0xffc63a,0xff3a30];
  for(const g of[0,1]){const a=sigPhase(g,true,time),b=sigPhase(g,false,time),k=a*3+b;if(World.sigState[g]===k)continue;World.sigState[g]=k;
    for(const[m,q,e]of World.sigInst){if(e[6]!==g)continue;const p=e[5]?a:b,on=(p===0&&e[4]===2)||(p===1&&e[4]===1)||(p===2&&e[4]===0);const id=e[4]===2?0:e[4]===1?1:2;m.setColorAt(q,C(on?lc[id]:dc[id]));m.instanceColor.needsUpdate=true}}}
// Umgefahrene Gegenstände
function breakProp(p,vx,vz){if(p.down)return;p.down=true;p.col.on=false;const sp=Math.hypot(vx,vz)||1,big=p.mass>100;
  p.s={x:p.x,y:CURB+.02,z:p.z,vx:big?vx*.25:vx*.9+rnd(-1,1),vy:big?0:2+sp*.22,vz:big?vz*.25:vz*.9+rnd(-1,1),a:0,w:big?0:rnd(4,9),ax:vz/sp,az:-vx/sp,big,t:0};World.dyn.push(p);
  if(p.key==='lamp'||p.key==='mast')p.lampOff=true;attach(p,false)}
const _zero=new THREE.Matrix4().makeScale(0,0,0);
function attach(p,on){if(p.att)for(const[m,q,mt]of p.att){m.setMatrixAt(q,on?mt:_zero);m.instanceMatrix.needsUpdate=true}}
const _q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_ax=V3(0,0,0),_mm=new THREE.Matrix4(),_v1=V3(0,0,0),_s1=V3(1,1,1);
function updateProps(dt,px,pz){for(let k=World.dyn.length-1;k>=0;k--){const p=World.dyn[k],s=p.s;s.t+=dt;
    if(s.t>40&&dist2(p.x,p.z,px,pz)>90){p.down=false;p.col.on=true;p.lampOff=false;attach(p,true);p.mesh.setMatrixAt(p.idx,p.m0);p.mesh.instanceMatrix.needsUpdate=true;World.dyn.splice(k,1);continue}
    if(s.rest)continue;const g=groundY(s.x,s.z);
    if(s.big){s.w+=dt*(1.2+s.a*3);s.a+=s.w*dt;if(s.a>1.5){s.a=1.5;s.rest=true}}
    else{s.vy-=14*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.a+=s.w*dt;if(s.y<g){s.y=g+.02;s.vy=Math.abs(s.vy)*.35;s.vx*=.6;s.vz*=.6;s.w*=.6;if(Math.hypot(s.vx,s.vz)<.4&&s.vy<.6){s.rest=true;s.a=PI/2;s.y=g+.25}}}
    _ax.set(s.ax,0,s.az);_q1.setFromAxisAngle(_ax,s.a);_q2.setFromAxisAngle(_v1.set(0,1,0),p.yaw);_q1.multiply(_q2);_mm.compose(_v1.set(s.x,s.y,s.z),_q1,_s1);p.mesh.setMatrixAt(p.idx,_mm);p.mesh.instanceMatrix.needsUpdate=true}}
