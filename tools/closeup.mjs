import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {mkdir,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out='artifacts/v06';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(existsSync(chrome)?chrome:undefined),args:['--enable-unsafe-swiftshader']});
const errors=[];
try{
 const video=process.argv.includes('--video'),size={width:1440,height:940};
 const p=await browser.newPage({viewport:size,recordVideo:video?{dir:out+'/recordings',size}:undefined});
 const viewFor=async ms=>{if(video)await p.waitForTimeout(ms)};
 p.setDefaultTimeout(6000);
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,290))});
 await p.goto(pathToFileURL('dist/Dreamkeepers-V0.6.html').href);
 await p.waitForFunction(()=>Diorama.available&&!$('room').hidden);
 const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
 await settle();
 assert(await p.evaluate(()=>level===0&&$('room').getContext('webgl2').getError()===0));
 await p.screenshot({path:out+'/castle.png'});await viewFor(650);
 await p.click('#gallery');await p.click('#spin');
 for(const i of [0,1,2,3,4]){
   await p.click('[data-actor="'+i+'"]');await settle();
   await p.locator('#exhibit').screenshot({path:out+'/model-'+i+'.png'});
   await viewFor(550);
   if(i===0){
     await p.click('#actorStars');await p.click('#actorStars');await viewFor(350);
     await p.click('[data-act="attack"]');await viewFor(670);
   }
   if(i===3||i===4){
     await p.click(i===3?'[data-act="hit"]':'[data-act="death"]');
     await viewFor(i===3?560:1230);
   }
 }
 await p.click('#closeGallery');
 await p.click('[data-go="3"]');await settle();
 await p.locator('#wrap').screenshot({path:out+'/ink.png'});await viewFor(700);
 await p.click('[data-go="0"]');await settle();
 const anchor=await p.evaluate(()=>{const r=cv.getBoundingClientRect();return [r.x+r.width*.61,r.y+r.height*.48]});
 await p.mouse.move(...anchor);
 for(let i=0;i<5;i++)await p.mouse.wheel(0,-185);
 await p.waitForFunction(()=>zoom>5.9);
 await p.mouse.down();await p.mouse.move(anchor[0]-225,anchor[1]+85,{steps:5});await p.mouse.up();
 assert(await p.evaluate(()=>!board.length&&!selected&&Math.abs(panX)>200));
 await p.click('#magnification');await settle();
 async function place(i,x,z){
    const [tx,ty,gx,gz]=await p.evaluate(([x,z])=>{
      const spot=slots.filter(s=>board.every(u=>dist(u,s)>1)).sort((a,b)=>dist(a,{x,z})-dist(b,{x,z}))[0];
      const [a,b]=proj(spot.x,0,spot.z),r=cv.getBoundingClientRect();
      return [r.left+a*r.width/cv.width,r.top+b*r.height/cv.height,spot.x,spot.z];
    },[x,z]);
    const box=await p.locator('#shop [data-index="'+i+'"]').boundingBox();
    await p.mouse.move(box.x+box.width*.5,box.y+box.height*.5);
    await p.mouse.down();await p.mouse.move(tx,ty,{steps:video?16:4});await p.mouse.up();
    assert(await p.evaluate(([x,z])=>board.some(u=>u.x===x&&u.z===z),[gx,gz]),'pointer missed projected slot');
 }
 await p.click('#right');await p.click('#zoomin');await settle();
 await place(0,5,2);
 await p.click('#magnification');await settle();
 await place(1,3,1);await place(2,2,3);
 await p.click('#start');
 await p.waitForFunction(()=>Combat.impacts.some(m=>Combat.time-m.start>.047&&Combat.time-m.start<.135)&&zoom>2);
 await p.click('#pause');
 const frozen=await p.evaluate(()=>Combat.time);
 await p.screenshot({path:out+'/combat.png'});
 assert.equal(frozen,await p.evaluate(()=>Combat.time));
 await p.click('#pause');
 await p.waitForFunction(()=>Combat.fallen.some(d=>Combat.time-d.start>.212&&Combat.time-d.start<.5));
 await p.click('#pause');
 await p.locator('#wrap').screenshot({path:out+'/death.png'});
 await p.click('#expand');await settle();
 await p.screenshot({path:out+'/large.png'});
 await p.click('#pause');await viewFor(4450);
 await p.keyboard.press('Escape');
 assert(await p.evaluate(()=>!document.body.classList.contains('cinema')));
 await p.evaluate(()=>{
   variant=mode='td';init(5);buy(0,slots[0]);$('start').click();
   spawnQueue=[];spawn('normal');const e=enemies[0];const before=coins;
   hurt(e,999,true,board[0],'arrow');step(.01);
   if(enemies.length||Combat.fallen.length!==1||active||coins!==before+9)throw Error('final kill lost');
   const total=coins;step(.1);Combat.update(.95);
   if(Combat.fallen.length||coins!==total)throw Error('death cleanup or duplicate award');
 });
 const file=p.video();
 await p.context().close();
 if(file){await file.saveAs(out+'/closeup.webm');await file.delete()}
 assert.deepEqual(errors,[]);
 const summary='PASS offline render, five model previews, wheel 6x, pan, reset, rotated zoom drag, follow, hit, pause, death, cinema, Escape, final-kill reward and cleanup';
 await writeFile(out+'/closeup.txt',summary+'\n');console.log(summary);
}finally{await browser.close()}
