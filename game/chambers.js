'use strict';
// The chamber wraps around the board. Decorative walls sit behind the playable area.
function chamber(toy){
  const g=new Geometry();
  const shades=['#ffc123','#ff7625','#8ebd37','#ffd62e','#e57699','#8b73cf'];
  const {cos,sin,PI}=Math;
  if(toy){
    g.pad(7.5,-1.15,7.5,56,1.4,55,'#ee8a22');
    for(let i=-5;i<=5;i++)for(let j=0;j<3;j++){
      const x=7.5+i*4.4;
      g.pad(x,1.5+j*3.85,-5.5,4.39,3.86,2.85,shades[j===1?3:(i+12+j*3)%4]);
      g.tube([[x-1.95,j*3.85-.16,-4.37],[x,j*3.85-.16,-4.1],[x+1.95,j*3.85-.16,-4.37]],.046,'#ffda71');
    }
    for(let a of [-1,1])for(let i=0;i<7;i++){
      const x=7.5+a*12.54,z=-2.75+i*4.2;
      g.pad(x,1,z,3.2,3.5,4.22,shades[(i+3)%4]);
      if(i<3)g.pad(x,4.22,z,3.1,3.2,4.18,shades[(i+1)%4]);
      const t=i%2?'#ff8a27':'#ee5635';
      g.pad(x-a*1.68,.17,z,2.15,1.34,3.7,t);
      g.pad(x-a*1.68,.86,z,1.91,.12,3.45,'#ffb337');
    }
    for(let i=-1;i<=1;i++){
      const x=7.5+i*4.24,c=['#fb8289','#e99944','#53ca8f'][i+1];
      g.pad(x,2.08,-3.5,4.06,4.03,.92,'#ffe79d',3);
      g.pad(x,2.08,-3.04,3.66,3.63,.46,['#bd5383','#8559bc','#ef6132'][i+1],2);
      for(const a of [-1,1]){
        g.oval(x+a*.676,2.76,-2.78,.397,i===-1?.83:.47,.24,c,2,.8,16,a*-.22);
        g.oval(x+a*.676,2.79,-2.59,.208,i===-1?.536:.26,.123,i===1?'#99f197':'#ffd37e');
      }
      g.oval(x,2,-2.64,1.14,1,.424,c,2,1,24);
      for(const a of [-1,1]){
        g.oval(x+a*.443,2.238,-2.234,.113,.155,.094,'#391e3c',3);
        g.oval(x+a*.405,2.288,-2.158,.04,.044,.032,'#fffcea',4);
        g.oval(x+a*.639,1.942,-2.26,.185,.09,.05,'#ff9d74',2);
      }
      g.oval(x,1.84,-2.208,.473,.33,.142,'#ffe2a8',2);
      g.oval(x,1.986,-2.065,.153,.1,.059,'#532849',3);
      g.tube([[x-.256,1.838,-2.078],[x,1.716,-2.078],[x+.259,1.838,-2.078]],.026,'#5e3952');
    }
    for(const a of [-1,1]){
      const x=7.5+a*8.716;
      for(let i=0;i<3;i++)g.pad(x,.425+i*1.662,-2.38,3.15,1.661,3.18,shades[i+1]);
      const coil=Array.from({length:88},(_,i)=>[x+.685*cos(i*.35),4.622+.037*i,-2.38+.685*sin(i*.35)]);
      g.tube(coil,.113,'#9dc0db',3);
      g.oval(x,7.976,-2.38,1.05,.456,1.05,'#f86143',3);
    }
    for(let j=0;j<5;j++)for(let i=-4;i<=4;i++)g.pad(7.5+i*4.686,j===4?-.436:-.333,1+j*4.59,4.68,.587,4.58,shades[(i+j+12)%3===0?3:0]);
  }else{
    g.oval(7.5,-6,7.5,31,5.29,32,'#371937',1,.5,32);
    for(let i=0;i<17;i++){
      const x=-18+i*3.35, z=-8-rng(i)*4;
      g.tube(Array.from({length:18},(_,j)=>[x+sin(i*6+j*.36)*1.72,j-3,z+cos(i+j*.34),1.2+rng(i*3)*1.3]),1,'#61304f',1,16);
    }
    for(const a of [-1,1]){
      for(let i=0;i<8;i++){
        const x=7.5+a*(10.8+rng(i+6)*3.2),z=-4+i*3;
        g.tube(Array.from({length:26},(_,j)=>[x+a*sin(j*.196+i)*1.8,j*.81-4,z+sin(i+j*.2),1.4+rng(i)*1.1+.56*cos(j*.22)]),1,i%2?'#442136':'#572b31',1,16);
        for(let k=0;k<4;k++){
          const points=Array.from({length:26},(_,j)=>{
            const t=j/25;
            return [x-a*(1.67+t*(2+rng(i+k)*2)),6.5*(1-t)**3-1.17+.45*sin(t*7+k),z+k*.38+sin(t*6+k)*.433,.792*(1-t)+.072];
          });
          g.tube(points,.33,k%2?'#854533':'#623141',1,12);
        }
      }
      for(let i=0;i<4;i++){
        const x=7.5+a*(5+i*.87);
        g.tube(Array.from({length:23},(_,j)=>[x-a*6*Math.pow(j/22,2)+a*sin(j*.336+i),j*.55-1,-4.33+sin(i+j*.28),1.44-i*.15]),1,i%2?'#643342':'#723929',1,16);
      }
    }
    for(let i=0;i<28;i++){
      const x=-6+i,z=-4+rng(i)*2.23,len=3+rng(i+30)*5;
      const stem=Array.from({length:17},(_,j)=>[x+sin(i+j*.25)*.26,10-j*len/16,z+.05*j]);
      g.tube(stem,.036,'#a84459',1);
      for(let j=4;j<17;j++)g.oval(...stem[j],.107,.243,.087,j%3?'#f9696d':'#ffad66',j%4?2:4,1,8,j%2?.681:-.681);
    }
    // Luminous moth and fern drawings on a broad slab of bark.
    g.pad(7.5,2,-3.26,8.61,5.481,1.216,'#472331',1,24);
    for(const a of [-1,1]){
      const line=(points,c)=>g.tube(points.map(([x,y])=>[7.5+a*x,y,-2.413]),.045,c,4);
      line([[0,2.35],[.53,3.27],[1.42,3.74],[1.26,2.72],[.45,2.11],[.853,1.66],[.676,1.01],[0,1.94]],'#67ffd8');
      line([[.05,2.43],[.124,2.965],[.326,3.072]],'#ffe275');
      line([[1.612,.957],[2.41,1.572],[2.912,2.571],[3.154,3.211]],'#d8a6ff');
      for(let j=0;j<3;j++)line([[1.966+j*.386,1.256+j*.576],[2.66+j*.367,1.196+j*.563],[2.975+j*.397,1.485+j*.56]],'#89ffdb');
      g.ring(7.5+a*2.177,2.973,-2.383,.22,.046,'#ffe775',4,true);
    }
  }
  return g.data();
}
function lantern(g,x,z,s){
  const brass='#b86b35',cap='#462538';
  for(const [y,r,c] of [[0,.477,cap],[.172,.422,brass],[.287,.365,cap],[1.332,.431,cap],[1.448,.351,brass],[1.558,.265,cap]]){
    g.oval(x,y*s,z,r*s,.098*s,r*s,c,3,.427,16);
  }
  g.oval(x,.814*s,z,.282*s,.527*s,.282*s,'#ffe98c',4,.651,16);
  for(const a of [-1,1])g.tube([[x+a*.261*s,.203*s,z],[x+a*.461*s,.527*s,z],[x+a*.432*s,1.031*s,z],[x+a*.211*s,1.384*s,z]],.051*s,brass,3);
  g.ring(x,1.693*s,z,.221*s,.032*s,brass,3,true);
  for(const v of [.48,.986])g.ring(x,v*s,z,.312*s,.023*s,brass,3);
}
function playfield(toy){
  const g=new Geometry();
  if(toy){
    g.pad(mid,-.294,mid,16.86,.498,16.751,'#fcaa27',2,32);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.pad(1.5+i*4,-.19,1.5+j*4,3.99,.371,3.99,(i+j)%2?'#ffca44':'#ffdd61',2);
  }else{
    g.pad(mid,-.656,mid,16.793,1.222,16.853,'#734334',1,32);
    for(let i=0;i<8;i++){
      g.pad(mid,-.18,i*2+.5,16.151,.351,1.998,i%2?'#613342':'#68383e',1);
    }
  }
  const points=pads();
  for(let x=0;x<N;x++)for(let z=0;z<N;z++){
    const k=x+16*z,r=rng(k+22);
    if(pathset.has(key(x,z))){
      const lift=bridge(x,z);
      if(lift>.05){
        g.pad(x,lift/2-.02,z,.84,lift,.8,toy?'#ff8962':'#512938',toy?2:1);
        for(const a of [-1,1])g.oval(x,lift+.126,z+a*.418,.49,.065,.052,toy?'#ffdc85':'#ffd069',3);
      }
      g.pad(x,lift+.027,z,.994,.123,.994,toy?(r>.5?'#c35979':'#b84b70'):(r>.5?'#bd7947':'#ab6038'),toy?2:1,8);
      if(k%3===1)for(const a of [-1,1])g.oval(x+a*.086,lift+.099,z,.056,.012,.111,toy?'#ffdbad':'#ffbf78',toy?2:4,1,8,a*.27);
    }else if(slots.some(s=>s.x===x&&s.z===z)){
      g.oval(x,.017,z,.352,.057,.352,toy?'#129087':'#223044',3,.5,12);
      g.ring(x,.074,z,.327,.029,toy?'#fff9cc':'#65d8c8',4,false,16);
      for(const a of [0,1])g.pad(x,.087,z,a?.061:.267,.018,a?.267:.061,toy?'#fff6c3':'#c5fce2',4,8);
    }else if(mode==='td'&&r>.806){
      if(toy){
        g.pad(x,.124,z,.76,.328,.748,['#a178df','#ee7344','#67c68e'][k%3],2,8);
        g.ring(x,.31,z,.162,.041,'#ffda73',3,false,12);
      }else{
        for(let j=0;j<3;j++){
          const h=rng(j*k)*.45+.18;
          g.oval(x+.224*(j-1),h*.46,z,.081,h*.561,.11,'#327064',1,1,8,(1-j)*.52);
          g.oval(x+.27*(j-1),h,z,.117,.102,.145,j%2?'#b984ff':'#6ce6d2',4,1,8);
        }
      }
    }
  }
  if(toy)for(const p of points){
    const {x,z}=p;
    g.pad(x,.134+bridge(x,z),z,.973,.173,.973,'#42cfc6',3);
    g.ring(x,.241+bridge(x,z),z,.327,.049,'#fff5a4',4);
    for(const a of [-1,1])g.oval(x+.126*a,.245+bridge(x,z),z-.149,.084,.02,.134,'#fff5a4',4);
    g.oval(x,.25+bridge(x,z),z+.06,.203,.026,.159,'#fff5a4',4);
  }
  if(!toy)for(const [x,z] of lights)lantern(g,x,z,1.307);
  if(mode==='td'){
    for(const r of paths){
      const {x,z}=r[0];
      g.ring(x,.736,z,.573,.109,toy?'#e35d31':'#b23853',3,true);
      g.ring(x,.736,z,.466,.049,'#ff7555',4,true);
    }
    const {x,z}=path[path.length-1];
    g.ring(x,.175,z,.478,.087,'#ffbe47',3);
    g.oval(x,.692,z,.353,.626,.353,'#85fff2',4,1,6);
  }
  return g.data();
}
const lights=[[-1.46,5.64],[16.64,5.8],[-1.26,11.54],[16.57,12.29]];
