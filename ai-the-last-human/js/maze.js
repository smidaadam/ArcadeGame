// Fixed 25x21 maze. Rows are the left 12 columns + centre column; the right side is mirrored.
// '#' wall, '.' path, 'P' player start, 'E' robot-only entrance (top centre).
const Maze=(()=>{
const T=32,W=25,H=21,D=[[1,0],[-1,0],[0,1],[0,-1]];
const L=['#############','#............','#.###.#####.#','#.#.........#','#.#.#.#####.#','#...#...#...#','#.#####.#.###','#.......#....','#.#####.#.##.','#.....#...#..','#.###.#.#.#..','#.....#...#..','#.#####.#.##.','#.......#....','#.###.#####.#','#...#.......P','#.#.#.#####.#','#.#.........#','#.###.###.#.#','#............','#############'];
let g,tiles=[],deadEnds=[],cache;
const wall=(c,r)=>c<0||r<0||c>=W||r>=H||g[r][c]==='#';
const walk=(c,r,robot)=>!wall(c,r)&&(robot||g[r][c]!=='E');
function build(){
 g=L.map(l=>{const a=l.slice(0,12);return(a+l[12]+[...a].reverse().join('')).split('')});
 g[0][12]='E';
 const seen=new Set([15*W+12]),q=[[12,15]];
 while(q.length){const[c,r]=q.pop();for(const[dx,dy]of D){const m=c+dx,n=r+dy;if(!wall(m,n)&&!seen.has(n*W+m)){seen.add(n*W+m);q.push([m,n])}}}
 tiles=[];deadEnds=[];
 for(let r=0;r<H;r++)for(let c=0;c<W;c++){
  if(g[r][c]!=='#'&&!seen.has(r*W+c))g[r][c]='#'; // seal unreachable pockets
  if(walk(c,r,false)){tiles.push({c,r});if(D.filter(([x,y])=>walk(c+x,r+y,false)).length===1)deadEnds.push({c,r})}
 }
 cache=document.createElement('canvas');cache.width=W*T;cache.height=H*T;
 const x=cache.getContext('2d');x.fillStyle='#0a1426';
 for(let r=0;r<H;r++)for(let c=0;c<W;c++)if(g[r][c]==='#')x.fillRect(c*T,r*T,T,T);
 x.fillStyle='#1769AA';
 for(let r=0;r<H;r++)for(let c=0;c<W;c++)if(g[r][c]!=='#'){
  const px=c*T,py=r*T;
  if(wall(c-1,r))x.fillRect(px,py,3,T);if(wall(c+1,r))x.fillRect(px+T-3,py,3,T);
  if(wall(c,r-1))x.fillRect(px,py,T,3);if(wall(c,r+1))x.fillRect(px,py+T-3,T,3);
 }
 x.fillStyle='#FF354F';x.fillRect(12*T+4,0,T-8,4); // entrance marker
}
build();
return{T,W,H,D,wall,walk,draw:c=>c.drawImage(cache,0,0),get tiles(){return tiles},get deadEnds(){return deadEnds},start:{c:12,r:15},entrance:{c:12,r:0}};
})();
