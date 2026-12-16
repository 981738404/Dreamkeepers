'use strict';
// Presentation clock runs independently of the combat step. A defeated unit leaves
// targeting immediately, but a pose snapshot survives until its animation ends.
const Combat=(()=>{
  const colors={arrow:'#62fff0',guard:'#ffd789',bomb:'#ff903b',frost:'#70e3ff',
    mage:'#dfacff',buff:'#b6ff83',chain:'#bf9cff',fire:'#ff672d',claw:'#ff6963',core:'#ffe586'};
  let time=0,motion=new WeakMap(),fallen=[],impacts=[],traces=[];
  const visual=u=>{
    if(!motion.has(u))motion.set(u,{strike:-10,hit:-10,angle:0});
    return motion.get(u);
  };
  function anchor(u){
    const isEnemy=!!u.k;
    return {x:u.x,z:u.z,y:isEnemy?Diorama.enemyY(u)+Diorama.enemySize(u)*.63:.82};
  }
  function impact(target,kind,amount,delay,source){
    const m=visual(target);
    m.hit=time+delay;
    m.angle=source?Math.atan2(target.x-source.x,target.z-source.z):0;
    impacts.push({...anchor(target),kind,amount,start:m.hit,angle:m.angle});
    if(impacts.length>80)impacts.shift();
  }
  function attack(source,target,kind,amount){
    const delay=kind==='chain'?.035:kind==='guard'||kind==='claw'?.075:kind==='bomb'?.178:.11;
    const pose=visual(source);
    pose.strike=time;pose.kind=kind;
    pose.facing=Math.atan2(target.x-source.x,target.z-source.z);
    traces.push({from:anchor(source),to:anchor(target),kind,start:time,delay});
    if(traces.length>48)traces.shift();
    impact(target,kind,amount,delay,source);
  }
  function kill(u){
    const pose=visual(u);
    if(pose.dead)return;
    pose.dead=true;
    const start=Math.max(time,pose.hit);
    const next=u.k&&mode==='td'?at(u.p+.07,u.route):null;
    const facing=next?Math.atan2(next.x-u.x,next.z-u.z):pose.facing??u.face??angle+.12;
    fallen.push({u:{...u},start,duration:u.k==='boss'?1.28:.76,y:u.k?Diorama.enemyY(u):.1,
      facing,angle:pose.angle});
    if(fallen.length>24)fallen.shift();
    tone(u.k==='boss'?91:173,u.k==='boss'?.22:.074);
  }
  function update(dt){
    time+=dt;
    traces=traces.filter(t=>time<t.start+t.delay+.155);
    impacts=impacts.filter(t=>time<t.start+.54);
    fallen=fallen.filter(d=>time<d.start+d.duration);
  }
  function pose(u){
    const p=visual(u),hitTime=time-p.hit,attackTime=time-p.strike;
    const recoil=hitTime>=0&&hitTime<.28?Math.sin(Math.PI*hitTime/.28)*(1-hitTime/.28):0;
    const swing=clamp(attackTime/.36,0,1);
    const strike=swing<.28?Math.sin(swing/.28*1.57):Math.cos((swing-.28)/.72*1.57);
    return {strike,flash:hitTime>=0?Math.max(0,1-hitTime/.16):0,
      recoil,heading:p.angle,facing:p.facing,kind:p.kind};
  }
  const tau=Math.PI*2;
  function stroke(points,color,width){
    ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function spark(x,y,a,r,color,ratio=.24){
    const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x+dx,y+dy);
    ctx.lineTo(x-dy*ratio,y+dx*ratio);ctx.lineTo(x-dx*.57,y-dy*.57);
    ctx.lineTo(x+dy*ratio,y-dx*ratio);ctx.closePath();ctx.fill();
  }
  function ring(x,y,r,c,width,flat=.51){
    ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();
    ctx.ellipse(x,y,r,r*flat,0,0,tau);ctx.stroke();
  }
  function trail(t,k){
    const {from,to,delay,kind}=t;
    const a=proj(from.x,from.y,from.z),b=proj(to.x,to.y,to.z);
    const age=time-t.start,f=Math.min(1,age/delay),c=colors[kind];
    ctx.globalAlpha=clamp(1-(age-delay)/.155,0,1);
    if(kind==='guard'||kind==='claw'){
      const facing=Math.atan2(b[1]-a[1],b[0]-a[0]);
      const radius=Math.max(k*.54,Math.hypot(b[1]-a[1],b[0]-a[0]));
      const layers=kind==='claw'?3:1;
      for(let n=0;n<layers;n++){
        const fan=Array.from({length:21},(_,i)=>{
          const q=facing-1.2+f*.86+i*.054;
          return [a[0]+Math.cos(q)*radius,a[1]+Math.sin(q)*radius+(n-1)*.07*k];
        });
        stroke(fan,c,.085*k);stroke(fan.slice(4),'#fffacf',.028*k);
      }
    }else if(kind==='chain'||kind==='mage'){
      for(let branch=0;branch<2;branch++){
        const zig=Array.from({length:13},(_,i)=>{
          const r=i/12;
          return [a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r+
            Math.sin(r*Math.PI)*(rng(i+branch*13+Math.floor(age*24))-.5)*.49*k];
        });
        stroke(zig,c,.066*k);stroke(zig,'#fffaff',.019*k);
      }
    }else{
      const bez=i=>{
        const p=Math.max(0,f-i*.046);
        return [a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p-Math.sin(p*Math.PI)*k*(kind==='bomb'?.83:.14)];
      };
      const points=Array.from({length:9},(_,i)=>bez(i));
      const [x,y]=points[0];
      stroke(points,c,k*(kind==='fire'?.12:.047));stroke(points.slice(0,6),'#fffbd1',.018*k);
      circle(x,y,k*(kind==='bomb'?.131:.071),c);circle(x,y,k*.041,'#fffbe6');
    }
  }
  function classic(u){
    const {strike,recoil,heading,facing}=pose(u);
    const x=u.x+Math.sin(facing||0)*strike*.18+Math.sin(heading)*recoil*.26;
    const z=u.z+Math.cos(facing||0)*strike*.18+Math.cos(heading)*recoil*.26;
    const [px,py]=proj(x,0,z);
    ctx.save();ctx.translate(px,py);
    ctx.rotate((strike*.116-recoil*.17)*Math.sin((facing||0)-angle));
    ctx.translate(-px,-py);
    if(u.k)monster({...u,x,z});else model({...u,x,z});
    drawFaces();ctx.restore();
  }
  function paint(three){
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    const k=clamp(scale,28,340);
    for(const d of fallen){
      const f=clamp((time-d.start)/d.duration,0,1),u=d.u;
      const [x,y]=proj(u.x,d.y+.13,u.z),size=k*(u.k==='boss'?1.68:.85);
      if(!three&&f<.65){
        // Keep the classic projection as a fading silhouette during its fall.
        ctx.save();ctx.translate(x,y);ctx.rotate(f*1.8);ctx.scale(1-f*.6,1-f);
        ctx.translate(-x,-y);ctx.globalAlpha=1-f;
        if(u.k)monster(u);else model(u);
        drawFaces();ctx.restore();
      }
      if(f<=.17)continue;
      const a=(f-.17)/.83;
      const palette=level===2?['#ff918f','#ffe276','#83fce5','#b995ff']:
        u.k?['#ffbf4c','#fff8b5','#ff7260','#ffefcf']:['#b3ebff','#6dcbff','#d9bcff','#fff4ba'];
      ctx.globalAlpha=1-a;
      ring(x,y,size*(.26+.78*Math.sqrt(a)),palette[0],Math.max(1,(1-a)*size*.044));
      for(let i=0;i<(u.k==='boss'?34:17);i++){
        const q=i*2.399,r=size*(.4+rng(i)*.83)*Math.sqrt(a);
        const px=x+Math.cos(q)*r,py=y+Math.sin(q)*r*.45-size*((1.6+rng(i+4))*a-2.24*a*a+.2);
        spark(px,py,q+a*7,size*(1-a)*(.046+rng(i+1)*.098),palette[i%4],.48);
      }
      ctx.globalAlpha=1;
    }
    ctx.globalCompositeOperation='lighter';
    for(const t of traces)trail(t,k);
    for(const m of impacts){
      const age=time-m.start;if(age<0||age>.32)continue;
      const f=age/.32,c=colors[m.kind]||colors.core;
      const [x,y]=proj(m.x,m.y,m.z);
      const r=k*(m.kind==='bomb'||m.kind==='core'?1.44:.78);
      ctx.globalAlpha=1-f;
      if(f<.72)glow(m.x,m.y,m.z,.51*(1-f),c);
      ring(x,y,r*(.16+.56*f),c,Math.max(1,k*.026*(1-f)),.77);
      for(let j=0;j<10;j++){
        const q=j*tau/10+.4,dist=r*Math.sqrt(f)*(.38+.47*rng(j));
        spark(x+Math.cos(q)*dist,y+Math.sin(q)*dist,q,r*(1-f)*(j%2?.117:.238),j%2?c:'#fffce0');
      }
    }
    ctx.globalCompositeOperation='source-over';
    for(const m of impacts){
      const f=(time-m.start)/.54;
      if(f<0||!m.amount||zoom<1.4)continue;
      ctx.globalAlpha=Math.min(1,(1-f)*3);
      label('−'+Math.round(m.amount),m.x,m.y+.5+f*.76,m.z,'#fff1c2',clamp(k*.16,17,32));
    }
    ctx.restore();
  }
  function reset(){motion=new WeakMap();fallen=[];traces=[];impacts=[]}
  return {classic,get time(){return time},get fallen(){return fallen},get impacts(){return impacts},pose,attack,impact,kill,update,paint,reset};
})();
