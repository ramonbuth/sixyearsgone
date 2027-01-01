'use strict';
// ---------- Die Insel: Orte, Reviere, Häuser zum Kaufen, Betriebe ----------
const LOT=CASDAT.lot,ORT=Object.fromEntries(CASDAT.orte.map(t=>[t[0],{key:t[0],name:t[1],x:t[2],z:t[3],r:t[4]}]));
REVIERE.splice(0,REVIERE.length,
 ['city','Mimosa City',-1500,2580,105,'bell'],['glas','Glasviertel',-1640,2500,85,'bell'],['oper','Opernring',-1390,2660,85,'kobra'],['sued','Südkai',-1470,2790,80,'kohle'],
 ['zeche','Zechenring',-2080,1735,95,'kohle'],['huette','Hüttenviertel',-2200,1840,80,'geier'],['brauer','Brauereiviertel',-1480,1960,80,'geier'],['kirmes','Kirmesplatz',-1230,1880,75,'kobra'],
 ['strand','Strandpromenade',-2700,2600,105,'kobra'],['palmen','Palmenviertel',-2560,2470,85,'bell'],['boxen','Boxengasse',-800,2500,100,'geier'],['turbo','Turboviertel',-690,2580,80,'kobra'],
 ['kai','Hafenkai',-690,1770,95,'kohle'],['fichte','Fichtenau',-2650,1960,100,'geier'],['nord','Nordlicht',-1580,1560,95,'kohle'],
 ['chrom','Chromviertel',-1400,3440,95,'kobra'],['laser','Laserkante',-1240,3560,85,'kohle'],['gletscher','Gletscherviertel',-2560,3420,105,'geier'],['saloon','Saloonviertel',-745,3470,105,'bell']);
HAEUSER.splice(0,HAEUSER.length,[-1390,1800,'Zimmer über dem Markt',14000,0],[-2050,1790,'Zechenhaus ErhardoTown',26000,1],[-2610,1990,'Berghütte Fichtenau',38000,1],[-1600,1600,'Kapitänshaus Nordlicht',44000,1],[-1180,1960,'Altbau Hopfengasse',52000,1],[-720,1830,'Hafenloft Port Ramon',68000,2],[-820,2440,'Boxen-Apartment',74000,1],[-2700,2500,'Strandhaus Sarahville',125000,2],[-1560,2660,'Stadtwohnung Lichtweg',98000,1],[-1380,2520,'Loft am Opernring',165000,2],[-1500,2640,'Penthouse Mimosa',420000,3],[-2560,2620,'Villa Koralle',310000,3],[-1330,3400,'Kapsel in Neonopolis',88000,1],[-1250,3500,'Neon-Penthouse',360000,3],[-2480,3380,'Schneehütte Frostingen',54000,1],[-760,3440,'Ranch Staubloch',62000,1],[-1950,3540,'Ziegenstall mit Herz',39000,0]);
BETRIEBE.splice(0,BETRIEBE.length,['bude','Trinkhalle am Markt',9000,-1380,1836,'Bier, Brause, Bunte Tüte'],['pommes','Pommes Schranke',21000,-1335,1790,'Rot-weiß, immer frisch'],['wasch','Autowäsche Glanzloch',26000,-860,2540,'Schaum und Trinkgeld'],['fisch','Fischhalle Kai 7',36000,-660,1820,'Frisch vom Kutter'],['surf','Surfschule Sarah',42000,-2720,2560,'Bretter, Wachs, Sonnenbrand'],['zechenbar','Kneipe Letzte Schicht',38000,-2060,1700,'Pils, Korn und Knobeln'],['taxi','Funktaxi Mimosa',58000,-1600,2560,'Sechs Wagen, rund um die Uhr'],['riesen','Kirmes am Markt',95000,-1250,1921,'Riesenrad und zehn Buden'],['tuning','Tuning Turbo',115000,-740,2440,'Lauter, tiefer, breiter'],['disco','Disco Turbo',150000,LOT.disco[0]+40,LOT.disco[1],'Voll bis zum Morgengrauen'],['studio','Radio Welle Rafaela',185000,-1440,2560,'Hits, Klatsch und Verkehr']);
const Insel={
  door(x,z,f=()=>1){return World.doors.filter(d=>f(d)&&!d.nm&&!d.sale&&!d.hq).sort((a,b)=>dist2(a.x,a.z,x,z)-dist2(b.x,b.z,x,z))[0]},
  // nach dem Bau: nur Türen der Insel behalten, Läden und Plätze neu verteilen
  nach(){const D=World.doors;for(let k=D.length-1;k>=0;k--)if(D[k].z<1350)D.splice(k,1);
    for(const k in PLACES)if(!['garage','lack','schrott','waffen','autohaus','klinik','wache','kiosk1','kiosk2','kiosk3','casino'].includes(k))delete PLACES[k];
    const laden=(k,o,re)=>{const L=D.filter(d=>dist2(d.x,d.z,ORT[o].x,ORT[o].z)<ORT[o].r+30&&re.test(d.nm||'')&&!d.pl),d=L.sort((a,b)=>dist2(a.x,a.z,ORT[o].x,ORT[o].z)-dist2(b.x,b.z,ORT[o].x,ORT[o].z))[0]||this.door(ORT[o].x,ORT[o].z);if(!d)return;d.pl=1;d.nm=d.nm||'LADEN';Object.assign(PLACES[k],{x:d.x+Math.sin(d.yaw)*.3,z:d.z+Math.cos(d.yaw)*.3,yaw:d.yaw,ox:d.x+Math.sin(d.yaw)*7,oz:d.z+Math.cos(d.yaw)*7});const i=D.indexOf(d);if(k!=='x')D.splice(i,1)};
    laden('waffen','mimo',/OPTIK|MODE|GALERIE|BANK/);laden('kiosk1','brau',/KIOSK|LADEN|BLUMEN/);laden('kiosk2','sara',/KIOSK|SURF|MODE/);laden('kiosk3','port',/KIOSK|LADEN|IMBISS/);
    Object.assign(PLACES.waffen,{label:'Eisenwaren Otero'});PLACES.kiosk1.label='Spätkauf BrauseDorf';PLACES.kiosk2.label='Spätkauf Sarahville';PLACES.kiosk3.label='Spätkauf Port Ramon';
    const bay=(k,x,z,yaw,l)=>{const s=Math.sin(yaw),c=Math.cos(yaw);Object.assign(PLACES[k],{kind:'bay',label:l,x:x+s*3,z:z+c*3,yaw,ix:x,iz:z,sx:x+s*8,sz:z+c*8,ox:x+s*13,oz:z+c*13})};
    {const[x,z,a,b,y]=LOT.autohaus;Object.assign(PLACES.autohaus,{kind:'zone',label:'LuKas Autohaus',x,z,yaw:y,ax:x+Math.sin(y)*(b+13),az:z+Math.cos(y)*(b+13)});bay('lack',x+Math.cos(y)*(a-5),z-Math.sin(y)*(a-5),y,'Werkstatt LuKasville')}
    {const[x,z]=LOT.hafen;bay('schrott',x-40,z+50,PI/2,'Schrott-Kai')}
    this.garage(0);
    {const[x,z,a,b,y]=LOT.klinik;Object.assign(PLACES.klinik,{kind:'zone',label:'Klinik Mimosa',x,z,yaw:y,ox:x+Math.sin(y)*(b+5),oz:z+Math.cos(y)*(b+5)})}
    {const[x,z,a,b,y]=LOT.casino;PLACES.casino=Object.assign({blip:'C',bc:'#ffc040'},{kind:'zone',label:'Casino Royal',x,z,yaw:y,ox:x+Math.sin(y)*(b+5),oz:z+Math.cos(y)*(b+5)})}
    {const p=LOT.polizei,s=Math.sin(p[4]),c=Math.cos(p[4]);Object.assign(PLACES.wache,{kind:'zone',x:p[0],z:p[1],yaw:p[4],ox:p[0]+s*12,oz:p[1]+c*12})}
    // Dächer der zwei höchsten Türme sind mit dem Aufzug erreichbar
    ROOFS.length=0;const H=CAS.HA.filter(h=>h.typ===2&&h.fl>16&&!h.weg).sort((a,b)=>b.fl-a.fl).slice(0,2);H.forEach((h,k)=>{h.o.h=.5+h.fl*3.05+.06;const r=Math.min(...h.E.map(e=>Math.abs((e.mx-h.cx)*e.nx+(e.mz-h.cz)*e.nz)))*.86,y=h.o.h;ROOFS.push({name:k?'Meridian':'Mimosa Tower',x0:h.cx-r,z0:h.cz-r,x1:h.cx+r,z1:h.cz+r,h:.5+h.fl*3.05+.06,ex:h.cx-r+1.6,ez:h.cz-r+1.6,hx:h.cx,hz:h.cz,haus:h})})},
  // Garage am eigenen Grundstück (Platz n in Sonnenhang)
  platz(n){const x=LOT.heim[0]-LOT.heim[2]+20+(n%6)*37,s=n<6?-1:1;return{x,z:LOT.heim[1]+s*26,yaw:n<6?0:PI,n}},
  garage(n){const p=this.platz(n),s=Math.sin(p.yaw),c=Math.cos(p.yaw),x=p.x+11*c,z=p.z-11*s;Object.assign(PLACES.garage,{kind:'bay',label:'Deine Garage',x:x+s*8,z:z+c*8,yaw:p.yaw,ix:x+s*1,iz:z+c*1,sx:x+s*13,sz:z+c*13,ox:x+s*18,oz:z+c*18});this.nr=n;
    if(typeof CONT!=='undefined')for(const k of['marisol'])if(CONT[k]&&CONT[k].place)Object.assign(CONT[k],{x:p.x-5*c+s*10,z:p.z+5*s+c*10,yaw:p.yaw})}};
{const bw=buildWorld;buildWorld=function(s){bw(s);Insel.nach()}}
