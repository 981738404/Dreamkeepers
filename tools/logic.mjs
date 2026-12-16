import assert from 'node:assert/strict';

export async function validate({page,pass,url,browser,watch}){
  await page.evaluate(()=>{
    const check=(ok,name)=>{if(!ok)throw Error(name)};
    recording=false;seed=314159;
    variant=mode='td';init(5);
    const sample=()=>Array.from({length:10},drawShop);
    seed=1234;const a=sample();seed=1234;
    check(JSON.stringify(a)===JSON.stringify(sample()),'seed replay');
    for(rank=3;rank<=8;rank++){
      const counts=[0,0,0,0,0],prob=odds[rank-3];
      check(prob.reduce((a,b)=>a+b)===100,'odds sum');
      for(let i=0;i<4000;i++)for(const t of drawShop()){
        check(D[t].world===5,'shop pool');counts[D[t].c-1]++;
      }
      check(counts.every((n,i)=>prob[i]?Math.abs(n/200-prob[i])<1.3:n===0),'rank '+rank+': '+counts);
    }
    init(2);$('refresh').click();$('buyxp').click();
    check(coins===18&&rank===4&&xp===0,'refresh and xp');
    const before=coins;freeRoll=1;$('refresh').click();check(!freeRoll&&coins===before,'free refresh');
    init(5);buy(0,slots[0]);buy(0,slots[1]);buy(1,slots[0]);buy(1,{x:-1,z:-1});
    check(board.length===1&&coins===23,'illegal or duplicate debit');
    const savedId=board[0].id;
    bench=[40,41,41,42,42,43,43,44].map(unit);bench[0].power=3;
    shop[1]=45;buy(1);check(bench.length===8&&coins===23,'bench full');
    shop[1]=40;buy(1);
    check(bench.length===7&&coins===22&&board[0].star===2&&board[0].id===savedId&&
      dist(board[0],slots[0])===0&&board[0].power===3,'full bench merge and identity');
    deploy(0,slots[1]);deploy(0,slots[2]);deploy(0,slots[3]);
    check(board.length===3&&bench.length===5,'capacity');
    $('lock').click();const old=JSON.stringify(shop);$('start').click();endWave(true);
    check(old===JSON.stringify(shop)&&!locked&&xp===2,'shop lock');
    const cash=coins;endWave(true);check(coins===cash&&xp===2,'duplicate settlement');
    init(5);buy(0,slots[0]);$('start').click();step(.06);
    const e=enemies[0],p=e.p;const speedBefore=worldRules[5].speed(e);$('action').click();
    check(worldRules[5].speed(e)===speedBefore*.5&&worldRules[5].damage(board[0],e)===1.5,'lamp');
    paused=true;step(1);check(clockwork===6&&e.p===p,'pause');
    paused=false;for(let i=0;i<105;i++)step(.06);
    $('action').click();check(!clockwork&&worldRules[5].damage(board[0],e)===1,'lamp timeout and single use');
    init(2);buy(1,slots[0]);$('start').click();step(.06);
    const toy=enemies[0];toy.p=8;Object.assign(toy,at(8,0));$('action').click();
    check(toy.p===5&&toy.jump>0&&toy.slow>0,'bounce');
    toy.p=Math.floor(paths[0].length*.36);Object.assign(toy,at(toy.p,0));const q=toy.p;step(.01);
    check(toy.bounced&&toy.p<q-1.9,'pad retrigger');
    variant=mode='arena';
    for(const event of choices){
      init(2);buy(0,slots[0]);preview=event;$('start').click();step(.06);
      const u=board[0],v=enemies[0];
      if(event==='巨像对决')check(v.giant&&u.giant&&u.maxHP===120,'giants');
      if(event==='星门换位'){
        const z=u.z,w=v.z;battleTime=4;advanceRound(0);
        check(u.z===15-z&&v.z===15-w,'portal');
      }
      if(event==='震荡地带'){
        u.z=v.z=7;battleTime=5;advanceRound(0);
        check(u.hp===60&&Math.abs(v.hp-v.max*.8)<.001,'shock');
      }
      battleTime=76;step(.05);check(!active&&!u.giant&&life<20&&dist(u,slots[0])===0,'timeout and reset');
    }
    variant=mode='td';
    for(let role=0;role<8;role++){
      init(0);shop[0]=role;buy(0,slots[0]);$('start').click();
      spawnQueue=[];spawn('tank');spawn('normal');spawn('normal');
      const [target,other]=enemies,u=board[0];
      for(const e of enemies){e.route=0;e.p=0;e.hp=e.max=999;e.s=0}
      u.x=0;u.z=1;
      if(role===5)board.push(Object.assign(unit(0),{x:1,z:1,cd:0}));
      step(.03);
      check(target.hp<999,'role '+role);
      if(role===1){target.s=1;step(.1);check(target.p<.08,'guard slow')}
      if(role===2||role===6)check(other.hp<999,'area or chain');
      if(role===3)check(target.slow>2,'frost');
      if(role===4)check(999-target.hp===damage(u),'armor bypass');
      if(role===5)check(999-target.hp>(damage(u)+damage(board[1]))*.68,'aura');
      if(role===7)check(target.burn&&other.burn,'burn');
    }
    init(0);buy(0,slots[0]);$('start').click();spawnQueue=[];spawn('boss');enemies[0].hp*=.4;step(.05);
    check(enemies[0].phase===1,'boss frenzy');
    life=5;enemies[0].p=paths[0].length-1;step(.05);
    check(ended&&life===0,'boss escape');
    recording=true;seed=null;
  });
  pass('Seed replay, 120000 rolls, economy/bench/capacity/lock, 8 roles, boss, both actions, 3 events, timeout and settlement');
  const simulations=await page.evaluate(()=>{
    seed=2031;recording=false;
    const results=[];
    for(const w of [2,5])for(const v of ['td','arena','survival','boss','chaos','siege'])for(let d=0;d<3;d++){
      variant=v;mode=['arena','chaos','siege'].includes(v)?'arena':'td';difficulty=d;init(w);
      // Fixtures isolate combat and settlement from shopping. No modification of enemy stats.
      rank=8;
      const points=slots.slice().sort((a,b)=>{
        const score=s=>paths.reduce((n,r)=>n+r.filter(p=>dist(s,p)<=3).length,0);
        return score(b)-score(a);
      });
      board=[7,6,4,2,3,0,1,5].map((role,i)=>Object.assign(unit(w*8+role),points[i],{star:3,power:3}));
      while(!ended){
        if(pending)$('augchoices').firstChild.click();
        const n=wave;$('start').click();
        for(let k=0;active&&k<3500;k++)step(.06);
        if(active||wave!==n+1||wave>maxWaves())throw Error([w,v,d,wave,'stalled']);
      }
      results.push([w,v,d,wave,$('resultTitle').textContent]);
    }
    for(const w of [2,5]){
      variant=mode='td';difficulty=0;init(w);buy(1,slots[0]);
      while(!ended){
        if(pending)$('augchoices').firstChild.click();
        $('start').click();for(let i=0;i<3500&&active;i++)step(.06);
        if(active||wave>maxWaves())throw Error('weak fixture stalled');
      }
      if(life>0)throw Error('expected loss');
    }
    seed=null;difficulty=0;recording=true;
    return results;
  });
  for(const w of [2,5])for(const v of ['td','arena','survival','boss','chaos','siege']){
    assert(simulations.some(([l,m,d,wave,title])=>l===w&&v===m&&d===0&&title==='梦境已守护'),JSON.stringify(simulations));
  }
  pass('36 full combat simulations (2 worlds × 6 modes × 3 difficulties, max roster fixture): '+simulations.filter(r=>r[4]==='梦境已守护').length+' wins; weak single-guard loss on both maps');
  await page.evaluate(()=>{variant=mode='td';init(5,true);buy(0,slots[0]);buy(1);const s=read('prep');delete s.layout;store('prep',s)});
  await page.reload();await page.waitForFunction(()=>board.length===1);
  assert(await page.evaluate(()=>level===5&&oldPaths&&bench.length===1&&coins===22&&dist(board[0],slots[0])===0));
  await page.click('[data-go="2"]');
  assert(await page.evaluate(()=>level===5&&board.length===1));
  await page.evaluate(()=>{const s=read('prep');s.board[0].t=-1;store('prep',s);store('progress',{bad:7});store('collection',null)});
  await page.reload();await page.waitForSelector('#shop .card');
  assert(await page.evaluate(()=>!board.length&&coins===24&&!progress.bad));
  await page.evaluate(()=>{init(2);buy(0,slots[0]);$('start').click()});
  await page.reload();await page.waitForFunction(()=>board.length===1);
  assert(await page.evaluate(()=>level===2&&!oldPaths&&!active&&wave===0&&coins===23));
  pass('V0.4 legacy route restoration, canceled switch, damaged save recovery, V0.6 prep reload');
  const legacySlot=await page.evaluate(()=>{
    init(1,true);const occupied=slots.find(p=>!spreadSlots(slots).some(q=>dist(p,q)===0));
    buy(0,occupied);
    const s=read('prep');s.layout=6;store('prep',s);return occupied;
  });
  await page.reload();await page.waitForFunction(()=>board.length===1);
  assert(await page.evaluate(p=>level===1&&oldPaths&&dist(board[0],p)===0,legacySlot));
  await page.evaluate(()=>{init(8);buy(0,slots[0])});
  await page.reload();await page.waitForFunction(()=>board.length===1);
  assert(await page.evaluate(()=>level===8&&!oldPaths&&slots.length===36&&dist(board[0],slots[0])===0));
  pass('Legacy layout 6 kept occupied outer slots, new layout 7 restored on the snow board');
  for(const fault of ['ok','unknown','read','write','web']){
    const p=await browser.newPage();watch(p);
    await p.addInitScript(fault=>{
      window.calls=[];
      for(const k of ['setItem','getItem'])Storage.prototype[k]=()=>{window.calls.push(k);throw Error('blocked')};
      if(fault==='web')return;
      window.DK_PLATFORM='xhs';
      window.xhs={launchOptions:{miniToolEnv:{buildVersion:fault==='unknown'?null:9460000}},miniTool:{
        getStorage:async()=>{window.calls.push('read');if(fault==='read')throw Error('read');return {data:null}},
        setStorage:async()=>{window.calls.push('write');return {errMsg:fault==='write'?'failed':'setStorage:ok'}}
      }};
    },fault);
    await p.goto(url);
    await p.waitForSelector('#shop button');
    const result=await p.evaluate(async()=>{buy(0);await nativeWrite;return {calls:window.calls,ready:nativeReady,fault:storageFault,bench:bench.length,label:$('saveState').textContent}});
    assert.equal(result.bench,1);
    if(fault==='web')assert(result.label.includes('不可用'));
    else {
      assert(!result.calls.some(k=>k.endsWith('Item')));
      assert.equal(result.ready,['ok','write'].includes(fault));
      assert.equal(result.fault,fault==='write');
      if(result.ready)assert(result.calls.includes('write'));
    }
    await p.close();
  }
  pass('Storage disabled and simulated XHS read/write/unknown version paths without local fallback');
}
