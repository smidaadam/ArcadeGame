// A* over the maze grid. Returns the first step {c,r} of the shortest walkable route, or null.
const Path=(()=>{
const W=Maze.W,key=(c,r)=>r*W+c;
function next(sc,sr,tc,tr){
 if(sc===tc&&sr===tr)return null;
 const sk=key(sc,sr),h=(c,r)=>Math.abs(c-tc)+Math.abs(r-tr);
 const open=[{c:sc,r:sr,f:h(sc,sr)}],g=new Map([[sk,0]]),from=new Map(),done=new Set();
 while(open.length){
  let bi=0;for(let i=1;i<open.length;i++)if(open[i].f<open[bi].f)bi=i;
  const n=open.splice(bi,1)[0],k=key(n.c,n.r);
  if(done.has(k))continue;done.add(k);
  if(n.c===tc&&n.r===tr){let cur=k;while(from.get(cur)!==sk)cur=from.get(cur);return{c:cur%W,r:(cur/W)|0}}
  for(const[dx,dy]of Maze.D){
   const c=n.c+dx,r=n.r+dy;if(!Maze.walk(c,r,true))continue;
   const nk=key(c,r),ng=g.get(k)+1;
   if(ng<(g.get(nk)??1e9)){g.set(nk,ng);from.set(nk,k);open.push({c,r,f:ng+h(c,r)})}
  }
 }
 return null;
}
return{next};
})();
