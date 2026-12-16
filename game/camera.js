'use strict';
// Ground-plane camera. World coordinates are shared by gestures, picking, HUD and WebGL.
const hasStage=w=>Number.isInteger(w)&&w>=0&&w<themes.length;
let pitch=.53,rise=.85,pinching=false;
const camera=(()=>{
  const fingers=new Map();
  let x=7.5,z=7.5,follow=true,lock=null,subject=null,hold=0,autoZoom=false,lastTap=null;
  let turnTo=null,framedUnit=null,framedTarget=null,userAngle=false;
  const limitZoom=v=>clamp(v,.8,6);
  function home(){
    turnTo=framedUnit=framedTarget=null;userAngle=false;
    x=z=mid;zoom=1;angle=hasStage(level)?-.25:-.64;
    lock=null;subject=null;hold=0;autoZoom=false;panX=panY=0;
  }
  function manual(){
    turnTo=framedUnit=framedTarget=null;
    autoZoom=false;lock=null;subject=null;hold=0;
    if(active)follow=false;
  }
  function frame(w,h,dt=0){
    if(active&&follow&&!paused&&!drag&&!fingers.size){
      const live=board.filter(u=>mode==='td'||u.hp>0);
      hold-=dt;
      if(hold<=0||!live.includes(lock)){
        let score=Infinity;
        for(const u of live){
          const closest=enemies.reduce((d,e)=>Math.min(d,dist(u,e)),Infinity);
          const s=closest/Math.max(rangeOf(u),1.7)-(lock===u?.31:0);
          if(s<score){score=s;lock=u}
        }
        if(!live.includes(lock))lock=live[0];
        hold=1.55;
      }
      if(lock){
        const nearby=enemies.filter(e=>e.hp>0).sort((a,b)=>dist(lock,a)-dist(lock,b))[0];
        const inRange=nearby&&dist(nearby,lock)<4.8;
        if(!subject||!enemies.includes(subject)||inRange)subject=nearby;
        const death=Combat.fallen.find(d=>d.u.k&&Combat.time-d.start<.52&&dist(d.u,{x,z})<3);
        const aim=death?.u||subject||lock;
        const focus=dist(aim,lock)>4.8?.91:.45;
        // One measured turn per duel if the two silhouettes would coincide on screen.
        if(!userAngle&&!death&&inRange&&(lock!==framedUnit||nearby!==framedTarget)){
          const dx=nearby.x-lock.x,dz=nearby.z-lock.z;
          const side=dx*Math.cos(angle)-dz*Math.sin(angle),depth=dx*Math.sin(angle)+dz*Math.cos(angle);
          const turn=Math.atan2(side<0?depth:-depth,Math.abs(side));
          const margin=Math.max(0,Math.abs(turn)-.43);
          turnTo=angle+Math.sign(turn)*Math.min(.96,margin);
          framedUnit=lock;framedTarget=nearby;
        }
        if(!userAngle&&turnTo!==null&&!death){
          const delta=turnTo-angle;
          angle+=clamp(delta*(1-Math.exp(-dt*4.3)),-dt*1.34,dt*1.34);
        }
        const ease=1-Math.exp(-dt*3.8);
        x+=((lock.x*(1-focus)+aim.x*focus)-x)*ease;
        z+=((lock.z*(1-focus)+aim.z*focus)-z)*ease;
        const target=(w<h*1.4?4.15:3.3)*(focus>.8?.82:1);
        zoom+=(target-zoom)*ease;autoZoom=true;
      }
    }else if(!active&&autoZoom&&!drag&&!fingers.size&&!Combat.fallen.length){
      const ease=1-Math.exp(-dt*5);
      x+=(mid-x)*ease;z+=(mid-z)*ease;zoom+=(1-zoom)*ease;
      const delta=-.25-angle;
      angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*ease;
      if(zoom<1.012)home();
    }
    const width=N*(Math.abs(Math.sin(angle))+Math.abs(Math.cos(angle)));
    scale=Math.min(w/(width+2.1),h/(width*.53+4.95))*zoom;
    pitch=.53-.17*clamp((zoom-1)/2.6,0,1);
    rise=Math.sqrt(1-pitch*pitch);
    const a=x-mid,b=z-mid,c=Math.cos(angle),s=Math.sin(angle);
    panX=-(a*c-b*s)*scale;panY=-(a*s+b*c)*scale*pitch;
    cx=w/2+panX;cy=h*(hasStage(level)?.606:.54)+panY;
    const label=zoom.toFixed(1)+'×';
    if($('magnification').textContent!==label)$('magnification').textContent=label;
    const on=follow&&active;
    if($('track').getAttribute('aria-pressed')!==String(on)){
      $('track').setAttribute('aria-pressed',String(on));
      $('track').textContent=on?'停止跟拍':'战斗近景';
    }
  }
  function ground(px,py){
    const r=cv.getBoundingClientRect(),a=((px-r.left)*cv.width/r.width-cx)/scale;
    const b=((py-r.top)*cv.height/r.height-cy)/(scale*pitch);
    return {x:mid+a*Math.cos(angle)+b*Math.sin(angle),z:mid-a*Math.sin(angle)+b*Math.cos(angle)};
  }
  function center(a,b){
    x=clamp(a,0,N-1);z=clamp(b,0,N-1);
    frame(cv.width,cv.height);
  }
  function move(from,to,k=1){
    manual();
    const p=ground(from.x,from.y);
    zoom=limitZoom(zoom*k);frame(cv.width,cv.height);
    const q=ground(to.x,to.y);
    center(x+p.x-q.x,z+p.z-q.z);
  }
  function closeUp(point){
    manual();
    if(zoom>2.2){home();return}
    zoom=3.8;center(point.x,point.z);
  }
  function track(){
    if(active&&follow){manual();home();return}
    follow=true;lock=null;subject=null;hold=0;userAngle=false;
    if(!active){
      const u=selected?.source==='board'?board.find(b=>b.id===selected.id):board[0];
      if(zoom>2.2){home();return}
      zoom=3.8;center(u?.x??mid,u?.z??mid);
    }
  }
  function pair(){
    const [a,b]=fingers.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  function attach(){
    $('left').onclick=()=>{userAngle=true;angle-=Math.PI/6};
    $('right').onclick=()=>{userAngle=true;angle+=Math.PI/6};
    $('zoomin').onclick=()=>{manual();const u=board.find(b=>b.id===selected?.id);if(u)center(u.x,u.z);zoom=limitZoom(zoom*1.36)};
    $('zoomout').onclick=()=>{manual();zoom=limitZoom(zoom/1.36);if(zoom<=1)x=z=mid};
    $('track').onclick=track;
    $('radar').onclick=$('magnification').onclick=()=>{manual();home()};
    const expand=()=>{
      const on=document.body.classList.toggle('cinema');
      $('expand').textContent=on?'退出大屏':'大屏';
      $('expand').setAttribute('aria-pressed',String(on));
    };
    $('expand').onclick=expand;
    window.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&document.body.classList.contains('cinema')&&!document.querySelector('dialog[open]'))expand();
    });
    cv.addEventListener('wheel',e=>{
      e.preventDefault();
      const p={x:e.clientX,y:e.clientY};
      move(p,p,Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-200,200)*(e.ctrlKey?.012:.0025)));
    },{passive:false});
    cv.addEventListener('contextmenu',e=>e.preventDefault());
    cv.addEventListener('pointerdown',e=>{
      if(drag)return;
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY});
      cv.setPointerCapture(e.pointerId);
      if(fingers.size>1||e.button!==0){pinching=true;lastTap=null}
    });
    cv.addEventListener('pointermove',e=>{
      const p=fingers.get(e.pointerId);
      if(!p)return;
      const q={...p,x:e.clientX,y:e.clientY};
      if(fingers.size===2){
        const a=pair();fingers.set(e.pointerId,q);const b=pair();
        move(a,b,b.d/a.d);
      }else if(pinching||Math.hypot(q.x-q.ox,q.y-q.oy)>6){
        pinching=true;lastTap=null;move(p,q);fingers.set(e.pointerId,q);
      }
    });
    // Capture phase suppresses the normal click-to-deploy handler for a pan or pinch.
    cv.addEventListener('pointerup',e=>{
      if(!fingers.has(e.pointerId))return;
      if(pinching)e.stopImmediatePropagation();
      else if(!drag&&selected?.source!=='bench'){
        const t=performance.now();
        if(lastTap&&t-lastTap.t<330&&Math.hypot(lastTap.x-e.clientX,lastTap.y-e.clientY)<22){
          const p=ground(e.clientX,e.clientY);
          const u=board.find(v=>v.id===selected?.id);
          closeUp(u||p);lastTap=null;e.stopImmediatePropagation();
        }else lastTap={t,x:e.clientX,y:e.clientY};
      }
      fingers.delete(e.pointerId);
      if(!fingers.size)pinching=false;
    },true);
    for(const event of ['pointercancel','lostpointercapture'])cv.addEventListener(event,e=>{
      fingers.delete(e.pointerId);if(!fingers.size)pinching=false;
    });
    window.addEventListener('blur',()=>{fingers.clear();pinching=false});
  }
  return {home,frame,attach,reset(){home();follow=true;lastTap=null},get tracking(){return active&&follow}};
})();
