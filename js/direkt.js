'use strict';
// ---------- Spielen ohne Konto: Handys verbinden sich direkt, ein kleiner Vermittler bringt sie zusammen ----------
const Direkt={
  ice:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],
  MAX:10,
  // Offene Stadt: ohne Code hinein. Ist eine Stadt voll, geht es in der nächsten weiter.
  async offen(){for(let n=1;n<=30;n++){const r=await this.raum('~stadt-'+n,true);if(r===null)return null;if(r){r.stadt=n;return r}}return null},
  async raum(code,offen){const K=window.SYG;if(!K)return null;const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('sixyearsgone:'+code)),topic='realtime:syg-'+[...new Uint8Array(h)].slice(0,16).map(b=>b.toString(16).padStart(2,'0')).join('');
    const id='p'+[...crypto.getRandomValues(new Uint8Array(8))].map(b=>b.toString(16).padStart(2,'0')).join(''),L=new Map();let ws=null,ref=0,cb=null,me={},an=false,zu=false,vT=1000,umT=0,fertig=null,voll=false,neuB=Date.now();const uhren=[];const bereit=new Promise(r=>fertig=r);
    const alle=()=>[{peer:id,sameTab:true,kind:'viewer',presence:me},...[...L.values()].filter(p=>p.presence).map(p=>({peer:p.id,sameTab:false,kind:'viewer',presence:p.presence}))];
    const melde=weg=>cb&&cb({peers:alle(),left:weg?[{peer:weg}]:[]});
    const roh=(t,e,p)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({topic:t,event:e,payload:p,ref:String(++ref)}))};
    const ruf=d=>roh(topic,'broadcast',{type:'broadcast',event:'s',payload:{...d,von:id}});
    const weg=p=>{if(!L.has(p.id))return;L.delete(p.id);clearTimeout(p.uhr);try{p.pc&&p.pc.close()}catch(e){}melde(p.id)};
    const hoer=(p,s)=>{if(typeof s!=='string'||s.length>30000)return;try{const d=JSON.parse(s);if(d&&typeof d==='object'){if(typeof d._v==='string'){if(p.offen)leite(p,d,s);return}if(p.offen||d._o)p.o=Array.isArray(d._o)?d._o.slice(0,12):[];p.presence=d;p.t=Date.now();melde()}}catch(e){}};
    // Zwei Handys finden sich nicht direkt? Dann reicht ein dritter Spieler die Daten weiter.
    const leite=(p,d,s)=>{if(typeof d.d!=='string')return;if(d._v===id){let q=typeof d._a==='string'&&L.get(d._a);if(q&&!q.offen){q.um=true;q.via=p.id;q.vT=Date.now();hoer(q,d.d)}}else if(d._a===p.id){const q=L.get(d._v);if(q&&q.offen&&q.dc.readyState==='open'&&q.dc.bufferedAmount<20000)try{q.dc.send(s)}catch(e){}}};
    const helfer=p=>{for(const q of L.values())if(q!==p&&q.offen&&q.dc.readyState==='open'&&q.o&&q.o.includes(p.id))return q;return null};
    const kanal=(p,dc)=>{p.dc=dc;dc.onopen=()=>{p.offen=true;p.um=false;clearTimeout(p.uhr);try{dc.send(JSON.stringify(me))}catch(e){}};dc.onmessage=e=>hoer(p,e.data);dc.onclose=()=>{p.offen=false}};
    const neu=p=>{if(p.pc){try{p.pc.close()}catch(e){}}p.offen=false;if(!window.RTCPeerConnection){p.um=true;return null}const pc=p.pc=new RTCPeerConnection({iceServers:this.ice});pc.onconnectionstatechange=()=>{if(p.pc!==pc)return;if(pc.connectionState==='failed'||pc.connectionState==='closed'){p.offen=false;p.um=true}};pc.ondatachannel=e=>kanal(p,e.channel);return pc};
    const gesammelt=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
    const biete=async p=>{const pc=neu(p);if(!pc)return;kanal(p,pc.createDataChannel('z',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());await gesammelt(pc);if(p.pc===pc)ruf({a:'angebot',an:p.id,sdp:pc.localDescription.sdp})};
    // kommt keine direkte Verbindung zustande, laufen die Daten sparsam über den Vermittler
    const wache=p=>{clearTimeout(p.uhr);p.uhr=setTimeout(()=>{if(p.offen||!L.has(p.id))return;if(p.n++<1&&id<p.id){biete(p).catch(()=>{});wache(p)}else p.um=true},9000)};
    const kenn=von=>{let p=L.get(von);if(!p){if(L.size>=this.MAX-1)return null;p={id:von,n:0,t:Date.now(),presence:null};L.set(von,p);if(id<von)biete(p).catch(()=>{p.um=true});wache(p)}return p};
    const post=async d=>{if(!d||typeof d.von!=='string'||!/^p[0-9a-f]{16}$/.test(d.von)||d.von===id||d.an&&d.an!==id)return;
      if(zu)return;if(d.a==='hallo'){const alt=L.get(d.von);if(alt&&!alt.offen)weg(alt);if(!L.has(d.von)&&L.size>=this.MAX-1){for(const p of[...L.values()])if(Date.now()-p.t>16000)weg(p);if(L.size>=this.MAX-1){setTimeout(()=>{if(!zu)ruf({a:'voll',an:d.von})},Math.random()*500);return}}const neu2=!L.has(d.von),w=()=>{if(zu)return;if(neu2&&id>d.von)ruf({a:'da',an:d.von});kenn(d.von)};if(L.size>2)setTimeout(w,Math.random()*Math.min(2500,L.size*260));else w()}
      else if(d.a==='voll'){if(offen&&!voll&&Date.now()-neuB<7000){voll=true;schluss();if(stand)stand('voll')}}else if(d.a==='da')kenn(d.von);
      else if(d.a==='angebot'&&typeof d.sdp==='string'){const p=kenn(d.von);if(!p)return;const pc=neu(p);if(!pc)return;await pc.setRemoteDescription({type:'offer',sdp:d.sdp});await pc.setLocalDescription(await pc.createAnswer());await gesammelt(pc);if(p.pc===pc)ruf({a:'antwort',an:p.id,sdp:pc.localDescription.sdp})}
      else if(d.a==='antwort'&&typeof d.sdp==='string'){const p=L.get(d.von);if(p&&p.pc&&p.pc.signalingState==='have-local-offer')await p.pc.setRemoteDescription({type:'answer',sdp:d.sdp})}
      else if(d.a==='z'){const p=kenn(d.von);if(p){if(!p.offen)p.um=true;hoer(p,d.d)}}else if(d.a==='weg'){const p=L.get(d.von);if(p)weg(p)}};
    const auf=()=>{if(zu)return;ws=new WebSocket(K.url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(K.key)+'&vsn=1.0.0');ws.onopen=()=>roh(topic,'phx_join',{config:{broadcast:{self:false,ack:false},presence:{key:''},private:false}});
      ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.topic!==topic)return;if(m.event==='phx_reply'&&!an&&m.payload){if(m.payload.status==='ok'){an=true;vT=1000;fertig(true);ruf({a:'hallo'})}else fertig(false)}else if(m.event==='broadcast'&&m.payload&&m.payload.payload)post(m.payload.payload).catch(()=>{})};
      ws.onclose=()=>{an=false;fertig(false);if(!zu){setTimeout(auf,vT);vT=Math.min(15000,vT*2)}}};
    let stand=null;const schluss=()=>{if(zu)return;ruf({a:'weg'});zu=true;for(const u of uhren)clearInterval(u);for(const p of L.values()){clearTimeout(p.uhr);try{p.pc&&p.pc.close()}catch(e){}}L.clear();const w=ws;setTimeout(()=>{try{w.close()}catch(e){}},300)};
    auf();uhren.push(setInterval(()=>roh('phoenix','heartbeat',{}),25000));uhren.push(setInterval(()=>{for(const p of[...L.values()]){if(p.offen&&Date.now()-p.t>25000||!p.offen&&Date.now()-p.t>40000)weg(p)}if(an&&!L.size)ruf({a:'hallo'})},10000));addEventListener('pagehide',()=>{if(!zu)ruf({a:'weg'})});
    // im Hintergrund bleibt die Leitung mit einem Lebenszeichen offen
    uhren.push(setInterval(()=>{if(document.hidden)for(const p of L.values())if(p.offen)try{p.dc.send(JSON.stringify(me))}catch(e){}},5000));
    if(!await bereit){zu=true;try{ws.close()}catch(e){}return null}
    // offene Stadt: kurz abwarten, ob jemand „voll“ meldet
    if(offen){const r=await new Promise(f=>{stand=f;setTimeout(()=>f('frei'),1900)});stand=null;if(r==='voll')return false}
    return{id,L,offen:!!offen,fern:null,schluss,presence(d){me={...me,...d,_o:[...L.values()].filter(p=>p.offen).map(p=>p.id)};const s=JSON.stringify(me),n=Date.now();let um=false,k=null;const kurz=()=>k||(k=JSON.stringify({...me,w:me.w?[me.w[0],[],[],me.w[3],me.w[4]]:null}));
      for(const p of L.values()){const weit=this.fern&&this.fern(p.id);if(weit&&n-(p.sT||0)<450)continue;const x=weit?kurz():s;if(p.offen&&p.dc.readyState==='open'){p.sT=n;if(p.dc.bufferedAmount<40000)try{p.dc.send(x)}catch(e){}}else{const h=helfer(p);if(h){if(n-(p.sT||0)<95)continue;p.sT=n;if(h.dc.bufferedAmount<30000)try{h.dc.send(JSON.stringify({_v:p.id,_a:id,d:x}))}catch(e){}}else if(p.um)um=true}}
      // über den Vermittler nur sparsam: je mehr Spieler, desto seltener
      const N=L.size+1;if(um&&n-umT>Math.min(4000,62*N*N)){umT=n;ruf({a:'z',d:s})}return Promise.resolve()},onPeers(f){cb=f;setTimeout(()=>melde(),0)},connected:()=>an}}
};
// ---------- Spielstand übertragen ----------
const Umzug={code(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('neonkueste.')&&k!=='neonkueste.set')o[k.slice(11)]=localStorage.getItem(k)}return'SYG1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o))))},
  lesen(t){t=t.replace(/\s/g,'');if(!t.startsWith('SYG1.'))return false;let o;try{o=JSON.parse(decodeURIComponent(escape(atob(t.slice(5)))))}catch(e){return false}if(!o||typeof o!=='object'||!o.save)return false;for(const k in o){if(!/^[a-zA-Z0-9]{1,24}$/.test(k)||typeof o[k]!=='string'||o[k].length>200000)return false;try{JSON.parse(o[k])}catch(e){return false}}for(const k in o)localStorage.setItem('neonkueste.'+k,o[k]);return true},
  init(){const S=$('stand'),T=$('stext'),I=$('sinfo');$('sauf').onclick=()=>{G.started&&G.save();let c='';try{c=this.code()}catch(e){}T.value=c;I.textContent='Kopiere diesen Code und füge ihn dort ein, wo du weiterspielen willst. Zum Einlesen: Text löschen, fremden Code einfügen, „Einlesen“ tippen.';S.classList.add('on')};$('szu').onclick=()=>S.classList.remove('on');
    $('skop').onclick=async()=>{T.select();let ok=false;try{await navigator.clipboard.writeText(T.value);ok=true}catch(e){try{ok=document.execCommand('copy')}catch(x){}}I.textContent=ok?'Kopiert.':'Markiert. Halte den Text gedrückt und wähl „Kopieren“.'};
    $('sein').onclick=()=>{if(this.lesen(T.value)){I.textContent='Eingelesen. Das Spiel lädt neu …';G.started=false;G.save=()=>{};setTimeout(()=>location.reload(),900)}else I.textContent='Das ist kein gültiger Spielstand-Code.'}}};
