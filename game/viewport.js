'use strict';
function changeWorld(next){
  if(next!==level&&canRestart())init(next);
}
function setSceneControls(){
  for(const b of document.querySelectorAll('[data-go]')){
    b.onclick=()=>changeWorld(+b.dataset.go);
    b.setAttribute('aria-pressed',String(+b.dataset.go===level));
  }
  $('gallery').disabled=!Diorama.available;
  $('gallery').title=Diorama.available?'旋转模型并预览动作':'立体模型尚未就绪，需支持 WebGL2';
  const button=$('graphics');
  button.hidden=!hasStage(level);
  button.disabled=!Diorama.available;
  button.textContent=Diorama.available&&Diorama.enabled?'切回经典画面':Diorama.available?'开启立体场景':'经典画面';
  button.onclick=()=>{Diorama.toggle();setSceneControls();refreshPictures()};
}
function refreshPictures(){
  for(const k of Object.keys(portraitCache))delete portraitCache[k];
  for(const b of document.querySelectorAll('button.card[data-source]')){
    const i=+b.dataset.index,u=b.dataset.source==='bench'?bench[i]:null;
    const t=u?u.t:shop[i];
    if(t!=null)b.innerHTML=cardHTML(t,u);
  }
  if($('collection').open)showArchive();
}
function radar(){
  const map=$('radar');
  map.hidden=zoom<=1.03&&!panX&&!panY;
  if(map.hidden)return;
  const c=map.getContext('2d');
  c.clearRect(0,0,168,168);
  c.lineWidth=5;c.strokeStyle='#c9a475';
  if(mode==='td')for(const r of paths){
    c.beginPath();for(const p of r)c.lineTo(9+p.x*10,9+p.z*10);c.stroke();
  }
  for(const u of [...board,...enemies]){
    c.fillStyle=u.k?'#ff674b':'#79fadd';c.beginPath();c.arc(9+u.x*10,9+u.z*10,4,0,7);c.fill();
  }
  c.beginPath();c.strokeStyle='#fff6bb';c.lineWidth=2;
  for(const [x,y] of [[0,0],[cv.width,0],[cv.width,cv.height],[0,cv.height]]){
    const a=(x-cx)/scale,b=(y-cy)/(pitch*scale);
    c.lineTo(84+10*(a*Math.cos(angle)+b*Math.sin(angle)),84+10*(b*Math.cos(angle)-a*Math.sin(angle)));
  }
  c.closePath();c.stroke();
}
function circle(x,y,r,color){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
}
function glow(x,y,z,size,c){
  const [a,b]=proj(x,y,z),r=size*scale;
  const grad=ctx.createRadialGradient(a,b,0,a,b,r);
  grad.addColorStop(0,c+'a8');grad.addColorStop(.3,c+'47');grad.addColorStop(1,c+'00');
  circle(a,b,r,grad);
}
function effects(dt,three){
  radar();
  ctx.save();
  if(three){
    ctx.globalCompositeOperation='lighter';
    Realms.particles(level,Combat.time);
    if(level===5){
      for(const [x,z] of lights)glow(x,1.28,z,clockwork?3.4:1.397,'#ff9c26');
      const t=Combat.time;
      for(let i=0;i<51;i++){
        const x=rng(i)*20-2+.216*Math.sin(i+t),z=rng(2*i+5)*17;
        const [a,b]=proj(x,.564+1.467*rng(i+61)+.21*Math.cos(t+i),z);
        circle(a,b,1.196+.682*Math.cos(t+i),i%2?'#fff199ab':'#92ffc880');
      }
    }
    if(mode==='td'){
      const core=path[path.length-1];glow(core.x,.61,core.z,.951,'#67ffff');
    }
    for(const e of enemies)if(e.slow>0||e.burn>0)glow(e.x,.27,e.z,.762,e.burn>0?'#ff612e':'#5ad8ff');
    ctx.globalCompositeOperation='source-over';
    for(const u of [...board,...enemies]){
      if(mode==='arena'&&active&&u.hp<=0)continue;
      const p=proj(u.x,.065+(u.k?bridge(u.x,u.z):0),u.z);
      ctx.beginPath();ctx.ellipse(p[0],p[1],scale*.397,scale*.146,0,0,7);
      ctx.fillStyle='#1e112c42';ctx.fill();
    }
  }
  if(surprise==='震荡地带'){
    ctx.beginPath();
    for(const [x,z] of [[-.5,5.5],[15.5,5.5],[15.5,9.5],[-.5,9.5]]){
      const p=proj(x,.13,z);ctx.lineTo(p[0],p[1]);
    }
    ctx.closePath();ctx.fillStyle=battleTime%5>4?'#ff35164a':'#ff613121';ctx.fill();ctx.strokeStyle='#ff704f';ctx.stroke();
  }
  if(highlighted(level)&&clockwork){
    for(const p of level===2?pads():enemies){
      const [x,y]=proj(p.x,.16,p.z);
      ctx.strokeStyle=level===2?'#fffc92':'#ffbb59';ctx.lineWidth=2.8;
      ctx.beginPath();ctx.ellipse(x,y,scale*.583,scale*.291,0,0,7);ctx.stroke();
    }
  }
  if(!paused)for(const b of sparks)b.t+=dt;
  for(const b of sparks){
    for(let i=0;i<9;i++){
      const p=proj(b.x+Math.cos(i*4)*b.t*1.8,.29+2.87*b.t-4.19*b.t*b.t,b.z+Math.sin(i*4)*b.t*1.8);
      circle(p[0],p[1],Math.max(.1,scale*.069*(1-b.t/.53)),b.c);
    }
  }
  sparks=sparks.filter(b=>b.t<.53);
  ctx.restore();
}
