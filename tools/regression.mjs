import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, resolve } from "node:path";
import { platform, release } from "node:os";
import assert from "node:assert/strict";

const baseline = process.argv.includes("--baseline");
const out = baseline ? "artifacts/baseline" : "artifacts/v06";
await mkdir(out,{recursive:true});
const report=[];
function pass(message) { report.push(message); console.log(message); }
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,"http://localhost").pathname;
  const file=resolve('.'+path+(path.endsWith('/')?'index.html':''));
  if(!file.startsWith(resolve('game')+'/')&&!file.startsWith(resolve('platforms/xiaohongshu')+'/')){
    res.writeHead(404).end();return;
  }
  try {
    const data=await readFile(file);
    const type={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.glb':'model/gltf-binary','.jpg':'image/jpeg','.png':'image/png'};
    res.writeHead(200,{'Content-Type':type[extname(file)]||'application/octet-stream'}).end(data);
  } catch {res.writeHead(404).end();}
});
await new Promise((ok,fail)=>server.once("error",fail).listen(0,"127.0.0.1",ok));
const url='http://127.0.0.1:'+server.address().port+'/game/';
let browser;
try {
  const chrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(existsSync(chrome)?chrome:undefined),args:['--enable-unsafe-swiftshader']});
  pass([platform(),release(),process.version,'Chrome',browser.version()].join(' '));
  const errors=[];
  function watch(page){
    page.on('pageerror',e=>{errors.push(e.stack);console.error(e.message)});
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text()+' '+m.location().url)});
    page.setDefaultTimeout(8000);
  }
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  watch(page);
  await page.goto(url);
  await page.waitForFunction(()=>document.querySelectorAll('#shop button.card').length===5);
  assert.equal(await page.innerText('#gold'),'24');
  pass('Boot + first shop + 24 crystals. WebGL2 available: '+await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2')));
  await page.evaluate(()=>{
    for(const v of ['td','arena','survival','boss','chaos','siege']){
      variant=v;mode=['arena','chaos','siege'].includes(v)?'arena':'td';
      for(let w=0;w<10;w++){
        init(w);
        const valid=q=>q.x>=0&&q.x<N&&q.z>=0&&q.z<N;
        if(paths.length!==(v==='survival'?4:v==='boss'?2:3)||
           !paths.every(p=>p.length>1&&p.every((q,i)=>valid(q)&&(!i||dist(p[i-1],q)===1)))||
           !slots.length||!slots.every(s=>valid(s)&&!pathset.has(key(s.x,s.z)))||
           new Set(slots.map(s=>key(s.x,s.z))).size!==slots.length||
           shop.slice(0,3).some((t,i)=>t!==w*8+i))throw Error(v+'/'+w);
      }
    }
    variant=mode='td';init(0);
    for(let i=0;i<9;i++){shop[0]=0;buy(0)}
    if(bench.length!==1||bench[0].star!==3||coins!==15)throw Error('merge');
    init(0);
  });
  pass('60 mode/world routes, legal slots, first shops and nine-card merge');
  async function dragCard(p,index,touch=false,invalid=false){
    const card=p.locator('#shop [data-index="'+index+'"]');
    await card.scrollIntoViewIfNeeded();
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    const box=await card.boundingBox();
    const [x,y]=[box.x+box.width/2,box.y+box.height/2];
    const [tx,ty]=await p.evaluate(()=>{
      const s=slots.filter(s=>!board.some(u=>dist(u,s)<.1)).sort((a,b)=>dist(a,{x:7,z:7})-dist(b,{x:7,z:7}))[0];
      const [a,b]=proj(s.x,0,s.z),r=cv.getBoundingClientRect();
      return [r.left+a*r.width/cv.width,r.top+b*r.height/cv.height];
    });
    if(!touch){
      await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(invalid?3:tx,invalid?4:ty,{steps:8});await p.mouse.up();
    }else{
      const c=await p.context().newCDPSession(p);
      const finger=(type,points)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:points});
      await finger('touchStart',[{x,y}]);await finger('touchMove',[{x:tx,y:ty}]);
      await finger(invalid?'touchCancel':'touchEnd',[]);await c.detach();
    }
  }
  await dragCard(page,0,false,true);
  assert(await page.evaluate(()=>coins===24&&!board.length&&!bench.length));
  await dragCard(page,0);
  assert(await page.evaluate(()=>board.length===1&&coins===23));
  await page.click('#codex');assert.equal(await page.locator('.archive-card').count(),8);await page.click('#closeCodex');
  pass('Desktop mouse cancel and drag, archive');
  await page.screenshot({path:out+'/desktop.png'});
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  watch(mobile);
  await mobile.goto(url);
  await mobile.waitForSelector('#shop .card');
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await dragCard(mobile,0,true,true);
  assert(await mobile.evaluate(()=>coins===24&&!board.length&&!bench.length));
  await dragCard(mobile,0,true);
  assert(await mobile.evaluate(()=>coins===23&&board.length===1));
  pass('390x844 emulated touch cancel and drag, no horizontal overflow');
  if(!baseline) await (await import('./scenarios.mjs')).run({page,mobile,browser,pass,out,url,dragCard,watch});
  assert.deepEqual(errors,[]);
  pass('No observed page, console or HTTP errors');
} finally {
  await browser?.close();server.close();
  await writeFile(out+'/results.txt',report.join('\n')+'\n');
}
