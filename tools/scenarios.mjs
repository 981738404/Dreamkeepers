import assert from 'node:assert/strict';
export async function run({page,mobile,browser,pass,out,url,dragCard,watch}){
  await (await import('./realms.mjs')).realms(page,pass,out);
  for(const [w,name] of [[5,'cave'],[2,'toy']]){
    await page.evaluate(w=>init(w),w);
    await page.waitForFunction(()=>Diorama.available&&!$('room').hidden);
    await page.waitForTimeout(350);
    await page.screenshot({path:out+'/'+name+'.png'});
    await page.click('#codex');
    await page.waitForTimeout(140);
    await page.screenshot({path:out+'/'+name+'-heroes.png'});
    await page.click('#closeCodex');
    await dragCard(page,0);await dragCard(page,1);await dragCard(page,2);
    await page.click('#start');
    await page.waitForFunction(()=>enemies.length>=2);
    await page.click('#action');
    assert(await page.evaluate(()=>spent&&clockwork>0));
    const stats=await page.evaluate(async()=>{
      const samples=[];
      let prior=await new Promise(requestAnimationFrame);
      for(let i=0;i<36;i++){
        const now=await new Promise(requestAnimationFrame);
        samples.push(now-prior);prior=now;
      }
      samples.sort((a,b)=>a-b);
      return {p50:samples[18].toFixed(1),p95:samples[34].toFixed(1),
        heap:Math.round((performance.memory?.usedJSHeapSize||0)/1048576)};
    });
    pass(name+' Chrome headless 1440x1000, 36 frame intervals in battle: P50 '+stats.p50+' ms / P95 '+stats.p95+' ms, JS heap sample '+stats.heap+' MiB');
    await page.locator('#wrap').screenshot({path:out+'/'+name+'-battle.png'});
  }
  await mobile.screenshot({path:out+'/mobile.png'});
  pass('Two WebGL boards, drag 3, battle and actions');
  await (await import('./logic.mjs')).validate({page,pass,url,browser,watch});
  await (await import('./campaign.mjs')).campaign(page,pass);
  await (await import('./preview.mjs')).preview({page,mobile,browser,pass,out,url,dragCard,watch});
}
