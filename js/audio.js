'use strict';
// ---------- Alle Klänge entstehen hier im Code, keine Audiodateien ----------
const Snd={ac:null,ok:false,station:0,stations:[['Radio Aus'],['KOHLE FM · Rap'],['NEON 86 · Dance'],['ZECHE ROCK · Rock'],['FEIERABEND · Gitarre'],['MEIN HANDY · deine Musik'],['HOCHOFEN · Metal'],['POTTPOP · Deutschpop'],['HERZBLATT · Schlager'],['WELLE 86 · Synthwave'],['MANGO FM · Latin Groove'],['NACHTFALTER · Dream Pop']],
  init(){if(this.ac){if(this.ac.state==='suspended')this.ac.resume().catch(()=>{});return}
    try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const ac=this.ac=new A();ac.resume&&ac.resume().catch(()=>{});
      const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.connect(ac.destination);this.master=ac.createGain();this.master.connect(comp);this.sfx=ac.createGain();this.sfx.connect(this.master);this.mus=ac.createGain();this.mus.connect(this.master);
      const n=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=n.getChannelData(0);let b=0;for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=n;const br=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),e=br.getChannelData(0);for(let i=0;i<e.length;i++){b=(b+.02*(Math.random()*2-1))/1.02;e[i]=b*3.2}this.brown=br;
      // Hall fürs Radio
      const ir=ac.createBuffer(2,ac.sampleRate*1.6,ac.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,2.6)}this.verb=ac.createConvolver();this.verb.buffer=ir;const vg=ac.createGain();vg.gain.value=.35;this.verb.connect(vg);vg.connect(this.mus);
      // Dauerquellen
      const loop=(buf,type,f,q)=>{const s=ac.createBufferSource();s.buffer=buf;s.loop=true;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q||.7;const g=ac.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(this.sfx);s.start();return{f:fl,g}};
      this.sea=loop(this.brown,'lowpass',520);this.rainG=loop(this.noise,'highpass',2600,.5);this.city=loop(this.brown,'lowpass',190);this.wind=loop(this.noise,'bandpass',900,.4);this.tyre=loop(this.noise,'bandpass',1150,5);this.tyre2=loop(this.noise,'bandpass',760,8);this.roll=loop(this.brown,'lowpass',340);this.rotor=loop(this.brown,'lowpass',260);
      const lfo=ac.createOscillator(),lg=ac.createGain();lfo.type='square';lfo.frequency.value=13;lg.gain.value=0;this.rotL=lg;lfo.connect(lg);lg.connect(this.rotor.g.gain);lfo.start();
      // Motor: vier Schwingungen, Verzerrung, Filter
      const eg=this.eg=ac.createGain();eg.gain.value=0;const ef=this.ef=ac.createBiquadFilter();ef.type='lowpass';ef.frequency.value=600;ef.Q.value=1.2;const ws=ac.createWaveShaper(),cv=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;cv[i]=Math.tanh(x*2.6)}ws.curve=cv;const pre=ac.createGain();pre.gain.value=.34;pre.connect(ws);ws.connect(ef);ef.connect(eg);eg.connect(this.sfx);
      this.eo=[[.5,'sawtooth',.5],[1,'sawtooth',.42],[1.5,'triangle',.4],[2.01,'square',.12]].map(([r,t,v])=>{const o=ac.createOscillator();o.type=t;const g=ac.createGain();g.gain.value=v;o.connect(g);g.connect(pre);o.start();return[o,r]});
      // Sirene & Hupe
      const so=this.so=ac.createOscillator();so.type='sawtooth';const sf=ac.createBiquadFilter();sf.type='bandpass';sf.frequency.value=1100;sf.Q.value=.8;this.sg=ac.createGain();this.sg.gain.value=0;so.connect(sf);sf.connect(this.sg);this.sg.connect(this.sfx);so.start();
      this.hg=ac.createGain();this.hg.gain.value=0;for(const f of[392,494]){const o=ac.createOscillator();o.type='square';o.frequency.value=f;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1800;o.connect(lp);lp.connect(this.hg);o.start()}this.hg.connect(this.sfx);
      this.volume();this.ok=true;this.nt=ac.currentTime+.1;this.st=0;
    }catch(e){this.ok=false}},
  volume(){if(!this.ac)return;this.master.gain.value=SET.vol;this.mus.gain.value=SET.music*.55},
  to(p,v,k=.06){p.setTargetAtTime(v,this.ac.currentTime,k)},
  burst(o){if(!this.ok)return;const a=this.ac,t=a.currentTime+(o.d||0),s=a.createBufferSource();s.buffer=o.brown?this.brown:this.noise;const f=a.createBiquadFilter();f.type=o.t||'lowpass';f.frequency.setValueAtTime(o.f,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.l);f.Q.value=o.q||.8;const g=a.createGain();g.gain.setValueAtTime(Math.max(.0001,o.v),t);g.gain.exponentialRampToValueAtTime(.0008,t+o.l);s.connect(f);f.connect(g);g.connect(o.out||this.sfx);s.start(t,Math.random()*1.2,o.l+.05)},
  tone(o){if(!this.ok)return;const a=this.ac,t=(o.at||a.currentTime)+(o.d||0),s=a.createOscillator();s.type=o.t||'sine';s.frequency.setValueAtTime(o.f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+o.l);const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0008,t+o.l);let q=s;if(o.lp){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(o.lp,t);if(o.lp2)f.frequency.exponentialRampToValueAtTime(o.lp2,t+o.l);f.Q.value=o.lq||1;q.connect(f);q=f}q.connect(g);g.connect(o.out||this.sfx);if(o.rev)g.connect(this.verb);s.start(t);s.stop(t+o.l+.05)},
  vol(x,z,r=70){const p=G.cam;return clamp(1-dist2(x,z,p.position.x,p.position.z)/r,0,1)**1.6},
  play(k,x,z,amt=1){if(!this.ok)return;const v=x===undefined?1:this.vol(x,z,/^(boom|pistol|shotgun|smg|magnum|rifle|sniper|rocket)$/.test(k)?140:60);if(!(v>=.01))return;const b=o=>{o.v*=v;this.burst(o)},t=o=>{o.v*=v;this.tone(o)};if(this.verb&&!G.inside&&/^(boom|pistol|shotgun|smg|magnum|rifle|sniper|rocket)$/.test(k)&&(this.vz||0)<this.ac.currentTime){this.vz=this.ac.currentTime+(k==='smg'||k==='rifle'?.16:.05);this.burst({brown:1,f:1500,f2:200,v:.55*v,l:.5,out:this.verb});this.burst({f:2600,f2:500,v:.16*v,l:.22,d:.17,out:this.verb})}
    switch(k){
      case'knall':b({t:'lowpass',f:2200,f2:180,v:.5,l:.09});b({brown:1,f:900,f2:90,v:.5,l:.16});if(Math.random()<.6)b({f:1800,f2:200,v:.35,l:.07,d:.11});break;
      case'step':b({f:480+rnd(200),v:.1*amt,l:.07,brown:0});break;
      case'swing':b({t:'bandpass',f:900,f2:300,v:.22,l:.16,q:1.4});break;
      case'punch':b({f:900,f2:160,v:.8,l:.13});t({f:130,f2:50,v:.6,l:.14});break;
      case'pistol':b({f:5200,f2:420,v:.95,l:.2});t({t:'square',f:240,f2:55,v:.4,l:.09});b({brown:1,f:900,f2:120,v:.7,l:.5});break;
      case'smg':b({f:4200,f2:600,v:.6,l:.11});t({t:'square',f:300,f2:80,v:.25,l:.05});break;
      case'shotgun':b({f:3200,f2:200,v:1.2,l:.34});t({f:110,f2:34,v:.8,l:.25});b({t:'highpass',f:2400,v:.12,l:.05,d:.42});b({t:'highpass',f:2000,v:.14,l:.06,d:.56});break;
      case'magnum':b({f:4200,f2:260,v:1.25,l:.3});t({t:'square',f:170,f2:40,v:.55,l:.14});b({brown:1,f:800,f2:70,v:1.1,l:.8});break;
      case'rifle':b({f:5600,f2:500,v:.85,l:.13});t({t:'square',f:210,f2:60,v:.35,l:.06});b({brown:1,f:1000,f2:120,v:.6,l:.35});break;
      case'sniper':b({f:6500,f2:300,v:1.4,l:.3});t({f:120,f2:30,v:.8,l:.25});b({brown:1,f:1200,f2:60,v:1.4,l:1.5});b({t:'highpass',f:2400,v:.13,l:.05,d:.5});b({t:'highpass',f:2000,v:.14,l:.06,d:.66});break;
      case'rocket':b({t:'bandpass',f:700,f2:2600,q:.8,v:1.1,l:.9});b({brown:1,f:900,f2:120,v:1.3,l:1.1});break;
      case'granate':case'schlaeger':break;
      case'zisch':b({t:'bandpass',f:5200,f2:1500,q:3.5,v:.5,l:.13});break;
      case'huelse':t({t:'triangle',f:rnd(3600,4600),v:.035,l:.09});t({t:'triangle',f:rnd(4200,5200),v:.025,l:.07,d:.09});break;
      case'holz':b({t:'bandpass',f:1100,f2:500,q:3,v:.7,l:.09});break;
      case'treff':t({t:'square',f:1500,f2:1100,v:.07,l:.05,lp:4000});break;
      case'aus':t({t:'triangle',f:900,f2:300,v:.24,l:.16});t({t:'square',f:1700,v:.05,l:.05,lp:4000});break;
      case'click':b({t:'highpass',f:3000,v:.2,l:.03});break;case'reload':b({t:'highpass',f:2600,v:.22,l:.04});b({t:'bandpass',f:1500,v:.3,l:.06,d:.35});b({t:'highpass',f:2600,v:.25,l:.04,d:.62});break;
      case'ric':t({f:2400+rnd(900),f2:700,v:.07,l:.2});b({t:'highpass',f:3500,v:.14,l:.05});break;
      case'crash':b({f:2600,f2:180,v:.35+amt*.6,l:.25+amt*.35});b({brown:1,f:600,f2:60,v:.7*amt+.2,l:.4});t({f:90,f2:32,v:.6*amt,l:.25});if(amt>.35)for(let i=0;i<5;i++)b({t:'bandpass',f:3200+rnd(3500),q:7,v:.25*amt,l:.1+rnd(.2),d:.03+rnd(.25)});break;
      case'boom':b({brown:1,f:1600,f2:50,v:2.2,l:1.9});b({f:5000,f2:120,v:1,l:.7});t({f:78,f2:22,v:1.2,l:1.1});break;
      case'cash':[1318,1568,2093].forEach((f,i)=>t({t:'triangle',f,v:.16,l:.18,d:i*.06}));break;
      case'buy':[784,1046,1318,1568].forEach((f,i)=>t({t:'square',f,v:.05,l:.14,d:i*.05,lp:3000}));break;
      case'deny':t({t:'square',f:180,v:.1,l:.14,lp:900});t({t:'square',f:140,v:.1,l:.2,d:.13,lp:900});break;
      case'ui':t({t:'triangle',f:880,f2:1320,v:.1,l:.08});break;case'mission':[523,659,784,1046].forEach((f,i)=>t({t:'sawtooth',f,v:.09,l:.5,d:i*.1,lp:2600,lp2:500}));break;
      case'win':[392,523,659,784,1046,1318].forEach((f,i)=>t({t:'sawtooth',f,v:.1,l:i===5?1.1:.3,d:i*.11,lp:3600,lp2:700}));t({t:'triangle',f:130.8,v:.3,l:1.3,d:.55});break;
      case'fail':[392,370,349,311].forEach((f,i)=>t({t:'sawtooth',f,v:.1,l:.5,d:i*.22,lp:1500,lp2:300}));break;
      case'star':t({t:'sawtooth',f:620,f2:930,v:.12,l:.25,lp:2600});t({t:'sawtooth',f:620,f2:930,v:.12,l:.25,d:.2,lp:2600});break;
      case'door':b({f:900,f2:200,v:.4,l:.09});t({f:120,f2:60,v:.3,l:.1});break;case'shift':b({brown:1,f:500,v:.35,l:.06});break;
      case'scream':t({t:'sawtooth',f:rnd(520,820),f2:rnd(300,420),v:.075,l:.42,lp:1900,lq:6,a:.03});break;
      case'grunt':t({t:'sawtooth',f:rnd(150,200),f2:90,v:.14,l:.17,lp:900,lq:4});break;
      case'break':b({t:'highpass',f:1800,v:.3,l:.12});b({f:1200,f2:200,v:.4,l:.16});break;case'splash':b({f:1500,f2:300,v:.7,l:.7});break;
      case'ring':for(let i=0;i<8;i++)t({t:'square',f:i%2?1250:1000,v:.03,l:.05,d:i*.05});break;case'check':t({t:'triangle',f:988,v:.2,l:.12});t({t:'triangle',f:1480,v:.2,l:.25,d:.09});break;
      case'nitro':b({t:'bandpass',f:500,f2:4200,q:1.2,v:.7,l:.8});b({brown:1,f:900,f2:200,v:.9,l:1.6});break;case'near':t({t:'triangle',f:1200,f2:2100,v:.12,l:.14});break;
      case'horn2':t({t:'square',f:rnd(330,430),v:.07,l:.35,a:.02,lp:1600});break}},
  // Gemurmel statt Sprachaufnahme: Silben mit wechselnden Vokalen
  voice(p,text,amt=1){this.hush();if(!this.ok)return;const a=this.ac,g=this.vg=a.createGain();g.gain.value=.5*amt;g.connect(this.sfx);const n=Math.min(46,Math.round(text.length/2.9));let t=.12;const V=[[700,1200],[450,1900],[320,2300],[500,900],[350,800]];for(let i=0;i<n;i++){const f=V[Math.floor(Math.random()*5)],l=rnd(.07,.14),q=a.createOscillator(),e=a.createGain(),at=a.currentTime+t;q.type='sawtooth';const pp=p*(1+.12*Math.sin(i*.7)+rnd(-.05,.05)-(i/n)*.1);q.frequency.setValueAtTime(pp*1.05,at);q.frequency.linearRampToValueAtTime(pp*.94,at+l);e.gain.setValueAtTime(.0001,at);e.gain.linearRampToValueAtTime(.16,at+.02);e.gain.exponentialRampToValueAtTime(.001,at+l);for(const[k,h]of[[0,1],[1,.5]]){const b=a.createBiquadFilter();b.type='bandpass';b.frequency.value=f[k];b.Q.value=6;const w=a.createGain();w.gain.value=h;q.connect(b);b.connect(w);w.connect(e)}e.connect(g);q.start(at);q.stop(at+l+.03);t+=l*.95+(i%7===6?.16:.015)}},
  hush(){if(this.vg&&this.ac){this.vg.gain.setTargetAtTime(0,this.ac.currentTime,.03);this.vg=null}},
  // Synthesizer-Radio
  mt(n){return 440*Math.pow(2,(n-69)/12)},
  schedule(){if(!this.ok)return;const a=this.ac;if(a.currentTime>this.nt+.5)this.nt=a.currentTime+.05;const S=this.playing;while(this.nt<a.currentTime+.18){if(S)this.note(S,this.st,this.nt);const bpm=[0,104,112,84,92][S||1];this.nt+=60/bpm/4;this.st=(this.st+1)%(16*16)}},
  note(S,s,t){const o=this.mus,bar=Math.floor(s/16),q=s%16,k=(v)=>{this.tone({at:t,f:150,f2:44,v,l:.22,out:o})},sn=(v)=>{const d=t-this.ac.currentTime;this.burst({d,t:'bandpass',f:1900,q:.6,v,l:.2,out:o});this.burst({d,t:'bandpass',f:1900,q:.6,v:v*.5,l:.35,out:this.verb});this.tone({at:t,f:210,f2:150,v:v*.4,l:.1,out:o})},hh=(v,l=.04)=>this.burst({d:t-this.ac.currentTime,t:'highpass',f:7800,v,l,out:o});
    if(S===1){const ch=[[45,60,64,69],[41,60,65,69],[48,60,64,67],[43,59,62,67]][Math.floor(bar/1)%4],sec=Math.floor(bar/8)%2;if(q%4===0)k(.75);if(q%8===4)sn(.42);if(q%2===0)hh(q%4===2?.13:.06);
        this.tone({at:t,t:'sawtooth',f:this.mt(ch[0]-12+(q%4===2?12:0)),v:.27,l:.17,lp:900,lp2:180,lq:5,out:o});if(q===0)for(const n of ch.slice(1))this.tone({at:t,t:'sawtooth',f:this.mt(n)*(1+rnd(-.002,.002)),v:.05,l:2.3,a:.25,lp:1700,lp2:600,out:o,rev:1});
        if(sec||bar%8>3){const ar=ch[1+[0,1,2,1,2,0,2,1][(q>>1)%8]%3]+12;if(q%2===0)this.tone({at:t,t:'square',f:this.mt(ar),v:.045,l:.2,lp:2600,lp2:700,out:o,rev:1})}
        const mel=[76,0,0,74,0,0,72,0,71,0,72,0,74,0,0,0,69,0,0,72,0,0,76,0,79,0,0,77,0,76,0,0][(bar%2)*16+q];if(sec&&mel)this.tone({at:t,t:'sawtooth',f:this.mt(mel+(bar%4===3?-2:0)),v:.085,l:.42,a:.015,lp:3200,lp2:1100,out:o,rev:1})}
    else if(S===2){const ch=[[38,57,62,65],[43,58,62,67],[36,55,60,64],[41,57,60,65]][bar%4];if(q===0||q===8||q===11)k(.6);if([3,6,12].includes(q))sn(.22);hh(q%2?.05:.1,.03);if([0,3,6,10,12].includes(q))this.burst({d:t-this.ac.currentTime,t:'bandpass',f:2500,q:14,v:.5,l:.05,out:o});
        if([0,6,8,14].includes(q))this.tone({at:t,t:'triangle',f:this.mt(ch[0]+(q===14?7:0)),v:.45,l:.28,out:o});if([2,5,10,13].includes(q))for(const n of ch.slice(1))this.tone({at:t,t:'triangle',f:this.mt(n+12),v:.085,l:.2,out:o,rev:1});
        const mel=[69,0,72,0,74,0,0,72,0,69,0,0,67,0,69,0,65,0,0,67,0,0,69,0,0,0,62,0,65,0,0,0][(bar%2)*16+q];if(mel&&Math.floor(bar/4)%2)this.tone({at:t,t:'square',f:this.mt(mel+12),v:.05,l:.22,lp:2200,out:o,rev:1})}
    else if(S===4){const r=[33,33,29,31][Math.floor(bar/2)%4];if(q%2===0)this.tone({at:t,t:'sawtooth',f:this.mt(r+(q===14?12:0)),v:.2,l:.2,lp:420,lp2:120,lq:4,out:o});if(q===0||q===6)k(.4);if(q===0&&bar%2===0)for(const n of[r+24,r+27,r+31])this.tone({at:t,t:'sawtooth',f:this.mt(n),v:.03,l:5,a:1.2,lp:600,lp2:1200,out:o,rev:1});if(q===12&&bar%2)this.tone({at:t,t:'sine',f:this.mt(r+48),v:.07,l:1.4,out:o,rev:1})}
    else{const ch=[[40,64,67,71],[36,64,67,72],[43,62,67,71],[38,62,66,69]][Math.floor(bar/2)%4];if(q===0||q===10)k(.5);if(q===8)sn(.3);if(q%4===2)hh(.07,.09);if(q===0&&bar%2===0){for(const n of ch.slice(1))for(const d of[.996,1.004])this.tone({at:t,t:'sawtooth',f:this.mt(n)*d,v:.035,l:5.4,a:1,lp:900,lp2:1500,out:o,rev:1});this.tone({at:t,t:'triangle',f:this.mt(ch[0]),v:.42,l:3,out:o})}
        if(q%3===0){const n=ch[1+(q/3+bar)%3|0]+12;this.tone({at:t,t:'sine',f:this.mt(n),v:.11,l:.8,out:o,rev:1})}}},
  update(dt){if(!this.ok)return;const P=G.player,c=P.car,ac=this.ac;this.schedule();const paused=G.state!=='play';this.playing=paused?(G.state==='title'?1:G.state==='film'?Film.mood||3:0):Radio.laut?0:c?Radio.alt(this.station):(G.inside||Innen.cur||0).musik?1+Math.floor((G.inside||Innen.cur).d.s*3):0;
    const cx=G.cam.position.x;this.to(this.sea.g.gain,.05+.5*smooth(180,345,cx)*(1+.35*Math.sin(G.time*.55)),.3);this.to(this.rainG.g.gain,paused?0:Gfx.rain*.16,.4);this.to(this.city.g.gain,.32*(1-smooth(300,360,cx)),.4);
    if(c&&!paused&&!c.dead){const r=c.rpm,f=r/60*2;for(const[o,m]of this.eo)this.to(o.frequency,f*m,.03);const th=c.gear===0?c.in.br:c.in.th;this.to(this.eg.gain,0,.05);this.to(this.ef.frequency,260+r*.24*(.5+th*.9),.05);
      const sl=clamp((c.slip-.05)*3.2+c.wheelspin*.8,0,1)*(c.x>318?0:1);this.to(this.tyre.g.gain,sl*.34,.05);this.to(this.tyre2.g.gain,sl*.3,.05);this.to(this.tyre.f.frequency,950+c.speed*16,.1);this.to(this.wind.g.gain,smooth(15,60,c.speed)*.13+(c.nosOn?.2:0),.1);this.to(this.roll.g.gain,smooth(1,30,c.speed)*.4,.1);if(c.shifted){c.shifted=0;this.play('shift')}
    }else for(const g of[this.eg.gain,this.tyre.g.gain,this.tyre2.g.gain,this.wind.g.gain,this.roll.g.gain])this.to(g,0,.08);
    this.to(this.hg.gain,c&&c.horn>0&&!paused?.1:0,.01);
    let sv=0;if(!paused)for(const q of Cars)if(q.siren&&!q.dead)sv=Math.max(sv,this.vol(q.x,q.z,130));this.to(this.sg.gain,sv*.13,.1);if(sv>0){this.so.frequency.setTargetAtTime(Math.floor(G.time/.72)%2?586:440,ac.currentTime,.008)}
    const h=G.heli;const hv=h&&!paused?this.vol(h.x,h.z,130):0;this.to(this.rotor.g.gain,hv*.5,.1);this.to(this.rotL.gain,hv*.45,.1)}
};
