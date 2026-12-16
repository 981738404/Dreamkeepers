import assert from 'node:assert/strict';

export async function realms(page,pass,out){
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
  const ready=async()=>page.evaluate(()=>Diorama.available&&!$('room').hidden&&$('room').getContext('webgl2').getError()===0);
  await page.evaluate(()=>{variant=mode='td';init(0)});
  await settle();
  await page.click('#gallery');
  const seen=new Set();
  let forms=0;
  for(let group=0;group<5;group++){
    await page.click('[data-group="'+group+'"]');
    const ids=await page.locator('#actorList button:visible').evaluateAll(els=>els.map(b=>Number(b.dataset.actor)));
    for(const id of ids){
      if(seen.has(id))continue;
      seen.add(id);
      await page.click('[data-actor="'+id+'"]');
      const stars=await page.locator('#actorStars').isVisible()?3:1;
      for(let i=0;i<stars;i++){
        if(i)await page.click('#actorStars');
        await settle();
        const pixels=await page.evaluate(()=>{
          const c=document.createElement('canvas');c.width=100;c.height=92;
          const ctx=c.getContext('2d',{willReadFrequently:true});
          ctx.drawImage($('turntable'),0,0,c.width,c.height);
          const a=ctx.getImageData(0,0,c.width,c.height).data;
          let filled=0;
          for(let i=3;i<a.length;i+=4)if(a[i])filled++;
          return filled;
        });
        assert(pixels>340,'empty turntable '+id+' star '+(1+i));
        forms++;
        if(!i&&[8,9,10,11,12,13,14,15,17,18,19,20,21,22,23].includes(id))
          await page.locator('.showroom').screenshot({path:out+'/cast-'+id+'.png'});
      }
    }
  }
  assert.equal(seen.size,35);assert.equal(forms,73);
  await page.click('#closeGallery');
  pass('All 35 turntable entries and 73 actor/star previews rendered');
  for(const w of [1,4,6,7,8,9]){
    const file=out+'/world-'+String(w+1).padStart(2,'0');
    await page.evaluate(w=>{
      variant=mode='td';init(w);
      for(let i=0;i<3;i++){
        const spot=slots.filter(p=>board.every(u=>dist(p,u)>1)).sort((a,b)=>dist(a,paths[i][1])-dist(b,paths[i][1]))[0];
        buy(i,spot);
      }
    },w);
    await settle();assert(await ready(),'3D board '+w);
    assert(await page.evaluate(()=>board.length===3&&slots.length===36));
    await page.locator('#wrap').screenshot({path:file+'.png'});
    await page.evaluate(()=>{$('start').click()});
    await page.waitForFunction(()=>enemies.length>0&&zoom>3.08&&Combat.impacts.some(m=>Combat.time-m.start>.025&&Combat.time-m.start<.161),null,{timeout:8000});
    await page.evaluate(()=>{$('pause').click()});
    await settle();assert(await ready(),'3D hit '+w);
    await page.locator('#wrap').screenshot({path:file+'-battle.png'});
  }
  pass('Six additional worlds in WebGL2, three defenders each, close combat, hit and pause');
}
