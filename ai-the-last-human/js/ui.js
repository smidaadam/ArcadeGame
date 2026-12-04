const UI=(()=>{
const $=id=>document.getElementById(id);
const show=state=>{for(const n of['menu','paused','over'])$(n).classList.toggle('hidden',n!==state)};
function hud(s,best){$('hs').textContent=s.score;$('hb').textContent=Math.max(best,s.score);$('hl').textContent=s.level;$('hr').textContent=s.robotsSeen}
function over(s,best,isNew){
 const row=(a,b)=>`<dt>${a}</dt><dd>${b}</dd>`;
 $('stats').innerHTML=row('Final score',s.score)+row(isNew?'New best':'Best score',best)+row('Items collected',s.collected)+row('Highest threat level',s.maxLevel)+row('Robots encountered',s.robotsSeen);
}
return{show,hud,over};
})();
