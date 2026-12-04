// Difficulty depends on score only: [min score, active robots, robot speed px/s]
const Difficulty=(()=>{
const TABLE=[[0,1,90],[200,2,100],[500,3,110],[800,4,120],[1200,5,130]];
function get(score){let i=0;for(let k=0;k<TABLE.length;k++)if(score>=TABLE[k][0])i=k;return{level:i+1,robots:TABLE[i][1],speed:TABLE[i][2]}}
return{get};
})();
