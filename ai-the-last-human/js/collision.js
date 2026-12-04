// Grid-based movement and collision: entities only ever travel tile to tile through walkable tiles.
const Collision=(()=>{
const T=Maze.T;
const pos=e=>({x:(e.c+(e.tc-e.c)*e.t+.5)*T,y:(e.r+(e.tr-e.r)*e.t+.5)*T});
// Advance e by dist tiles; pick(e) chooses the next tile whenever e reaches a tile centre.
function tick(e,dist,pick){
 while(dist>0){
  if(!e.moving){pick(e);if(!e.moving)return}
  const need=1-e.t;
  if(dist<need){e.t+=dist;return}
  dist-=need;e.c=e.tc;e.r=e.tr;e.t=0;e.moving=false;
 }
}
function hit(a,b){ // smaller-than-tile hitbox so deaths feel fair
 const p=pos(a),q=pos(b);
 return Math.hypot(p.x-q.x,p.y-q.y)<T*.5;
}
return{pos,tick,hit};
})();
