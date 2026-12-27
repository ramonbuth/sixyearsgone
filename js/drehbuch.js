'use strict';
// ---------- Drehbuch: Six Years Gone ----------
const atPlace=(k,dx=0,dz=0)=>()=>{const p=PLACES[k],s=Math.sin(p.yaw),c=Math.cos(p.yaw);return[p.x+dx*c+dz*s,p.z-dx*s+dz*c,p.yaw]};
const blitz=(f,x,z)=>{const w=f.w(x,z);Fx.part({x:w[0],y:1.4,z:w[1],l:.09,s:2.2,s2:1,a:1,c:[1,.85,.5],add:1})};
const qualm=(f,c)=>{if(G.frame%5===0){const w=c.world(0,c.L2*.7);Fx.smoke(w[0],1.1,w[1],{a:.4,s:.6,s2:2.8,l:1.6,vy:1.5,c:[.3,.29,.3]})}};
const FILMS={
 // ===== Prolog 1980 =====
 raub:{set:[15.2,60,0],at:[-4,4],hour:23.2,keepHour:true,regen:1,regenBleibt:1,clear:20,clearCars:24,hideCars:1,after:[13.6,57,PI],cast:{rafa:['hero',-1.2,.6,-1.2,{act:'smoke'}],nino:['nino',6,-22,0]},
  setup(f){f.kw=f.car('kron',-4.4,.4,PI,0x15181f);f.kw.lightsOn=true},shots:[
   {cam:[-16,26,46,-9,6,-30],to:[-13,14,30,-6,3,-14],t:6.5,lin:1,still:1,fov:52,mood:4,card:['Mimosovic City','Eine Nacht im Regen, 1980']},
   {cam:[-1.0,.5,6.2,-2.6,1.15,.2],to:[-.6,.9,5.0,-2.0,1.25,.3],t:4.8,fov:46,who:'rafa',off:1,say:'Ein Wagen. Zwei Millionen. Danach, hat Nino gesagt, sind wir frei.'},
   {cu:'rafa',d:1.15,side:-1,t:4.2,who:'rafa',off:1,say:'Mein Bruder hatte immer einen Plan. Nur nie einen für mich.'},
   {cam:[1.0,.9,-3.4,2.6,1.25,-16],to:[-.6,1.1,1.6,-.4,1.25,-8],t:3.4,fov:44,sfx:'ring',act:{nino:{set:[4,-20],go:[-1.0,-1.6,6.4]},rafa:{look:'nino',p:{}}}},
   {cam:[-3.6,1.5,1.4,-1,1.35,-.7],t:2.6,fov:50,who:'nino',say:'Fahr! Fahr, fahr, fahr!',act:{nino:{look:'rafa'}}},
   {cu:'rafa',who:'rafa',say:'Wo ist Falco?'},
   {cu:'nino',d:1.0,who:'nino',say:'Nimmt den anderen Weg. Zum Kai, Kleiner. Und schau nicht in den Spiegel.'},
   {cam:[-9,.5,-6,-4.4,1,.4],to:[-8,.45,-4,-4.4,.9,.4],t:2.2,fov:48,sfx:'horn2',run(f){for(const k in f.actors)f.actors[k].h.root.visible=false},step(f){for(const k in f.actors)f.actors[k].h.root.visible=false}}]},
 hinterhalt:{set:[-306,352,0],clear:34,clearCars:20,hideCars:1,hour:23.7,regen:1,regenBleibt:1,cast:{nino:['nino',1.2,3.4,0],rafa:['hero',-1.4,1.6,.4],vega:['vega',-7,-13,.4,{aim:1}]},
  setup(f){f.kw=f.car('kron',0,-2.6,.12,0x15181f);f.kw.lightsOn=true;f.actors.rafa.look='nino';f.actors.nino.look=[4,14];f.actors.vega.h.root.visible=false;f.bumm=0},
  step(f,dt){f.actors.vega.h.root.visible=f.i>=9;if(f.bumm){f.bumm+=dt;f.actors.nino.h.root.visible=false;if(G.frame%2===0){const w=f.kw.world(rnd(-.8,.8),rnd(-1.6,1.8));Fx.part({x:w[0],y:rnd(.7,1.3),z:w[1],vy:rnd(1.4,3.2),vx:rnd(-.5,.5),vz:rnd(-.5,.5),l:rnd(.3,.7),s:1.4,s2:.4,a:.9,c:[1,rnd(.35,.65),.12],g:-1,add:1});Fx.smoke(w[0],1.6,w[1],{a:.4,s:1,s2:5,l:2.4,vy:2.4,c:[.08,.08,.09]})}}},shots:[
   {cam:[9,5.4,-10,0,1.2,2],to:[6.6,3.2,-7.4,0,1.2,2.4],t:4.6,fov:46,mood:4,who:'nino',say:'Hier sollte Bellandis Mann auf uns warten.'},
   {ots:['nino','rafa'],act:{rafa:{look:'nino'},nino:{look:'rafa'}},who:'rafa',say:'Hier ist niemand, Nino. Das ist das Problem.'},
   {cu:'nino',d:1.05,who:'nino',say:'Nimm Papas Uhr.'},{cu:'rafa',side:-1,who:'rafa',say:'Warum gibst du mir die?'},
   {ots:['rafa','nino'],who:'nino',say:'Weil du der Klügere von uns bist. Steig ein, Rafa. Jetzt.'},
   {cam:[-1.8,1.65,3.4,9,3,24],to:[-1.8,1.65,3.2,9,2.6,22],t:1.6,fov:30,sfx:'smg',step(f){if(G.frame%6<2)blitz(f,8,22)}},
   {two:['nino','rafa'],d:3.2,t:1.7,sfx:'smg',act:{nino:{p:{hit:1,down:.55}},rafa:{p:{cower:1}}},who:'nino',say:'Lauf!'},
   {cam:[-4.4,.9,4.6,0,1.3,-2],to:[-5.4,1.2,6,0,1.6,-2],t:3.6,fov:54,run(f){f.bumm=.01;const w=f.kw;Fx.boom(w.x,.9,w.z);Snd.play('boom');G.shake=1;f.actors.rafa.p={down:1};f.kw.body.material=BURNT},who:'rafa',say:'NINO!'},
   {cam:[0,2.6,61,2,-.4,72],to:[1,1.5,63,4,-.5,76],t:3.8,fov:44,who:'rafa',off:1,say:'Das Wasser hat ihn behalten. Das haben sie jedenfalls gesagt.'},
   {cam:[-9.6,1.5,-16,-1.4,1,1.6],to:[-8.8,1.6,-15,-1.4,1,1.6],t:3.6,fov:36,sfx:'ring',act:{rafa:{p:{hands:1},look:'vega'},vega:{look:'rafa'}},run(f){const a=f.car('police',-11,-14,.5,0x15171f),b=f.car('police',7,-15,-.4,0x15171f);a.siren=b.siren=true},who:'vega',say:'Hände hoch! Keinen Schritt weiter!'},
   {cu:'vega',who:'vega',say:'Jemand hat uns die genaue Stelle genannt, Montes. Auf die Minute.'},
   {cu:'rafa',d:.95,t:4.6,who:'rafa',off:1,say:'Kein Geld. Kein Bruder. Und irgendwer, der ganz genau wusste, wo wir stehen.'},
   {cam:[-16,14,-28,0,1,2],to:[-22,24,-40,0,1,4],t:6,lin:1,still:1,fov:46,mood:3,card:['Six Years Gone','Sechs Jahre später'],sfx:'mission'}]},
 frei:{trocken:1,set:[0,0,0],at:[12,70],hour:8.3,keepHour:true,clear:18,clearCars:26,cast:{rafa:['hero',15.2,60,-PI/2],mari:['marisol',12.4,73.2,PI,{act:'cross'}]},after:[15.2,62,0],
  setup(f){f.bus=f.mesh(busGeo(),10.4,0,190,PI);f.bz=150;f.shootDone||(f.shootPhoto(),f.shootDone=1);f.actors.rafa.h.root.visible=false;f.wg=f.car('cabrio',10.6,75.5,PI,0xb84a5a)},
  shots:[{cam:[330,12,250,-60,80,20],to:[300,30,220,-60,86,20],t:7,lin:1,still:1,fov:50,mood:3,who:'rafa',off:1,say:'Zweitausendeinhundertneunzig Tage. Die Stadt ist in den Himmel gewachsen. Ich bin nur älter geworden.'},
   {cam:[-103,1.7,95,-90,40,-60],to:[-101,2.2,84,-90,46,-60],t:5,lin:1,still:1,fov:58,who:'rafa',off:1,say:'Ich habe nie geredet. Nicht über das Geld. Nicht über Nino.'},
   {cam:[15.9,1.2,47,10.2,1.9,80],to:[15.9,1.35,48,10.4,1.8,66],t:4.2,fov:46,step(f,dt,u){f.bz=lerp(128,65.5,1-(1-u)*(1-u));f.bus.position.z=f.bz}},
   {cam:[4.2,1.55,60.6,15.2,1.25,60],to:[6.2,1.5,60.4,15.2,1.3,60],t:3.6,fov:40,sfx:'door',step(f,dt,u){f.actors.rafa.h.root.visible=true;f.bus.position.z=65.5-Math.pow(Math.max(0,u-.12),2)*150}},
   {cu:'rafa',d:1.3,side:-1,act:{rafa:{p:{photo:1}}},photo:1,t:5,who:'rafa',off:1,say:'Eine Uhr, die um 23:42 stehen geblieben ist. Und ein Bild. Mehr hat er mir nicht gelassen.'},
   {cam:[10.4,1.5,69.6,13,1.3,72.4],to:[10.8,1.55,70.2,13,1.35,72.2],t:3.6,fov:50,act:{rafa:{p:{},set:[14.4,67],go:[13.4,71.2,1.6]},mari:{look:'rafa'}},who:'mari',say:'Du siehst furchtbar aus.'},
   {ots:['mari','rafa'],act:{rafa:{look:'mari'}},who:'rafa',say:'Marisol. Du bist die Letzte, die ich hier erwartet hätte.'},
   {cu:'mari',act:{mari:{p:{}}},who:'mari',say:'Ich war mit deinem Bruder verlobt, Rafa. Irgendwer muss den Müll abholen.'},
   {cu:'mari',side:-1,d:1.05,who:'mari',say:'Hör zu. Die ganze Stadt glaubt, du weißt, wo die zwei Millionen liegen.'},
   {cu:'rafa',who:'rafa',say:'Und du?'},{two:['mari','rafa'],d:3.6,t:3.6,act:{mari:{look:[16,90]},rafa:{look:[16,90]}},sfx:'horn2',who:'mari',say:'Ich glaube, dass die drei da hinten nicht zum Frühstück kommen. Wir sehen uns in der Garage!'}]},
 // ===== Kapitel 1 =====
 garage:{set:atPlace('garage',0,-6),clear:12,cast:{mari:['marisol',2.6,.4,-1.3],rafa:['hero',1.4,4.6,PI]},setup(f){f.car('coupe',-.9,-1.2,0,0x2a5a5c)},shots:[
   {cam:[-2.6,1.75,4.9,1.6,1.1,-.8],to:[-2.1,1.65,4.2,2.2,1.2,.2],t:4,fov:52,mood:3,card:['Kapitel 1','Drei Zeugen'],act:{rafa:{go:[1.9,1.9,1.5]},mari:{look:'rafa'}}},
   {cu:'mari',who:'mari',say:'Drei Männer haben vor Gericht geschworen, dass du geschossen hast.'},{cu:'rafa',act:{rafa:{look:'mari'}},who:'rafa',say:'Ich hatte nicht einmal eine Waffe.'},
   {ots:['rafa','mari'],who:'mari',say:'Eben. Alle drei haben danach Boote gekauft. Sie liegen jeden Tag am Rettungsturm in der Sonne.'},{cu:'rafa',d:1.0,who:'rafa',say:'Dann bringe ich ihnen etwas Schatten.'}]},
 strand:{set:[336,107,0],clear:8,cast:{kerl:['thug2',0,0,.3,{hands:1}],rafa:['hero',.5,1.5,PI]},setup(f){f.actors.rafa.look='kerl';f.actors.kerl.look='rafa'},shots:[
   {cam:[3.6,.5,3.2,.2,1.2,.5],to:[2.6,.6,2.8,.2,1.3,.6],t:3.6,fov:44,mood:4,who:'kerl',say:'Schon gut! Der Text war nicht von uns! Er hat ihn uns aufgeschrieben, Wort für Wort!'},
   {cu:'rafa',who:'rafa',say:'Wer?'},{cu:'kerl',who:'kerl',say:'Falco. Bellandis Falco. Und er wollte wissen, ob man eine Leiche gefunden hat.'},
   {cu:'rafa',d:1.0,who:'rafa',say:'Welche Leiche?'},{ots:['rafa','kerl'],who:'kerl',say:'Die von deinem Bruder. Es gab nie eine. Das wusstest du nicht?'},
   {cam:[5,1.3,4.5,.3,1.3,.7],to:[9,2.6,9,.3,1.4,.7],t:4.4,who:'rafa',off:1,say:'Sechs Jahre habe ich einen leeren Sarg betrauert.'}]},
 otero1:{set:atPlace('waffen'),at:[5,3],cast:{otero:['otero',5.2,.6,0],rafa:['hero',8.6,2.4,-1.8]},shots:[
   {two:['otero','rafa'],t:3.4,mood:3,act:{rafa:{go:[6.2,2,1.6]},otero:{look:'rafa'}},who:'otero',say:'Rafa Montes. Dein Vater hat bei mir seine Nägel gekauft. Und andere Dinge.'},
   {cu:'rafa',act:{rafa:{look:'otero'}},who:'rafa',say:'Falco hat die Zeugen gekauft. Ich brauche etwas Lauteres als Fäuste.'},
   {cu:'otero',who:'otero',say:'Geht aufs Haus. Aber merk dir: Falco ist nur der Schatten. Den Mann, der ihn wirft, triffst du früher, als dir lieb ist.'}]},
 // ===== Kapitel 2 =====
 otero2:{set:atPlace('waffen'),at:[5,3],cast:{otero:['otero',5.2,.6,.6,{cross:1}],rafa:['hero',6.2,2.1,-2.5]},setup(f){f.actors.rafa.look='otero';f.actors.otero.look='rafa'},shots:[
   {ots:['rafa','otero'],mood:4,card:['Kapitel 2','Zweiundsiebzig Stunden'],t:3.2},{cu:'otero',act:{otero:{p:{}}},who:'otero',say:'Ein Fahrer war hier. Schwarzer Kronwald, weiße Handschuhe. Der Don bittet dich zum Gespräch.'},
   {cu:'rafa',who:'rafa',say:'Und wenn ich keine Zeit habe?'},{cu:'otero',d:1.0,side:-1,who:'otero',say:'Dann nimmt er sich deine. Zieh dir ein frisches Hemd an.'}]},
 audienz:{raum:{k:'villa',hq:'bell',rolle:{don:0},ohne:[2]},hour:18.2,cast:{rafa:['hero',0,-2.4,PI],falco:['falco',2.1,-12.7,-.5,{cross:1}]},setup(f){f.actors.don.look=null},shots:[
   {cam:[0,3.4,-.7,0,1.2,-13],to:[0,1.7,-4.2,0,1.2,-13],t:5.4,fov:50,mood:4,act:{rafa:{go:[0,-10.5,1.25]}}},
   {cam:[-.7,1.5,-14.9,0,1.55,-9],to:[-.5,1.55,-14.8,0,1.55,-10],t:3.6,fov:44,who:'don',say:'Du hast sechs Jahre geschwiegen. Das respektiere ich. Setzen darfst du dich trotzdem nicht.'},
   {cu:'rafa',who:'rafa',say:'Ich stehe lieber. Hatte genug Zeit zum Sitzen.'},
   {cam:[.9,1.35,-11.6,0,1.15,-13.6],to:[.7,1.33,-11.8,0,1.15,-13.6],fov:36,who:'don',say:'Zwei Millionen, Rafa. Mein Geld. In deinem Wagen. Und dann in keinem Wagen mehr.'},
   {cu:'falco',side:-1,act:{falco:{look:'rafa'}},who:'falco',say:'Vielleicht hat er es vergessen. Ich helfe ihm gern beim Erinnern.'},
   {cu:'rafa',d:.95,act:{rafa:{look:'falco'}},who:'rafa',off:1,say:'Seine Stimme. Ich habe sie schon einmal gehört. Im Regen.'},
   {cam:[-1.1,1.2,-11.8,0,1.15,-13.6],to:[-.7,1.2,-12.1,0,1.15,-13.6],fov:32,who:'don',say:'Zweiundsiebzig Stunden. Danach gehört Falco der Rest von dir.'},
   {cam:[0,1.6,-9.2,0,1.5,-10.5],to:[0,2.4,-4.4,0,1.4,-11],t:4,fov:50,act:{rafa:{look:null,go:[0,-3,1.7]}},who:'falco',say:'Fahr vorsichtig, Montes. Nasse Straßen und so.'}]},
 // ===== Kapitel 3 =====
 mari2:{set:atPlace('garage'),at:[5,3],cast:{mari:['marisol',5.6,1.6,0],rafa:['hero',7.1,2.0,-1.6]},setup(f){f.actors.rafa.look='mari';f.actors.mari.look='rafa'},shots:[
   {two:['mari','rafa'],d:2.8,mood:4,card:['Kapitel 3','Der Geist vom Kai'],t:3.2},{cu:'mari',who:'mari',say:'Jede Woche liegt Geld in meinem Briefkasten. Ohne Namen. Seit sechs Jahren.'},
   {cu:'rafa',who:'rafa',say:'Von wem?'},{ots:['rafa','mari'],who:'mari',say:'Ich habe gestern gewartet. Ein roter Pickup. Er steht gerade drüben an der Avenida.'},{cu:'rafa',d:1.0,who:'rafa',say:'Dann fahren wir einem Geist hinterher.'}]},
 kai:{set:[-306,352,0],clear:26,clearCars:14,hideCars:1,hour:20.6,cast:{nino:['nino',0,3.2,0],prez:['prez',1.3,1.6,0],rafa:['hero',-3.6,-9,.4]},setup(f){f.car('pickup',5.6,-1.5,0,0x8a3a2a);f.car('hornisse',3.4,5.5,2.4,0x15151c);f.actors.prez.look='nino'},shots:[
   {cam:[-5.2,1.8,-10.8,.4,1.3,2],to:[-4.6,1.75,-10.2,.4,1.3,2],t:4.4,fov:30,mood:4,who:'rafa',off:1,say:'Ein Rocker. Und ein Mann im weißen Anzug, der aufs Wasser schaut.'},
   {cu:'prez',side:-1,who:'prez',say:'Dein Bruder ist draußen. Er stellt Fragen. Laute.'},
   {cam:[-1.3,1.6,4.9,0,1.58,3.2],to:[-.9,1.6,4.6,0,1.58,3.2],fov:34,who:'nino',say:'Er darf mich nicht finden. Wer mich findet, den findet Falco.'},
   {cu:'rafa',d:.9,t:2.4,mood:3},{cu:'rafa',d:.9,side:-1,who:'rafa',off:1,say:'Nur einer steht so da. Als hätte er alle Zeit der Welt.'},
   {cam:[-2.6,1.7,-7.4,1.2,1.3,3],t:2.6,fov:38,act:{rafa:{go:[-1.4,-3.5,4.5]}},who:'rafa',say:'NINO!'},
   {cam:[2.6,1.2,-1.4,.2,1.4,3.2],to:[2.2,1.3,-1.2,-.2,1.4,3.6],t:2.6,fov:42,sfx:'door',act:{nino:{look:'rafa'}}},
   {cam:[-6,3,-6,2,1,6],to:[-7,4.4,-7,3,1,12],t:4.2,fov:50,run(f){for(const k of['nino','prez'])f.actors[k].h.root.visible=false},step(f){for(const k of['nino','prez'])f.actors[k].h.root.visible=false},who:'rafa',off:1,say:'Er lebt. Er hat mich angesehen. Und er ist gefahren.'}]},
 // ===== Kapitel 4 =====
 otero3:{set:atPlace('waffen'),at:[5,3],cast:{otero:['otero',5.2,.6,.6],rafa:['hero',6.3,2.1,-2.5]},setup(f){f.actors.rafa.look='otero';f.actors.otero.look='rafa'},shots:[
   {ots:['rafa','otero'],mood:4,card:['Kapitel 4','Die Stimme auf dem Band'],t:3.2},{cu:'otero',who:'otero',say:'Der Notruf von damals wurde aufgezeichnet. Das Band liegt im Tresor von Falcos Anwalt.'},
   {cu:'rafa',who:'rafa',say:'Wer dort anrief, wusste, wo wir stehen.'},{cu:'otero',d:1.0,who:'otero',say:'Manche Antworten machen einen nicht freier, Junge. Nur wacher.'}]},
 band:{set:atPlace('waffen'),at:[5,3],hour:22.4,cast:{otero:['otero',5.2,.6,.6],rafa:['hero',6.3,2.1,-2.5]},setup(f){f.actors.rafa.look='otero';f.actors.otero.look='rafa'},shots:[
   {two:['otero','rafa'],d:2.6,t:3.4,mood:4,sfx:'click',who:'otero',say:'Bereit? Es rauscht ein wenig.'},{cu:'rafa',d:1.1,t:3.6,who:'funk',say:'Notruf, 23 Uhr 31. Sprechen Sie.'},
   {cu:'rafa',d:.95,who:'mari',say:'Alter Kai, Tor sechs. Zwei Männer, ein schwarzer Wagen. Bitte beeilen Sie sich. Bitte.'},{cu:'otero',who:'otero',say:'Eine Frau.'},
   {cu:'rafa',d:.85,side:-1,t:4,who:'rafa',say:'Nicht irgendeine.'},{cam:[9,2,7,5.6,1.4,1.2],to:[12,3.4,10,5.6,1.4,1.2],t:4,who:'rafa',off:1,say:'Sie hat mich vom Bus abgeholt. Sie hat mich angelächelt.'}]},
 // ===== Kapitel 5 =====
 beichte:{set:atPlace('garage',0,-6),clear:12,hour:22.8,cast:{mari:['marisol',1.4,-.6,PI,{act:'werk'}],rafa:['hero',.2,4.4,PI]},setup(f){f.car('coupe',-1.4,-2,0,0x2a5a5c);f.actors.mari.look=[1.4,-3]},shots:[
   {cam:[-2.8,1.7,5.2,.9,1.2,-.4],to:[-2.2,1.6,4.3,.9,1.3,-.2],t:3.6,fov:50,mood:4,act:{rafa:{go:[.5,1.4,1.1]}}},
   {cu:'rafa',act:{rafa:{look:'mari'}},who:'rafa',say:'Alter Kai. Tor sechs. Zwei Männer, ein schwarzer Wagen.'},{cu:'mari',d:1.1,t:3.2,act:{mari:{look:'rafa',p:{}}}},
   {cu:'mari',d:1.0,who:'mari',say:'Falco hatte zwei Schützen auf dem Dach. Ich habe es eine halbe Stunde vorher erfahren.'},{cu:'rafa',who:'rafa',say:'Du hast uns verraten.'},
   {ots:['rafa','mari'],who:'mari',say:'Ich habe euch die Polizei geschickt, weil sie schneller war als ein Sarg! Im Gefängnis hast du gelebt, Rafa. Jeden Tag.'},
   {cu:'rafa',d:.95,t:3.4,mood:3},{cu:'rafa',d:.95,side:-1,who:'rafa',say:'Er lebt auch.'},{cu:'mari',d:.95,who:'mari',say:'Ich weiß. Seit gestern. Die Eisengeier verstecken ihn, draußen in Goldstaub. Nimm die Maschine.'}]},
 geier:{raum:{k:'klub',hq:'geier',rolle:{prez:0}},hour:12,cast:{rafa:['hero',-.6,-1.2,PI]},setup(f){f.actors.rafa.look='prez'},shots:[
   {cam:[5,2.4,-1.4,-3,1.1,-6],to:[3.4,2.0,-2.2,-4,1.1,-6],t:4.4,fov:54,mood:4,card:['Kapitel 5','Eisen und Blut'],act:{rafa:{go:[-3.4,-5.4,1.5]}}},
   {cam:[-3.6,1.5,-5.0,-6.1,1.05,-6.2],to:[-3.9,1.4,-5.2,-6.1,1.05,-6.2],fov:38,act:{rafa:{look:'prez'}},who:'prez',say:'Mutig. Oder dumm. Bei den Montes ist das schwer zu trennen.'},
   {cu:'rafa',who:'rafa',say:'Wo ist mein Bruder?'},{cam:[-4.6,1.25,-4.6,-6.1,1.05,-6.2],fov:34,who:'prez',say:'Er hat meinem Sohn das Leben gezogen, aus genau dem Wasser, in das er selbst gefallen ist. Darum lebt er hier.'},
   {cu:'rafa',d:1.0,t:2.6,sfx:'horn2',act:{rafa:{look:[0,0]}},who:'rafa',say:'Erwartet ihr Besuch?'},{cam:[-4.2,1.7,-7.6,0,1.5,-.4],to:[-3.8,1.7,-7,0,1.5,-.4],t:3.2,fov:46,who:'prez',say:'Bellandis Limousinen. Du hast sie mitgebracht, Montes. Also bringst du sie auch wieder raus.'}]},
 brueder:{raum:{k:'klub',hq:'geier',ohne:[0,2,3,4,6]},hour:19,cast:{nino:['nino',1.2,-10.6,0],rafa:['hero',.2,-1.6,PI]},setup(f){f.actors.nino.look='rafa'},shots:[
   {cam:[-3.6,1.6,-11.4,.6,1.4,-4],to:[-2.6,1.6,-11.6,.8,1.4,-7],t:5,fov:46,mood:3,act:{rafa:{go:[.7,-8.7,1.2]}}},
   {cu:'nino',d:1.05,who:'nino',say:'Du hast Papas Uhr noch.'},{cu:'rafa',d:1.05,act:{rafa:{set:[.7,-8.7],look:'nino'}},who:'rafa',say:'Sie steht seit dem Abend still. Ich dachte, das passt.'},
   {ots:['nino','rafa'],who:'rafa',say:'Sechs Jahre, Nino. Ein Brief hätte gereicht. Ein einziger.'},
   {cu:'nino',side:-1,who:'nino',say:'Ich habe vierundzwanzig geschrieben. Und jeden einzelnen versteckt, weil Falco deine Post gelesen hat.'},
   {two:['nino','rafa'],d:2.4,t:3.6},{cu:'rafa',d:.9,who:'rafa',say:'Ich hätte dich am liebsten umgebracht.'},{cu:'nino',d:.9,who:'nino',say:'Stell dich an, Kleiner.'},
   {two:['nino','rafa'],d:2.0,side:-1,t:4.4,push:.16,act:{nino:{go:[.95,-9.6,.8]}},who:'nino',say:'Falco hat das Geld genommen und uns die Schuld. Er hat es noch. Und er will den Stuhl vom Don.'},{cu:'rafa',who:'rafa',say:'Dann nehmen wir ihm beides.'}]},
 // ===== Kapitel 6 =====
 penthaus:{raum:{k:'penthouse',ohne:[0]},hour:23,cast:{falco:['falco',-1,-10.6,PI,{act:'phone'}]},shots:[
   {cam:[5,1.7,-3.4,-1,1.4,-11],to:[3,1.7,-5.4,-1,1.4,-11],t:5,fov:46,mood:4,card:['Zur gleichen Zeit','Penthouse Aurora']},
   {cam:[-2.4,1.6,-11.6,-1,1.55,-10.6],to:[-2.1,1.6,-11.5,-1,1.55,-10.6],fov:40,who:'falco',say:'Nein. Der Alte ahnt nichts. Er glaubt, ich jage sein Geld.'},
   {cu:'falco',d:1.0,act:{falco:{yaw:0}},who:'falco',say:'Morgen fahre ich es aus der Stadt. Und übermorgen gehört mir die Stadt.'},
   {cam:[-1,1.9,-7.6,-1,1.6,-10.6],to:[-1,2.2,-5,-1,1.7,-11],t:4.4,fov:44,act:{falco:{p:{act:'drink'}}},who:'falco',say:'Die Brüder? Die haben mir schon einmal gehört.'}]},
 plan:{set:atPlace('garage',0,-6),clear:12,hour:9,cast:{nino:['nino',2.4,-.2,-.6],mari:['marisol',.6,-1.2,.4,{cross:1}],rafa:['hero',1.0,2.0,PI]},setup(f){f.car('coupe',-2.0,-2.4,0,0x2a5a5c);f.actors.rafa.look='nino';f.actors.nino.look='rafa';f.actors.mari.look='nino'},shots:[
   {cam:[-2.4,1.7,4.4,1.4,1.2,-.4],to:[-1.6,1.6,3.8,1.4,1.3,-.3],t:4,fov:50,mood:3,card:['Kapitel 6','Zwei Millionen']},{cu:'mari',who:'mari',say:'Du hast mir sechs Jahre lang Geld geschickt und kein Wort dazu.'},{cu:'nino',act:{nino:{look:'mari'}},who:'nino',say:'Ich wusste nicht, was auf die Karte soll.'},{cu:'mari',d:1.0,t:2.6,who:'mari',say:'„Ich lebe“ hätte gereicht.'},
   {ots:['rafa','nino'],act:{nino:{look:'rafa'}},who:'nino',say:'Falcos Geländewagen verlässt heute die Stadt, über die Ocean Row. Gepanzert, schwer, und bis unters Dach voll mit unserer Unschuld.'},{cu:'rafa',who:'rafa',say:'Wie hält man so etwas an?'},{cu:'nino',d:1.0,who:'nino',say:'Wie früher. Mit viel zu viel Schwung.'}]},
 geld:{set:atPlace('garage',0,-6),clear:12,hour:17,hideCars:1,cast:{nino:['nino',1.9,.2,-.6],rafa:['hero',.5,1.4,PI],mari:['marisol',2.9,1.6,-1.8]},setup(f){f.actors.rafa.look='nino';f.actors.nino.look='rafa';f.actors.mari.look='nino';const m=new MB;for(let k=0;k<3;k++){m.box(-.9+k*.62,0,-.3,-.36+k*.62,.3,.2,0x3a3228);for(let q=0;q<9;q++)m.box(-.86+k*.62+(q%3)*.16,.3,-.26+Math.floor(q/3)*.15,-.72+k*.62+(q%3)*.16,.36,-.13+Math.floor(q/3)*.15,0x8a9a78)}f.mesh(m.geometry(),.9,.1,-.7,0)},shots:[
   {cam:[-1.6,1.1,1.6,1,.4,-.7],to:[-1.2,1.0,1.2,1,.4,-.7],t:4,fov:44,mood:3,who:'rafa',say:'Zwei Millionen. Es sieht kleiner aus, als ich dachte.'},{cu:'nino',who:'nino',say:'Sechs Jahre wiegen mehr.'},{cu:'mari',who:'mari',say:'Falco kommt es sich holen. Heute Nacht noch.'},{cu:'rafa',d:1.0,who:'rafa',say:'Gut. Ich bin das Warten leid.'}]},
 // ===== Kapitel 7 =====
 nacht1:{set:atPlace('garage'),at:[5,4],hour:21.6,keepHour:true,regen:1,regenBleibt:1,cast:{mari:['marisol',4.2,1.2,.2],rafa:['hero',5.4,2.2,.3]},shots:[
   {cam:[9,1.6,7,4.8,1.3,1.4],to:[7.6,1.6,5.6,4.8,1.4,1.5],t:4,mood:4,sfx:'horn2',card:['Kapitel 7','Die lange Nacht'],act:{mari:{look:[-20,9]},rafa:{look:[-20,9]}}},{cu:'mari',who:'mari',say:'Rafa. Drüben an der Ecke. Das sind keine Kunden.'},
   {cu:'rafa',who:'rafa',say:'Nino bringt das Geld in Sicherheit. Bleib hinter mir.'},{cu:'mari',act:{mari:{look:'rafa'}},who:'mari',say:'Ich repariere Motoren, seit ich zwölf bin. Ich war noch nie hinter jemandem.'}]},
 entfuehrt:{set:atPlace('garage'),at:[5,4],hour:23.6,regen:1,cast:{rafa:['hero',5.6,3.2,.2,{phone:1}]},shots:[
   {cam:[9.6,3.2,8.2,5.6,1.2,3.2],to:[8.8,2.6,7.4,5.6,1.3,3.2],t:3.4,mood:4,who:'rafa',say:'Marisol? Marisol!'},{sfx:'ring',cu:'rafa',d:1.3,t:2.4},{cu:'rafa',d:1.1,who:'falco',say:'Schöne Garage. Nur etwas leer jetzt, nicht wahr?'},
   {cu:'rafa',d:.95,side:-1,who:'rafa',say:'Wenn du sie anfasst, Falco.'},{cu:'rafa',d:.9,who:'falco',say:'Alter Kai, Tor sechs. Du kennst den Weg. Bring das Geld. Bring deinen toten Bruder.'},
   {cam:[2.4,1.7,5.8,5.6,1.5,3.2],to:[-2,6,10,5.6,1.2,3.2],t:4,act:{rafa:{p:{}}},who:'rafa',off:1,say:'Dieselbe Stelle. Derselbe Regen. Diesmal bringe ich die Waffen mit.'}]},
 // ===== Kapitel 8 =====
 otero4:{set:atPlace('waffen'),at:[5,3],hour:4.6,keepHour:true,cast:{otero:['otero',5.2,.6,.6],rafa:['hero',6.3,2.1,-2.5],nino:['nino',7.8,1.2,-1.6]},setup(f){f.actors.rafa.look='otero';f.actors.otero.look='rafa';f.actors.nino.look='rafa'},shots:[
   {cam:[10,1.7,5.4,6.2,1.3,1.2],to:[9,1.6,4.6,6.2,1.35,1.2],t:4,mood:4,card:['Kapitel 8','Tor sechs']},{cu:'otero',who:'otero',say:'Schrot, Maschinenpistole, Weste. Dein Vater würde mich umbringen.'},{cu:'nino',act:{nino:{look:'rafa'}},who:'nino',say:'Ich komme von der Wasserseite. Da kenne ich mich aus.'},{cu:'rafa',d:1.0,who:'rafa',say:'Stirb nicht noch einmal. Das halte ich nicht aus.'}]},
 rettung:{set:[-306,352,0],clear:30,clearCars:16,hideCars:1,hour:5.7,keepHour:true,cast:{mari:['marisol',.4,3.4,PI],rafa:['hero',-1.4,-5,0],nino:['nino',3.2,6.2,PI]},setup(f){f.actors.mari.look='rafa';f.actors.nino.look='mari'},shots:[
   {cam:[-5,1.6,-7,.2,1.2,2],to:[-3.6,1.6,-5.4,.2,1.3,2],t:3.8,fov:46,mood:3,act:{rafa:{go:[-.4,1.9,3.2]}},who:'mari',say:'Ihr habt euch Zeit gelassen.'},{cu:'rafa',act:{rafa:{look:'mari'}},who:'rafa',say:'Verkehr.'},
   {cu:'mari',d:1.0,who:'mari',say:'Falco hat mir alles erzählt. Er redet gern, wenn er glaubt, dass keiner überlebt.'},{cam:[4.6,1.5,2.6,0,1.3,3],to:[4.2,1.5,2.8,-2,1.2,-6],t:2.6,sfx:'horn2',act:{rafa:{look:[-10,-14]},mari:{look:[-10,-14]}},who:'nino',say:'Rafa! Er haut ab! Roter Furia!'},{cu:'rafa',d:1.0,t:2,who:'rafa',say:'Nicht dieses Mal.'}]},
 falco_ende:{set:[312.5,352,0],clear:30,clearCars:16,hideCars:1,hour:6.4,keepHour:true,after:[312.5,360,0],cast:{falco:['falco',-1.6,-1.2,1.2,{hurt:1}],rafa:['hero',1.2,6.5,PI]},setup(f){f.wg=f.car('furia',-3.4,-1.8,.5,0x8a1420);f.wg.dent(0,2.2,16);f.actors.rafa.look='falco';f.actors.falco.look='rafa'},step(f){qualm(f,f.wg)},shots:[
   {cam:[5.5,1.2,9,-1.6,1.1,-1],to:[3.6,1.5,6.6,-1.4,1.3,-1],t:4,mood:4,act:{rafa:{go:[.5,2.2,1.4],p:{aim:1}}},who:'falco',say:'Schieß doch. Dann bist du endlich der, für den dich alle halten.'},{cu:'rafa',d:1.0,act:{rafa:{set:[.5,2.2],look:'falco'}},who:'rafa',say:'Sechs Jahre habe ich mir diesen Moment vorgestellt.'},
   {cu:'falco',d:1.0,who:'falco',say:'Und?'},{cu:'rafa',d:.95,side:-1,act:{rafa:{p:{}}},who:'rafa',say:'Du warst größer.'},
   {cam:[-6.5,2,5,-1,1.2,.4],to:[-7.4,2.6,6.4,-1,1.2,.4],t:4.4,run(f){const c=f.car('police',5.6,-3,-.5,0x15171f);c.siren=true},act:{falco:{p:{hands:1}}},who:'rafa',off:1,say:'Marisol hatte das Tonband laufen lassen. Seine Stimme. Seine Worte. Diesmal ein echtes Geständnis.'}]},
 // ===== Finale =====
 finale:{raum:{k:'villa',hq:'bell',rolle:{don:0},ohne:[1,2,3,4,5]},hour:6.9,cast:{rafa:['hero',0,-2.4,PI],nino:['nino',-1.3,-1.6,PI]},shots:[
   {cam:[-5.6,3.2,-1.2,0,1.2,-11],to:[-3.4,1.8,-4.6,0,1.2,-12],t:5.4,fov:50,mood:4,card:['Letztes Kapitel','Der Stuhl'],act:{rafa:{go:[.3,-10.5,1.3]},nino:{go:[-1.4,-9.8,1.25]}}},
   {cam:[.9,1.35,-11.6,0,1.15,-13.6],to:[.6,1.33,-11.9,0,1.15,-13.6],fov:36,act:{nino:{look:[0,-13.5]}},who:'don',say:'Mein Geld. Mein Verräter. Und ein toter Mann in meinem Salon. Ihr wart fleißig.'},{cu:'nino',who:'nino',say:'Damit sind wir quitt, Don Bellandi.'},
   {cam:[-.9,1.3,-11.7,0,1.15,-13.6],to:[-.6,1.3,-12,0,1.15,-13.6],fov:33,who:'don',say:'Quitt. Ja. Aber ich bin alt, und Falcos Platz ist leer. Dieser Stuhl hier bald auch.'},
   {cu:'rafa',d:1.0,t:2.6},{cu:'nino',side:-1,act:{nino:{look:'rafa'}},who:'nino',say:'Rafa. Draußen wartet Marisol. Der Motor läuft.'},{cam:[1.1,1.4,-12.3,0,1.2,-13.6],fov:34,who:'don',say:'Du hast sechs Jahre für diese Familie gesessen. Nimm Platz. Oder geh. Aber geh nur einmal.'},
   {cu:'rafa',d:.95,t:1,choice:[{id:'morgen',text:'Gehen, bevor es hell ist'},{id:'krone',text:'Platz nehmen',alt:1}]}]},
 ende_morgen:{set:[352,300,0],clear:26,hour:6.75,keepHour:true,after:[316,300,PI/2],cast:{rafa:['hero',1,1.6,PI/2],mari:['marisol',1,.2,PI/2],nino:['nino',1.2,3.2,PI/2]},setup(f){f.actors.rafa.look=[60,-10];f.actors.mari.look=[60,-10];f.actors.nino.look=[60,-10]},shots:[
   {cam:[-4.6,2.1,4.6,30,1,-5],to:[-3.4,1.9,3.6,30,1,-5],t:6,fov:48,mood:3},{two:['nino','rafa'],d:2.4,who:'nino',say:'Und jetzt? Ehrliche Arbeit?'},{cu:'mari',act:{mari:{look:'nino'}},who:'mari',say:'Ich habe zwei Hebebühnen und keine Geduld. Anfang ist um acht.'},
   {cu:'rafa',who:'rafa',say:'Hört ihr das?'},{cu:'nino',act:{nino:{look:'rafa'}},who:'nino',say:'Was?'},{cu:'rafa',d:.95,sfx:'click',act:{rafa:{p:{photo:1}}},who:'rafa',say:'Die Uhr. Sie läuft wieder.'},
   {cam:[-6,2.6,6,30,2,-6],to:[-14,9,12,30,4,-6],t:5.4,still:1,card:['Ende','Ein neuer Morgen']},{cam:[-14,9,12,30,4,-6],to:[-18,14,16,30,6,-6],t:17,lin:1,still:1,credits:'@'}]},
 ende_krone:{raum:{k:'villa',hq:'bell',ohne:[0,3,5]},hour:22,cast:{rafa:['hero',0,-13.55,0,{act:'chair'}],nino:['nino',0,-3,PI]},setup(f){const a=f.actors.rafa;a.fixY=1;a.y=.05},shots:[
   {cam:[0,1.9,-3.2,0,1.3,-13],to:[0,1.6,-9.4,0,1.2,-13.6],t:6.4,lin:1,fov:44,mood:4,card:['Ein Jahr später','']},{cam:[.8,1.35,-11.8,0,1.2,-13.6],to:[.6,1.33,-12,0,1.2,-13.6],fov:36,who:'rafa',say:'Setz dich, Nino.'},
   {cam:[-.8,1.6,-14.6,0,1.5,-6],to:[-.6,1.6,-14.6,0,1.5,-8],t:4,fov:42,act:{nino:{go:[0,-9.6,1.1]}},who:'nino',say:'Ich stehe lieber.'},{cam:[-.9,1.3,-11.8,0,1.2,-13.6],fov:34,who:'rafa',say:'Das habe ich auch einmal gesagt.'},
   {cu:'nino',d:1.0,act:{nino:{set:[0,-9.6,PI]}},who:'nino',say:'Marisol fragt, ob du sonntags kommst. Ich habe gesagt, du hast zu tun.'},{cam:[0,1.45,-12.2,0,1.2,-13.6],to:[0,1.5,-11.2,0,1.2,-13.6],t:4.4,fov:32,sfx:'click',who:'rafa',off:1,say:'Die Uhr steht noch immer auf 23:42.'},
   {cam:[0,2.2,-9,0,1.2,-13.6],to:[0,1.9,-2.2,0,1.3,-13.6],t:5.6,still:1,card:['Ende','Lang lebe der König']},{cam:[0,1.9,-2.2,0,1.3,-13.6],to:[0,1.8,-1.0,0,1.5,-13.6],t:17,lin:1,still:1,credits:'@'}]}
};
const CREDITS=['<b>Six Years Gone</b>','','<i>Es spielten</i>','Rafa Montes','Nino Montes','Marisol','Falco','Don Bellandi','Brocken, Präsident der Eisengeier','Otero','Kommissarin Vega','','<i>Die Uhr des Vaters als sie selbst</i>','','<i>Musik</i>','WELLE 86 · MANGO FM · NACHTFALTER','','<i>Kein Flamingo kam bei den Dreharbeiten zu Schaden.</i>','','<b>Die Stadt bleibt offen.</b>'];
for(const f in FILMS)for(const s of FILMS[f].shots)if(s.credits)s.credits=CREDITS;
function*film(id){let over=false;Film.start(id,()=>over=true);yield;while(!over)yield}
