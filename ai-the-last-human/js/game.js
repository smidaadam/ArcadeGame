// Game loop and states: menu, playing, paused, over. Pausing just stops updating the simulation.
const Game=(()=>{
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const BEST='ai-last-human-best';
let state='menu',last=0,s,best=0,time=0;
try{best=+localStorage.getItem(BEST)||0}catch(e){}
function fresh(){s={score:0,collected:0,level:1,maxLevel:1,robotsSeen:0};Player.reset();Robots.reset();Collectibles.reset();UI.hud(s,best)}
function set(n){state=n;UI.show(n)}
function start(){fresh();set('playing')}
function over(){
 const isNew=s.score>best;
 if(isNew){best=s.score;try{localStorage.setItem(BEST,best)}catch(e){}}
 UI.over(s,best,isNew);set('over');
}
function update(dt){
 Player.update(dt);
 const pts=Collectibles.update(dt);
 if(pts){s.score+=pts;s.collected++;const d=Difficulty.get(s.score);s.level=d.level;s.maxLevel=Math.max(s.maxLevel,d.level)}
 Robots.update(dt,s);
 if(Robots.list.some(r=>Collision.hit(Player.state,r)))over();
 UI.hud(s,best);
}
function render(){
 ctx.imageSmoothingEnabled=false;ctx.fillStyle='#080D19';ctx.fillRect(0,0,cv.width,cv.height);
 Maze.draw(ctx);Collectibles.draw(ctx,time);Robots.draw(ctx);Player.draw(ctx);
}
function frame(t){
 const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(state==='playing'){time+=dt;update(dt)}
 render();requestAnimationFrame(frame);
}
fresh();requestAnimationFrame(frame);
return{start,menu:()=>set('menu'),
 toggle(){if(state==='playing')set('paused');else if(state==='paused')set('playing')},
 pause(){if(state==='playing')set('paused')}};
})();
