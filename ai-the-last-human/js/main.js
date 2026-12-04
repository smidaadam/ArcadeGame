const MUSEUM_URL='../index.html'; // back to the games hub
const $=id=>document.getElementById(id);
$('museum').href=MUSEUM_URL;
$('b-start').onclick=$('b-again').onclick=$('b-restart').onclick=Game.start;
$('b-resume').onclick=Game.toggle;
$('b-menu').onclick=Game.menu;
addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(k==='escape'||k==='p'){Game.toggle();return}
 if(Player.key(e)||k===' ')e.preventDefault();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)Game.pause()});
