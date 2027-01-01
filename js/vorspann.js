'use strict';
// ---------- Startbildschirm: Bilder aus dem Spiel, langsame Fahrt, Regen, Blaulicht ----------
const Vorspann={i:0,
  TIPPS:['Tippe auf „Zielen“ und halte „Schuss“. So triffst du auch auf Entfernung.','Aus dem Auto schießt du, indem du eine Waffe wählst und „Schuss“ hältst.','Große Löcher in der Wand sind Türen. Lauf einfach durch.','Am eigenen Clan-Turm füllen sich Leben, Weste und Vorräte auf.','Nach einer Currywurst kannst du kurz Feuer spucken.','In den Optionen wählst du Songs von deinem Handy fürs Autoradio.','Jede Stadt hat ihre eigene Polizei. In Staubloch kommt der Sheriff.'],
  init(T0){const b=T0.querySelectorAll('#tb i');this.b=b;this.el=T0;const zeig=()=>{b.forEach((e,k)=>{if(k===this.i){e.classList.remove('an');void e.offsetWidth;e.classList.add('an')}else if(e.classList.contains('an')){e.style.animationPlayState='running';e.classList.remove('an')}});$('tregen').classList.toggle('an',this.i<2);$('tlicht').classList.toggle('an',this.i===0)};zeig();const s=T0.querySelector('#tlade span');let n=Math.floor(Math.random()*this.TIPPS.length);s.textContent=this.TIPPS[n];
    this.iv=setInterval(()=>{if(!T0.classList.contains('on'))return;this.z=(this.z||0)+1;if(this.z%11===0){this.i=(this.i+1)%3;zeig()}if(this.z%5===0&&!T0.classList.contains('fertig'))s.textContent=this.TIPPS[n=(n+1)%this.TIPPS.length];if(window.G&&0);if(typeof G!=='undefined'&&G.ready)T0.classList.add('fertig')},1000);
    T0.addEventListener('pointerup',e=>{if(!T0.classList.contains('fertig')||T0.classList.contains('da'))return;e.preventDefault();e.stopPropagation();Snd.init();G.landscape&&G.landscape();T0.classList.add('da');this.seit=performance.now();Snd.play('mission')},true);
    // Der Tipp, der das Menü öffnet, darf nicht gleich einen Eintrag auslösen
    T0.addEventListener('click',e=>{if(e.isTrusted&&performance.now()-(this.seit||0)<350){e.preventDefault();e.stopPropagation()}},true)},
  // Hinter den Bildern muss nichts gezeichnet werden: spart Akku und bleibt kühl
  los(){const re=G.render;let n=0;G.render=function(){if(this.state==='title'&&$('title').classList.contains('on')&&++n>24&&!this.manual)return;if(this.state!=='title')n=0;return re.apply(this,arguments)}}};
Jetzt.L.push(()=>Vorspann.los());
