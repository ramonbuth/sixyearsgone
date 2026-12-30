'use strict';
// ---------- Flüssiges Bild auf jedem Gerät ----------
// Misst laufend die Bildzeit und stellt die Technik so ein, dass das Spiel flüssig bleibt und trotzdem so gut aussieht, wie das Gerät es schafft.
// Stufe: -1 = Reserve wird genutzt, 0 = volle Einstellung, danach wird schrittweise an dem gespart, was man am wenigsten sieht.
const STUFEN={'-1':{f:1.3,spar:0,sch:1},0:{f:1,spar:0,sch:2},1:{f:.9,spar:0,sch:2},2:{f:.82,spar:0,sch:2},3:{f:.76,spar:1,sch:2},4:{f:.72,spar:2,sch:2},5:{f:.66,spar:2,sch:3,sicht:.95},6:{f:.6,spar:2,sch:3,sicht:.85,eco:1},7:{f:.54,spar:2,sch:4,sicht:.78,eco:1}};
const Tempo={s:0,an:true,ms:16.7,L:[],ruhe:4,gut:0,sperre:0,wart:25,ab:null,ziel:19.6,neu:null,fps:60,eco:0,sicht:1,sch:2,
  init(){this.an=SET.auto!==false;const m=Store.get('tempo',null);if(this.an){SET.q=IS_TOUCH?'mittel':'hoch';if(m&&['mittel','hoch'].includes(m.q)&&m.s>=-1&&m.s<=7){SET.q=m.q;this.s=Math.max(-1,m.s|0)}}},
  max(){return SET.q==='niedrig'?1:SET.q==='mittel'?1.5:2},
  pr(){const f=STUFEN[this.s].f;return clamp(Math.min(devicePixelRatio||1,this.max()*Math.max(1,f))*Math.min(1,f),Math.min(.72,devicePixelRatio||1),2)},
  // nach jedem Wechsel der Grafikstufe
  setz(){const S=STUFEN[this.s];Gfx.spar=S.spar;this.sch=S.sch===2&&SET.q==='hoch'?1:S.sch;this.sicht=S.sicht||1;this.eco=S.eco||0;G.pr=this.pr();G.renderer.setPixelRatio(G.pr);G.resize()},
  wechsel(s,q){this.neu={s:clamp(s,-1,7),q}},
  // direkt vor dem nächsten Bild, damit nichts aufblitzt
  vorher(){const n=this.neu;if(!n)return;this.neu=null;this.s=n.s;if(n.q&&n.q!==SET.q)G.quality(n.q);else this.setz();this.L.length=0;this.ruhe=.7;if(this.an)Store.set('tempo',{q:SET.q,s:this.s})},
  bild(raw){if(document.hidden||raw>.24){this.ruhe=Math.max(this.ruhe,1.2);this.L.length=0;return}if(this.ruhe>0){this.ruhe-=raw;return}this.L.push(raw*1000);if(this.L.length<48)return;const L=this.L.sort((a,b)=>a-b),n=L.length,m=L.slice(0,n-4).reduce((a,b)=>a+b,0)/(n-4),med=L[n>>1],eng=L[n-8]-L[6]<4;this.L=[];this.ms=m;this.fps=1000/m;
    const e=$('qfps');if(e)e.textContent=this.an?'Automatisch, '+Math.round(this.fps)+' Bilder pro Sekunde':Math.round(this.fps)+' Bilder pro Sekunde';if(!this.an||G.state==='title'||G.show)return;const now=performance.now()/1000;
    if(m>this.ziel){this.gut=0;if(this.probe&&now-this.probe<14){this.probe=0;this.wart=Math.min(240,this.wart*2.2);this.sperre=now+this.wart;return this.wechsel(this.s+1,this.s>=0&&this.vonQ?this.vonQ:undefined)}
      // Hat das Sparen bisher nichts gebracht, liegt es nicht am Bild: zurück und dafür weniger Betrieb auf der Straße
      if(this.ab&&this.s-this.ab.s>=3&&m>this.ab.ms*.92&&this.ab.q===SET.q){const s=this.ab.s;this.ab=null;if(eng&&Math.abs(med-33.3)<2.2){this.ziel=36;this.sperre=now+1e6}else{this.ziel=Math.max(this.ziel,m*1.12);this.sperre=now+60;this.cpu=1}return this.wechsel(s)}
      if(!this.ab||this.ab.q!==SET.q)this.ab={s:this.s,ms:m,q:SET.q};
      if(SET.q==='hoch'&&this.s>=3){this.ab=null;return this.wechsel(1,'mittel')}if(this.s<7)this.wechsel(this.s+(m>42?3:m>28?2:1));return}
    this.ab=null;if(this.probe&&now-this.probe>=14){this.probe=0;this.wart=Math.max(20,this.wart*.7)}
    if(m<17.6||m<this.ziel*.88){this.gut+=m*48/1000;if(this.gut>9&&now>this.sperre&&!this.probe&&this.s>-1&&(this.s>0||(devicePixelRatio||1)>this.max()*1.05)){this.gut=0;this.probe=now;this.wechsel(this.s-1)}}else this.gut=0},
  // Schatten in der Nähe müssen nicht in jedem Bild neu gezeichnet werden
  schatten(){const s=World.sun.shadow;s.autoUpdate=false;if(G.show||G.state==='film'||!IS_TOUCH&&this.s<5&&Player.car&&Player.car.speed>2||G.frame%this.sch===0||this.lz!==G.state){s.needsUpdate=true;this.lz=G.state}},
  menge(){return this.cpu||this.eco?.7:1}
};
