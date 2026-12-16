'use strict';
// World and round logic is independent of the renderer. All timers use simulation time.
const highlighted = w => w===2 || w===5;
let oldPaths=false, clockwork=0, spent=false, sparks=[], surprise='', preview='', pulse=0;
const choices=['巨像对决','星门换位','震荡地带'];
const hints={
  '巨像对决':'双方首位单位体型变大，生命和伤害提高 60%。把盾卫排在首位。',
  '星门换位':'第 4 秒双方前后排镜像换位。留人保护后排。',
  '震荡地带':'每 5 秒中线两侧 2 格内的双方损失 20% 最大生命。远程守卫可避开。'
};
let seed=null;
function roll(){
  if(seed===null)return Math.random();
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296;
}
function forecast(){
  preview=(variant==='chaos'||variant==='arena'&&wave%2===1)
    ? choices[Math.floor(roll()*choices.length)] : '';
}
function resetRound(){
  clockwork=0;spent=false;sparks=[];surprise='';pulse=0;
}
function openRound(){
  resetRound();surprise=preview;preview='';
  if(surprise==='巨像对决'){
    const u=board[0];u.giant=true;u.maxHP*=1.6;u.hp=u.maxHP;
  }
  updateAction();
}
function updateAction(){
  const b=$('action');
  b.hidden=!highlighted(level);
  b.disabled=!active||paused||spent||!enemies.length;
  const title=level===2?'弹飞':'点灯';
  const label=clockwork>0?title+' '+Math.ceil(clockwork)+'s':spent?'已使用':title+' · 1';
  if(b.textContent!==label)b.textContent=label;
  const name=active?surprise:preview;
  $('omen').hidden=!name||ended;
  if(name){
    const next=surprise==='震荡地带'?5*(pulse+1):4;
    const left=active&&name!=='巨像对决'&&next>battleTime?' · '+Math.ceil(next-battleTime)+' 秒':'';
    const text=(active?'异变':'下轮')+' · '+name+left+'　'+hints[name];
    if($('omen').textContent!==text)$('omen').textContent=text;
  }
}
function burst(e,c){
  sparks.push({x:e.x,z:e.z,c,t:0});
}
function rebound(e,amount){
  if(mode==='td'){
    e.p=Math.max(0,e.p-amount);
    Object.assign(e,at(e.p,e.route));
  }else e.z=Math.max(0,e.z-amount);
  e.jump=.55;e.slow=Math.max(e.slow,1.8);burst(e,'#ffeb9a');
}
document.getElementById('action').onclick=()=>{
  if(!highlighted(level)||spent||!active||paused||!enemies.length)return;
  spent=true;clockwork=level===2?4:6;
  for(const e of enemies){
    if(level===2)rebound(e,e.k==='boss'?1.5:3);
    else burst(e,'#ffd383');
  }
  tone(level===2?490:690,.22);
  updateAction();
};
function advanceRound(dt){
  clockwork=Math.max(0,clockwork-dt);
  for(const e of enemies){
    e.jump=Math.max(0,(e.jump||0)-dt);
    if(level===2&&clockwork>0&&!e.bounced&&pads().some(p=>dist(e,p)<.56)){
      e.bounced=true;rebound(e,e.k==='boss'?1:2);
    }
  }
  if(surprise==='星门换位'&&!pulse&&battleTime>=4){
    pulse++;
    for(const u of board.concat(enemies))if(u.hp>0){u.z=15-u.z;burst(u,'#96ebff')}
  }
  if(surprise==='震荡地带'&&battleTime>=5*(pulse+1)){
    pulse++;
    for(const u of board.concat(enemies))if(u.hp>0&&Math.abs(u.z-mid)<=2){
      const loss=.2*(u.maxHP||u.max);u.hp-=loss;Combat.impact(u,'core',loss,0);if(u.hp<=0)Combat.kill(u);
    }
  }
  if(highlighted(level)||surprise)updateAction();
}
function pads(){
  return mode==='arena'?[{x:4,z:7},{x:8,z:7},{x:12,z:7}]:paths.map(r=>r[Math.floor(r.length*.36)]);
}
function spreadSlots(all){
  if(mode==='arena')return all.filter(p=>p.z%2===0);
  // Prefer cells overlooking a bend, then fill gaps, keeping finger targets apart.
  const score=p=>paths.reduce((sum,r)=>sum+r.filter(q=>dist(q,p)<1.5).length,0)+rng(p.x+16*p.z);
  const best=all.slice().sort((a,b)=>score(b)-score(a)),chosen=[];
  for(const spacing of [2,1.41,1]){
    for(const p of best){
      if(chosen.length>=36)return chosen;
      if(chosen.every(q=>dist(p,q)>=spacing))chosen.push(p);
    }
  }
  return chosen;
}
function bridge(x,z){
  if(oldPaths||mode!=='td')return 0;
  if(level===5&&z===12&&x>=7&&x<=13)return .85*Math.sin(Math.PI*(x-7)/6);
  if(level===2&&z===4&&x>=2&&x<=6)return .65*Math.sin(Math.PI*(x-2)/4);
  return 0;
}
function specialRoutes(){
  if(level===5)return [
    [[0,2],[5,2],[5,5],[2,5],[2,9],[7,9],[7,12],[13,12],[13,8],[15,8]],
    [[15,0],[10,0],[10,3],[13,3],[13,6],[9,6],[9,9],[7,9],[7,12],[13,12],[13,8],[15,8]],
    [[0,14],[4,14],[4,12],[7,12],[7,9],[7,6],[9,6],[9,3],[10,3],[13,3],[13,6],[11,6],[11,8],[15,8]],
    [[15,15],[10,15],[10,14],[7,14],[7,12],[13,12],[13,8],[15,8]]
  ];
  return [
    [[0,1],[6,1],[6,4],[2,4],[2,8],[6,8],[6,12],[10,12],[10,15],[8,15]],
    [[15,1],[10,1],[10,4],[13,4],[13,8],[10,8],[10,12],[6,12],[6,15],[8,15]],
    [[0,11],[4,11],[4,8],[6,8],[6,6],[10,6],[10,8],[13,8],[13,13],[10,13],[10,15],[8,15]],
    [[15,10],[13,10],[13,8],[10,8],[10,12],[6,12],[6,15],[8,15]]
  ];
}
function canRestart(){
  return ended||(!active&&!board.length&&!bench.length&&!wave&&!reinforcements&&coins===24)||
    confirmAction('当前布阵和本局进度将被重置，继续吗？');
}
function clearDrag(){
  if(drag)drag.ghost.remove();
  drag=null;
}
function validPrep(s){
  const waves={td:15,survival:20,boss:6};
  const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
  const id=t=>int(t,0,D.length-1);
  if(!s||s.version!==4||!['td','survival','boss','arena','chaos','siege'].includes(s.variant)||
    !int(s.level,0,9)||!int(s.rank,3,8)||!int(s.coins,0,1e7)||!int(s.life,1,20)||
    !int(s.xp,0,xpNeed[s.rank]-1)||!int(s.freeRoll,0,100)||!int(s.uid,0,1e8)||
    !int(s.wave,0,(waves[s.variant]||10)-1)||
    !int(s.difficulty===undefined?0:s.difficulty,0,2)||typeof s.locked!=='boolean'||
    !int(s.enemyCore===undefined?60:s.enemyCore,1,60)||!int(s.reinforcements===undefined?0:s.reinforcements,0,3)||
    s.mode!==(['arena','chaos','siege'].includes(s.variant)?'arena':'td')||
    !Array.isArray(s.shop)||s.shop.length!==5||!s.shop.every(t=>t===null||id(t))||
    !Array.isArray(s.perks)||!s.perks.every(k=>augments.some(a=>a.id===k))||
    !Array.isArray(s.board)||!Array.isArray(s.bench)||s.bench.length>8||s.board.length>s.rank||
    (s.offers!=null&&(!Array.isArray(s.offers)||s.offers.length!==3||new Set(s.offers).size!==3||
      !s.offers.every(k=>augments.some(a=>a.id===k))))||
    (s.preview&&!choices.includes(s.preview)))return false;
  const units=s.board.concat(s.bench);
  return units.every(u=>u&&int(u.id,1,s.uid)&&id(u.t)&&int(u.star,1,3)&&int(u.power,0,3)&&
    !u.temporary&&!u.giant&&Number.isFinite(u.cd))&&new Set(units.map(u=>u.id)).size===units.length&&
    s.board.every(u=>int(u.x,0,15)&&int(u.z,0,15))&&
    new Set(s.board.map(u=>key(u.x,u.z))).size===s.board.length;
}
function cleanRecord(v){
  const result={};
  if(v&&typeof v==='object')for(const k of Object.keys(v)){
    if([1,2,3].includes(v[k]))result[k]=v[k];
  }
  return result;
}
