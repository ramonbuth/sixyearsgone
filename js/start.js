'use strict';
if(!window.THREE)$('play').textContent='3D-Bibliothek konnte nicht geladen werden';else G.boot().catch(e=>{console.error(e);$('play').textContent='3D startet hier nicht: '+(e.message||e)});
