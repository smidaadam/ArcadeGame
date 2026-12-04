// Collectibles disappear on pickup and respawn on a random valid tile.
const Collectibles=(()=>{
const TYPES={dot:{pts:10,n:18},chip:{pts:50,n:3},gold:{pts:200,n:1}};
let items=[],goldTimer=5;
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function free(c,r){
 if(items.some(i=>i.c===c&&i.r===r))return false;
 const p=Player.state;if((p.c===c&&p.r===r)||(p.tc===c&&p.tr===r))return false;
 return!Robots.list.some(e=>(e.c===c&&e.r===r)||(e.tc===c&&e.tr===r));
}
function spawn(type){
 let pool=type==='chip'&&Math.random()<.6?Maze.deadEnds.filter(t=>free(t.c,t.r)):[];
 if(!pool.length)pool=Maze.tiles.filter(t=>free(t.c,t.r));
 if(pool.length){const t=rnd(pool);items.push({c:t.c,r:t.r,type})}
}
function reset(){items=[];goldTimer=5;for(const k of['dot','chip'])for(let i=0;i<TYPES[k].n;i++)spawn(k)}
function update(dt){
 let pts=0;const p=Collision.pos(Player.state);
 for(const it of items.slice()){
  if(Math.hypot((it.c+.5)*Maze.T-p.x,(it.r+.5)*Maze.T-p.y)<14){
   items.splice(items.indexOf(it),1);pts+=TYPES[it.type].pts;
   if(it.type==='gold')goldTimer=6+Math.random()*8;else spawn(it.type);
  }
 }
 if(!items.some(i=>i.type==='gold')){goldTimer-=dt;if(goldTimer<=0)spawn('gold')}
 return pts;
}
function draw(ctx,time){
 const T=Maze.T;
 for(const it of items){
  const x=(it.c+.5)*T,y=(it.r+.5)*T;
  if(it.type==='dot'){ctx.shadowColor='#38E8FF';ctx.shadowBlur=8;ctx.fillStyle='#38E8FF';ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fill();ctx.shadowBlur=0}
  else{const g=it.type==='gold',a=g?'#FFB020':'#BD65FF',b=g?'#FFF0B0':'#EBD0FF',s=2*Math.sin(time*4+it.c);
   ctx.shadowColor=a;ctx.shadowBlur=10;ctx.fillStyle=a;ctx.fillRect(x-9,y-6+s,18,12);ctx.shadowBlur=0;
   ctx.fillStyle='#1b1030';ctx.fillRect(x-6,y-3+s,12,6);ctx.fillStyle=b;ctx.fillRect(x-2,y-2+s,4,4)}
 }
}
return{reset,update,draw};
})();
