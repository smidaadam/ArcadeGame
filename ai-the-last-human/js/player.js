// Player: tile-to-tile movement with a buffered direction, so turns at intersections feel forgiving.
const Player=(()=>{
const T=Maze.T,SPEED=110,P={};
const KEYS={arrowup:'up',w:'up',z:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',q:'left',arrowright:'right',d:'right'};
const V={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
function reset(){Object.assign(P,{c:Maze.start.c,r:Maze.start.r,tc:Maze.start.c,tr:Maze.start.r,t:0,dx:0,dy:0,moving:false,want:null,face:'down',anim:0})}
function go(e,d){
 if(!d||!Maze.walk(e.c+d[0],e.r+d[1],false))return false;
 e.tc=e.c+d[0];e.tr=e.r+d[1];e.dx=d[0];e.dy=d[1];e.moving=true;return true;
}
function pick(e){if(!go(e,e.want)&&(e.dx||e.dy))go(e,[e.dx,e.dy])}
function setDir(name){
 const d=V[name];P.want=d;
 if(P.moving&&d[0]===-P.dx&&d[1]===-P.dy){ // instant reversal mid-corridor
  [P.c,P.tc]=[P.tc,P.c];[P.r,P.tr]=[P.tr,P.r];P.t=1-P.t;P.dx=d[0];P.dy=d[1];
 }
}
function key(e){const n=KEYS[e.key.toLowerCase()];if(!n)return false;setDir(n);return true}
function update(dt){
 Collision.tick(P,SPEED*dt/T,pick);
 if(P.dx||P.dy)P.face=P.dx>0?'right':P.dx<0?'left':P.dy>0?'down':'up';
 if(P.moving)P.anim+=dt*8;
}
function draw(ctx){const p=Collision.pos(P);Sprites.player(ctx,p.x,p.y,P.face,P.anim)}
return{state:P,reset,key,update,draw,target:()=>P.t<.5?{c:P.c,r:P.r}:{c:P.tc,r:P.tr}};
})();
