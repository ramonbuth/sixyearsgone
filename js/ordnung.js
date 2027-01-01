'use strict';
// ---------- Aufgeräumter Handy-Bildschirm: feste Zonen, ein „Mehr“-Fach, eine Spalte für alle Meldungen ----------
const Ordnung={
  // Reihenfolge der Meldungsspalte oben in der Mitte: das Wichtigste zuerst, höchstens so viel, wie in die Höhe passt
  S:['kbar','ibar','funkb','obj','rev','msg','toast','rtit','revn'],
  init(){const Z=this,d=document,t=$('touch'),st=d.createElement('style');st.textContent=`
body.touch #mmwrap{width:136px!important;height:84px!important}body.touch #bars,body.touch #essb{width:136px!important}body.touch #essb span{height:20px}
body.touch #dist,body.touch #clock{display:none!important}#ortz{position:absolute;left:13px;top:130px;max-width:190px;color:#fff;text-shadow:0 1px 3px #000,0 0 5px rgba(0,0,0,.7);pointer-events:none;font-family:"Barlow Condensed",sans-serif}#ortz b{display:block;font:800 17px/1 "Barlow Condensed",sans-serif;color:#ffe08a;white-space:nowrap}#ortz span{display:block;font:600 13px/1.1 "Barlow Condensed",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ortz.neu b{animation:ortn 1.6s}@keyframes ortn{0%{transform:scale(1.2);transform-origin:0 0}40%{transform:scale(1.2);transform-origin:0 0}100%{transform:none;transform-origin:0 0}}
body.touch #stars:not(:has(i.on)){display:none!important}body.touch #hud:has(#flab.on) #lv{display:none}
body.touch #lv{top:80px!important}
body.touch #car{top:42px!important;width:98px!important}body.touch #car #tacho{width:98px!important;height:98px!important}body.touch #cname{display:none!important}
body.touch #hud:has(#flab.on):has(#car.on) #car{top:86px!important;width:72px!important}body.touch #hud:has(#flab.on):has(#car.on) #tacho{width:72px!important;height:72px!important}
body.touch #hud:has(#car.on) #wline{display:none!important}
/* Meldungsspalte */
body.touch #hud #kbar,body.touch #hud #ibar,body.touch #hud #funkb,body.touch #hud #obj,body.touch #hud #msg,body.touch #hud #toast,body.touch #hud #rtit,body.touch #hud #revn,body.touch #rev{left:var(--sm)!important;right:auto!important;bottom:auto!important;margin:0!important;max-width:var(--sb)!important;box-sizing:border-box}
body.touch #rev{left:calc(var(--sm) + var(--ra,0px))!important}
body.touch #hud #msg,body.touch #hud #toast,body.touch #hud #revn,body.touch #hud #obj{transform:translateX(-50%)!important}body.touch #hud #funkb{transform:translateX(-50%)!important}
body.touch #hud #rtit{transform:translate(-50%,-12px)!important;opacity:0;transition:opacity .25s,transform .25s}body.touch #hud #rtit.on{transform:translateX(-50%)!important;opacity:1}
body.touch #hud #msg{font-size:15px!important;line-height:1.18!important;padding:6px 11px!important;width:max-content}body.touch #hud #obj{font-size:16px!important;width:var(--sb)}body.touch #timer{font-size:26px}
body.touch #hud #toast{width:var(--sb)}body.touch #hud #toast b{font-size:30px!important}body.touch #hud #toast span{display:block;font-size:15px!important;line-height:1.1}body.touch #hud #toast.on{animation-name:ordt}@keyframes ordt{0%{opacity:0}8%,82%{opacity:1}100%{opacity:0}}
body.touch #hud #revn canvas{width:34px;height:34px}body.touch #hud #revn b{font-size:20px;white-space:nowrap}body.touch #hud #revn span{font-size:14px;white-space:nowrap}
body.touch #hud #kbar,body.touch #hud #ibar{font-size:15px;width:var(--sb);justify-content:center}body.touch #hud #kbar i,body.touch #hud #ibar i{width:auto!important;flex:1;height:11px}
body.touch #rev{width:var(--sb)!important}body.touch #rev b{font-size:17px!important}body.touch #rev ol{font-size:13px!important;margin:2px 0 0!important;gap:10px!important}body.touch #rev i{height:5px!important;margin:4px 0 3px!important}body.touch #rev span{display:block;font-size:13px!important;line-height:1.1}
body.touch .ordw{visibility:hidden!important}body.touch #zielr~*{}
/* Untertitel und Hinweise stehen nur zwischen den Daumen */
body.touch #hud #sub{left:var(--um)!important;width:var(--ub)!important;bottom:14px!important;font-size:15px!important;line-height:1.18!important}
body.touch #hud #prompt{left:var(--um)!important;transform:translateX(-50%)!important;max-width:var(--ub);bottom:72px!important;font-size:15px!important;line-height:1.15;padding:7px 12px!important;white-space:normal!important;width:max-content;text-align:center;box-sizing:border-box}
body.touch #sweg canvas{width:30px!important;height:30px!important}body.touch #sweg.rand{opacity:.85}body.touch #sweg span{font-size:14px!important}
body.touch #hud #pzl{top:146px!important;right:14px!important;left:auto!important;bottom:auto!important}body.touch #pzl b{display:none}body.touch #pzl i{width:98px!important;height:6px!important;margin:0!important}
body.touch #hud:has(#sturm.on) #fbann{visibility:hidden}body.touch #sturm{padding:8px 30px!important;gap:12px!important;top:40%!important}body.touch #sturm b{font-size:27px!important}body.touch #sturm small{font-size:14px!important}body.touch #sturm canvas{width:50px!important;height:50px!important}body.touch #rev span{white-space:nowrap}
/* Zu Fuß */
#touch.foot #stick{left:16px;bottom:18px}
#touch.foot #bA{right:16px;bottom:18px;width:82px;height:82px}#touch.foot #bJ{right:106px;bottom:12px;width:56px;height:56px}#touch.foot #bO{right:170px;bottom:12px;width:48px;height:48px}#touch.foot #bD{right:226px;bottom:12px;width:48px;height:48px}
#touch.foot #bE{right:106px;bottom:76px;width:62px;height:62px}#touch.foot #bHk{right:178px;bottom:68px;width:48px;height:48px}#touch.foot #bZ{right:22px;bottom:110px;width:58px;height:58px}#touch.foot #bW{right:90px;bottom:146px;width:50px;height:50px}#touch.foot #bKr{right:27px;bottom:176px;width:48px;height:48px}
#touch.foot #bE.idle{visibility:hidden}body.kedit #touch #bE.idle{visibility:visible!important}
#touch.tier.foot #bE{right:106px;bottom:76px;width:62px;height:62px}#touch.tier.foot #bTs{right:20px;bottom:110px;width:68px;height:68px}#touch.tier.foot #bTl{right:170px;bottom:12px;width:54px;height:54px}
#touch.foot #bO svg,#touch.foot #bD svg,#touch.foot #bHk svg,#touch.foot #bW svg,#touch.drive #bW svg,#touch.drive #bN svg,#touch.drive #bX svg,#touch.drive #bH svg{width:21px;height:21px}
#zuend{right:calc(var(--ra,0px) + 178px)!important;bottom:124px!important;height:46px!important}
/* Im Wagen */
#touch.drive:not(.flug) #rad{left:14px;bottom:12px;width:164px;height:164px}#touch #rad::before{inset:-14px -6px -12px -14px!important}
#touch.drive:not(.flug) #bG{right:16px;bottom:16px;width:76px;height:116px}#touch.drive:not(.flug) #bB{right:100px;bottom:16px;width:84px;height:76px}
#touch.drive:not(.flug) #bH{right:114px;bottom:100px;width:52px;height:52px}#touch.drive:not(.flug) #bT{right:194px;bottom:16px;width:58px;height:58px}#touch.drive:not(.flug) #bX{right:196px;bottom:84px;width:52px;height:52px}
#touch.drive:not(.flug) #bS{right:26px;bottom:142px;width:58px;height:58px}#touch.drive:not(.flug) #bW{right:100px;bottom:160px;width:48px;height:48px}#touch.drive:not(.flug) #bN{left:188px;bottom:14px;width:50px;height:50px}#touch #bH span{font-size:9.5px}
#touch.drive.panz:not(.flug) #bX{bottom:106px}
/* Kopfleiste */
#touch #bP,#touch #bMe,#touch #bV,#touch #bM{zoom:1;position:absolute;width:48px!important;height:44px!important;border-radius:12px!important;padding:0;background:rgba(14,16,19,.62)!important}
#touch #bP{left:158px;top:12px}#touch #bMe{left:212px;top:12px}#touch.drive #bM{left:158px!important;top:62px;bottom:auto!important}#touch.drive #bV{left:212px!important;top:62px;bottom:auto!important}
#touch #bP svg,#touch #bMe svg,#touch #bV svg,#touch #bM svg{width:20px;height:20px}#touch #bMe.an{background:#d9a441!important;color:#15130e;text-shadow:none}
#mehrt{position:absolute;left:158px;top:62px;width:252px;display:none;grid-template-columns:1fr 1fr;gap:7px;padding:9px;border-radius:14px;background:rgba(9,11,18,.93);pointer-events:auto;z-index:8}#mehrt.on{display:grid}
#touch #mehrt button,#mehrt #prak{position:static!important;zoom:1;width:100%!important;height:46px!important;min-height:0;margin:0;transform:none!important;border-radius:10px!important;font:700 17px/1 "Barlow Condensed",sans-serif!important;background:rgba(255,255,255,.10)!important;color:#fff!important;box-sizing:border-box;justify-content:center;text-shadow:none}
#mehrt #prak{border:1.5px solid rgba(255,255,255,.3)!important;border-left:5px solid #4ab8ff!important}#touch #mehrt #bF{border-left:5px solid #4ab8ff}#touch #mehrt #bBau{grid-column:1/-1;background:#d9a441!important;color:#15130e!important}
body.kedit #mehrt{display:none!important}body:has(#mehrt.on) #hud #msg,body:has(#mehrt.on) #hud #toast,body:has(#mehrt.on) #rev,body:has(#mehrt.on) #hud #revn,body:has(#mehrt.on) #hud #obj,body:has(#mehrt.on) #hud #rtit{visibility:hidden!important}
body.touch #radw{top:12px!important;left:calc(50% + 35px)!important;width:calc(100% - 286px)!important;max-width:560px;grid-template-columns:repeat(3,1fr)!important;gap:6px!important;padding:8px!important;z-index:40}body.touch #radw button{min-height:45px!important;padding:5px 6px 5px 12px!important}body.touch #radw b{font-size:17px!important;white-space:nowrap}body.touch #radw small{font-size:12px!important}#touch.drive #mehrt{width:132px;grid-template-columns:1fr}body.senderw #touch>*:not(#bG):not(#bB):not(#bM):not(#rad){visibility:hidden}body.senderw #hud #car,body.senderw #hud #tr,body.senderw #rev,body.senderw #hud #sub,body.senderw #hud #prompt{visibility:hidden}`;d.head.append(st);
    {const s=d.createElement('style');s.textContent='#legend li.mcl{cursor:pointer;pointer-events:auto;background:#1746b8;color:#fff;border:2px solid #ff8a1a;border-radius:10px;padding:5px 8px;font-weight:800;min-height:40px;align-items:center}';d.head.append(s)}
    // „Mehr“: Freunde, Fuhrpark, Action, Böller, Tierisch, Rakete in einem Fach
    const b=this.b=d.createElement('button');b.id='bMe';b.className='f d h';b.setAttribute('aria-label','Mehr');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.500"/><rect x="14" y="4" width="6" height="6" rx="1.500"/><rect x="4" y="14" width="6" height="6" rx="1.500"/><rect x="14" y="14" width="6" height="6" rx="1.500"/></svg><span>Mehr</span>';$('bP').after(b);$('bP').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg><span>Menü</span>';
    const f=this.f=d.createElement('div');f.id='mehrt';t.append(f);for(const id of['bBau','bF','bY','bK2','bK3','bTi','prak']){const e=$(id);if(e)f.append(e)}
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Snd.init();Snd.play('ui');this.fach(!this.auf)});f.addEventListener('pointerup',e=>{if(e.target.closest('button'))setTimeout(()=>this.fach(0),220)});$('c').addEventListener('touchstart',()=>{if(this.auf)this.fach(0);if(Sender.an)Sender.zu()},{passive:true});
    // Radio öffnet die Senderliste direkt, ohne Umweg über die Nachlade-Taste
    $('bM').addEventListener('pointerdown',e=>{e.preventDefault();Input.hit.KeyR=false;Input.k.KeyR=false;Snd.init();Snd.play('ui');this.fach(0);Sender.auf()});$('bH').lastElementChild.textContent='Drift';
    // Der zweite Finger löst im Browser keinen Klick aus: bei gehaltenem Gas oder Stick hier nachholen
    let zk=null,zt=0;d.addEventListener('pointerdown',e=>{if(e.isPrimary||e.pointerType!=='touch')return;const q=e.target,k=q&&q.closest('#mehrt button,#radw button,#funkb,#mmwrap,#essb,#einl button');if(k){k.click();zk=k;zt=performance.now()}},true);d.addEventListener('click',e=>{if(e.isTrusted&&zk&&zk.contains(e.target)&&performance.now()-zt<400){e.stopPropagation();e.preventDefault()}},true);
    this.oz=d.createElement('div');this.oz.id='ortz';this.oz.append(d.createElement('b'),d.createElement('span'));$('hud').append(this.oz);
    const re=G.resize;G.resize=function(){const r=re.apply(this,arguments);Z.mass();return r};this.mass();
    const ti=CAS.tick;CAS.tick=function(dt){ti.call(this,dt);if((Z.t=(Z.t||0)-dt)<0){Z.t=.1;Z.ordne();if((Z.t5=(Z.t5||0)+1)%5===0)Z.ortz()}}},
  // Immer zu sehen: Stadt und Viertel oder Straße, unter der Karte
  ortz(){const P=Player,e=this.oz;let a='',b='';const d=G.inside?G.inside.d:P;if(Unterwelt.in){a='Untergrund';b=district(d.x,d.z)}else if(d.z>1350){const t=CAS.stadt(d.x,d.z),q=dist2(d.x,d.z,t[2],t[3])/t[4],v=district(d.x,d.z),s=street(d.x,d.z),h=Bau.bei(d.x,d.z);a=q<1.25?t[1]:v&&v!==t[1]&&v!==s?v:'Auf dem Land';b=h?(h===Bau.ich?'Dein Zuhause':'Haus von '+(h.n||'einem Freund')):G.inside?G.inside.d.name:q<1.25?(v&&v!==t[1]?v:s):'nahe '+t[1]}else{a=district(d.x,d.z);b=street(d.x,d.z)}const k=a+'|'+b;if(k===this.ok2)return;if(a!==this.oa){e.classList.remove('neu');void e.offsetWidth;e.classList.add('neu');this.oa=a}this.ok2=k;e.firstChild.textContent=a;e.lastChild.textContent=b===a?'':b||''},
  fach(a){this.auf=a?1:0;this.f.classList.toggle('on',!!a);this.b.classList.toggle('an',!!a)},
  // Breiten der freien Zonen, je nachdem was unten links und rechts liegt
  mass(){const W=(G.sw||innerWidth)-2*(G.rand||0),c=!!Player.car,s=document.documentElement.style,l=268,r=W-(Police.stars?186:c?128:150),b=Math.max(170,Math.min(330,r-l)),ul=c?246:156,ur=c?W-258:W-284;s.setProperty('--sm',(l+r)/2+'px');s.setProperty('--sb',b+'px');s.setProperty('--um',(ul+ur)/2+'px');s.setProperty('--ub',Math.max(150,ur-ul)+'px')},
  ordne(){const P=Player,c=!!P.car;if(c!==this.c){this.c=c;this.mass();this.fach(0)}if(Police.stars!==this.ps){this.ps=Police.stars;this.mass()}if(this.auf&&G.state!=='play')this.fach(0);
    let y=Bau.an?50:10;const H=G.sh*.44,da=$('sturm').classList.contains('on')||$('fbann').classList.contains('on');
    for(const id of this.S){const e=$(id);if(!e)continue;if(!e.classList.contains('on')||id==='toast'&&+getComputedStyle(e).opacity<.03&&this.tw)continue;if(id==='toast')this.tw=+getComputedStyle(e).opacity>.03;const h=e.offsetHeight,voll=y>10&&y+h>(da?G.sh*.27:H);e.classList.toggle('ordw',voll);if(voll)continue;if(e.ordy!==y){e.ordy=y;e.style.setProperty('top',y+'px','important')}y+=h+5}
    // Im Wagen steht die Munition auf dem Schussknopf
    if(c){const w=P.weapon,m=P.mag[w],s=m!==undefined&&WEAPONS[w].mag?m+'/'+(P.ammo[w]||0):'Schuss',q=$('bS').lastElementChild;if(q.textContent!==s)q.textContent=s}}
};
Jetzt.L.push(()=>Ordnung.init());
