// Robots enter one at a time from the top-centre entrance and chase the player with A*.
const Robots=(()=>{
const T=Maze.T,list=[],DELAY=3.5; // seconds between entries (frozen while paused)
let timer=0,seen=0;
function reset(){list.length=0;timer=2;seen=0}
function pick(e){ // route recalculated at every tile centre
 const t=Player.target(),s=Path.next(e.c,e.r,t.c,t.r);
 if(!s)return;
 e.tc=s.c;e.tr=s.r;e.dx=s.c-e.c;e.dy=s.r-e.r;e.moving=true;
}
function update(dt,st){
 const d=Difficulty.get(st.score);timer-=dt;
 if(list.length<d.robots&&timer<=0){
  const{c,r}=Maze.entrance;list.push({c,r,tc:c,tr:r,t:0,dx:0,dy:1,moving:false,anim:0});seen++;timer=DELAY;
 }
 for(const e of list){Collision.tick(e,d.speed*dt/T,pick);e.anim+=dt*8}
 st.robotsSeen=seen;
}
function draw(ctx){
 for(const e of list){const p=Collision.pos(e);
  Sprites.robot(ctx,p.x,p.y,e.dy>0?'down':e.dy<0?'up':e.dx<0?'left':'right',e.anim)}
}
return{list,reset,update,draw};
})();
