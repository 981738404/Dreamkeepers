// Play with the same purchase, deployment, upgrade and wave handlers as the UI.
// Only the seed and simulation clock are supplied by the test harness.
import assert from 'node:assert/strict';
export async function campaign(page,pass){
  const outcomes=await page.evaluate(()=>{
    const out=[];
    for(const w of [2,5]){
      variant=mode='td';difficulty=0;seed=9824+w;init(w);
      const coverage=new Map(slots.map(p=>[p,paths.map(r=>r.filter(q=>dist(q,p)<=2.87).length)]));
      const strength=()=>paths.map(r=>board.reduce((n,u)=>n+damage(u)*r.filter(q=>dist(u,q)<=rangeOf(u)).length/D[u.t].rate,0));
      let purchases=0,upgrades=0,rolls=0;
      while(!ended){
        if(pending){
          for(const k of ['range','power','slow','heart','gold','free']){
            const b=$('augchoices').querySelector('[data-perk="'+k+'"]');
            if(b){b.click();break}
          }
        }
        if(wave>=1&&rank<8&&coins>=8)$('buyxp').click();
        for(let k=0;k<6&&board.length<rank;k++){
          const candidates=shop.map((t,i)=>({i,t})).filter(o=>o.t!==null&&D[o.t].c<=coins&&D[o.t].role!==1);
          if(!candidates.length){
            if(coins<5)break;
            $('refresh').click();rolls++;continue;
          }
          const priority=[4,0,7,3,6,1,9,10];
          const {i,t}=candidates.sort((a,b)=>priority[D[b.t].role]-priority[D[a.t].role])[0];
          const balance=strength();
          function score(p){
            const points=coverage.get(p);
            return points.reduce((acc,n,j)=>acc+n/(balance[j]+65),0)+Math.min(...points)/200;
          }
          const at=slots.filter(p=>board.every(u=>dist(u,p)>0)).sort((a,b)=>score(b)-score(a))[0];
          buy(i,at);purchases++;
        }
        for(let k=0;k<10;k++){
          const u=board.filter(u=>u.power<3&&coins>=3+u.power*2)
            .sort((a,b)=>a.power-b.power||D[b.t].c-D[a.t].c)[0];
          if(!u)break;
          selected={source:'board',id:u.id};renderInfo();$('power').click();upgrades++;
        }
        for(let k=0;k<6&&coins>9&&wave>=2;k++){
          const i=shop.findIndex(t=>t!==null&&board.some(u=>u.t===t&&u.star<3)&&bench.length<8);
          if(i<0){$('refresh').click();rolls++}
          else{buy(i);purchases++}
        }
        const prev=wave;
        $('start').click();
        for(let i=0;active&&i<3500;i++){
          step(.06);
          if(active&&enemies.length>=5&&!spent)$('action').click();
          if(active&&!skillUsed&&enemies.some(e=>e.k==='boss'||e.p>17))$('skill').click();
        }
        if(active||prev+1!==wave||wave>15)throw Error('campaign stalled');
      }
      out.push({world:w+1,seed:w+9824,wave,life,purchases,upgrades,rolls,win:$('resultTitle').textContent==='梦境已守护'});
    }
    seed=null;
    return out;
  });
  for(const r of outcomes){
    pass('Standard TD using shop budget and simulated clock '+JSON.stringify(r));
    assert(r.win&&r.wave===15,'campaign failed for '+r.world);
  }
}
