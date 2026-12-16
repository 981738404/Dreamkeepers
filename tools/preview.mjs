import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';

export async function preview({page,mobile,browser,pass,out,url,dragCard,watch}){
  const session=await mobile.context().newCDPSession(mobile);
  const point=await mobile.locator('#field').boundingBox(),x=point.x+point.width*.5,y=point.y+point.height*.5;
  const fingers=(type,d,dy)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:d?[{x:x-d,y:y+dy,id:1},{x:x+d,y:y+dy,id:2}]:[]});
  await fingers('touchStart',44,0);
  await fingers('touchMove',70,16);
  await fingers('touchEnd');
  await mobile.waitForFunction(()=>zoom>1.35&&!$('radar').hidden);
  assert(await mobile.evaluate(()=>board.length===1&&!pinching&&!selected&&panY>0));
  await mobile.tap('#radar');
  await mobile.waitForFunction(()=>zoom===1&&$('radar').hidden);
  await mobile.tap('#graphics');
  await mobile.waitForFunction(()=>$('room').hidden);
  await mobile.tap('#graphics');
  await mobile.waitForFunction(()=>!$('room').hidden);
  for(const width of [320,360,412,768,834]){
    await mobile.setViewportSize({width,height:880});
    assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
  }
  pass('Two-finger pinch, pan, reset, Canvas switch and widths 320/360/412/768/834');
  await mobile.setViewportSize({width:390,height:844});
  await mobile.tap('#gallery');
  await mobile.tap('[data-group="3"]');await mobile.tap('[data-actor="14"]');
  await mobile.tap('[data-act="death"]');
  assert(await mobile.evaluate(()=>$('actorName').textContent==='绒帽企鹅'&&$('exhibit').scrollWidth<=$('exhibit').clientWidth+1));
  await mobile.waitForTimeout(345);
  await mobile.screenshot({path:out+'/mobile-gallery.png'});
  await mobile.tap('#closeGallery');
  assert(await mobile.evaluate(()=>!Showcase.open&&board.length===1));
  pass('Touch model gallery, enemy filter, penguin death preview and return to deployed board');
  await mobile.close();

  // Reload while an augment is pending; the same three options must still be available.
  const offers=await page.evaluate(()=>{
    init(5);buy(0,slots[0]);wave=3;offer();
    return Array.from($('augchoices').children,b=>b.dataset.perk);
  });
  await page.reload();await page.waitForSelector('#augchoices button');
  assert.deepEqual(await page.evaluate(()=>Array.from($('augchoices').children,b=>b.dataset.perk)),offers);
  await page.click('#augchoices button:first-child');
  assert(await page.evaluate(()=>!pending&&perks.length===1));
  await page.evaluate(()=>init(5));
  const box=await page.locator('#shop button').first().boundingBox();
  await page.mouse.move(box.x+10,box.y+12);await page.mouse.down();
  await page.mouse.move(box.x-90,box.y+22);
  await page.evaluate(()=>$('refresh').click());
  await page.mouse.up();
  assert(await page.evaluate(()=>!drag&&!document.querySelector('.dragghost')&&coins===22&&!board.length&&!bench.length));
  pass('Augment choice retained on reload and refresh during drag canceled safely');
  await page.close();

  const file=resolve('dist/Dreamkeepers-V0.6.html');
  if(!existsSync(file))throw Error('Run python3 tools/build.py first');
  const local=await browser.newPage({viewport:{width:1280,height:850}});
  watch(local);
  const external=[];
  local.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
  await local.context().setOffline(true);
  await local.goto(pathToFileURL(file).href);
  await local.waitForFunction(()=>Diorama.available&&!$('room').hidden);
  assert(await local.evaluate(()=>Array.from(document.images).every(i=>i.naturalWidth>0)));
  await local.click('[data-go="2"]');await dragCard(local,0);
  await local.click('#start');await local.waitForFunction(()=>active&&enemies.length>0);
  assert.deepEqual(external,[]);
  pass('Offline HTML opened via file: with WebGL, images, map switch, mouse drag and combat; zero HTTP requests');
  await local.close();
  const pwa=await browser.newPage();
  watch(pwa);
  await pwa.goto(url);
  await pwa.evaluate(async()=>{
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
  });
  await pwa.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await pwa.context().setOffline(true);
  await pwa.reload();
  await pwa.waitForFunction(()=>Diorama.available&&!$('room').hidden);
  await pwa.close();
  pass('Loopback Service Worker manually registered; offline reload including actor GLB passed');

  if(!process.argv.includes('--video'))return;
  for(const touch of [false,true]){
    const size=touch?{width:390,height:844}:{width:1280,height:900};
    const context=await browser.newContext({viewport:size,isMobile:touch,hasTouch:touch,recordVideo:{dir:out+'/recordings',size}});
    const p=await context.newPage();watch(p);
    await p.goto(url+(touch?'?world=03':'?world=06'));
    await p.waitForFunction(()=>Diorama.available&&!$('room').hidden);
    await p.waitForTimeout(450);
    await dragCard(p,0,touch);await dragCard(p,1,touch);await dragCard(p,2,touch);
    assert(await p.evaluate(()=>board.length===3));
    await p.click('#speed');await p.click('#speed');await p.click('#start');
    await p.waitForFunction(()=>enemies.length>=4);
    await p.click('#action');await p.waitForTimeout(1000);
    await p.click('#skill');await p.waitForTimeout(2200);
    const video=p.video();
    await context.close();
    await video.saveAs(out+'/'+(touch?'touch-toy':'desktop-cave')+'.webm');
    await video.delete();
    pass('Captured '+size.width+'x'+size.height+' '+(touch?'emulated touch':'mouse')+' browser video');
  }
}
