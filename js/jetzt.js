'use strict';
// ---------- Start der neuen Teile, nachdem alles andere steht ----------
const Jetzt={L:[],init(s){for(const f of this.L)try{f(s)}catch(e){console.error('Jetzt',e)}}};
Jetzt.L.push(()=>Schuetze.init());
