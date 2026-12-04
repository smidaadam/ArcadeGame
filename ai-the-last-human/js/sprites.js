// Placeholder pixel sprites drawn in code. To use your own art, drop assets/player.png and
// assets/robot.png (sprite sheets) and adjust CFG: fw/fh = frame size, cols = frames per row,
// rows = which sheet row holds each facing direction.
const Sprites=(()=>{
const CFG={
 player:{fw:32,fh:32,cols:4,rows:{down:0,left:1,right:1,up:0}},
 robot:{fw:32,fh:32,cols:4,rows:{down:0,left:1,right:2,up:3}}
},img={},SIZE=26;
for(const n of Object.keys(CFG)){const i=new Image();i.onload=()=>img[n]=i;i.src='assets/'+n+'.png'}
function sheet(ctx,n,x,y,dir,f){
 const c=CFG[n];
 ctx.drawImage(img[n],(f%c.cols)*c.fw,c.rows[dir]*c.fh,c.fw,c.fh,x-SIZE/2,y-SIZE/2,SIZE,SIZE);
}
function player(ctx,x,y,dir,anim){
 const f=Math.floor(anim)%2;
 if(img.player)return sheet(ctx,'player',x,y,dir,Math.floor(anim));
 ctx.save();ctx.translate(Math.round(x-12),Math.round(y-12));
 ctx.fillStyle='#FFD83D';ctx.fillRect(5,3,14,15);
 ctx.fillRect(6,18+f,4,4);ctx.fillRect(14,18+(1-f),4,4);
 ctx.fillStyle='#1b1030';
 if(dir==='down')ctx.fillRect(7,8,10,4);else if(dir==='left')ctx.fillRect(5,8,8,4);else if(dir==='right')ctx.fillRect(11,8,8,4);
 ctx.restore();
}
function robot(ctx,x,y,dir,anim){
 const f=Math.floor(anim)%2;
 if(img.robot)return sheet(ctx,'robot',x,y,dir,Math.floor(anim));
 ctx.save();ctx.translate(Math.round(x-12),Math.round(y-12));
 ctx.fillStyle='#FF354F';ctx.fillRect(4,9,16,11);ctx.fillRect(2,12+f,3,8);ctx.fillRect(19,12+(1-f),3,8);
 ctx.fillStyle='#3a4256';ctx.fillRect(6,2,12,9);
 if(dir!=='up'){ctx.fillStyle='#8CFBFF';
  if(dir==='down'){ctx.fillRect(8,5,3,3);ctx.fillRect(13,5,3,3)}
  else if(dir==='left'){ctx.fillRect(6,5,3,3);ctx.fillRect(10,5,3,3)}
  else{ctx.fillRect(11,5,3,3);ctx.fillRect(15,5,3,3)}}
 ctx.restore();
}
return{player,robot};
})();
