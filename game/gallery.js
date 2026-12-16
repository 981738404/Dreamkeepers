'use strict';
// Use the combat renderer and the actual role meshes on a rotatable turntable.
const Showcase=(()=>{
  const entries=[
    ['发条圣骑士','0-guard-1','01 石堡余晖','守卫 · 拦截','钟面盾与蓝缨重甲'],
    ['墨韵风暴术士','3-mage-1','04 墨山问道','守卫 · 破甲','墨笔、符纸与提灯'],
    ['绽放工程师','5-buff-1','06 巨树荧光洞穴','守卫 · 增伤','药剂背包与花形飞行器'],
    ['沼角巨兽','5-boss-1','06 巨树荧光洞穴','首领','根须角与琥珀肩甲'],
    ['霓虹蛾袭击者','5-fast-1','06 巨树荧光洞穴','快速敌人','荧光眼斑与双翼'],
    ['弹簧兔','2-arrow-1','03 软包玩具乐园','守卫 · 速射','弹簧与绒面长耳'],
    ['失控巨熊','2-boss-1','03 软包玩具乐园','首领','缝线与绒布护臂'],
    ['萤火射手','5-arrow-1','06 巨树荧光洞穴','守卫 · 速射','荧光触角与透明翼'],
    ['铁盔夜狼','0-normal-1','01 石堡余晖','普通敌人','短鬃、红围巾与三尖盔'],
    ['铃樱双尾狐','1-normal-1','02 樱色学园','普通敌人','樱花耳饰、金铃与双尾'],
    ['斗笠墨团','3-normal-1','04 墨山问道','普通敌人','斗笠与青竹杖'],
    ['巡街机兵','4-normal-1','05 霓虹边城','普通敌人','电光面罩与紫晶背翼'],
    ['铜炉发条仔','6-normal-1','07 齿轮工坊','普通敌人','双目探灯与烟囱'],
    ['珊瑚钳蟹','7-normal-1','08 深海遗迹','普通敌人','朱红双螯与六足'],
    ['绒帽企鹅','8-normal-1','09 霜雪奇旅','普通敌人','毛线球与红围巾'],
    ['星环小魔','9-normal-1','10 星辰终章','普通敌人','五角星冠与双星环'],
    ['王国弩手','0-arrow-1','01 石堡余晖','守卫 · 速射','绿羽帽与皮靴'],
    ['樱弓少女','1-arrow-1','02 樱色学园','守卫 · 速射','双髻长辫与樱花发饰'],
    ['神机弩手','3-arrow-1','04 墨山问道','守卫 · 速射','玄色斗笠与金边披风'],
    ['霓虹枪手','4-arrow-1','05 霓虹边城','守卫 · 速射','霓虹目镜与能量背翼'],
    ['齿轮枪手','6-arrow-1','07 齿轮工坊','守卫 · 速射','复古礼帽与双筒背包'],
    ['珊瑚猎手','7-arrow-1','08 深海遗迹','守卫 · 速射','珊瑚鹿角与珍珠头冠'],
    ['雪原射手','8-arrow-1','09 霜雪奇旅','守卫 · 速射','雪绒耳罩与冰蓝披风'],
    ['星芒射手','9-arrow-1','10 星辰终章','守卫 · 速射','星环与三层羽翼'],
    ['纽扣小兵','2-normal-1','03 软包玩具乐园','普通敌人','绒布外衣'],
    ['伞菇仔','5-normal-1','06 巨树荧光洞穴','普通敌人','圆斑菇帽'],
    ['疾行玩偶','2-fast-1','03 软包玩具乐园','快速敌人','玩具翅翼'],
    ['铁甲玩偶','2-tank-1','03 软包玩具乐园','重甲敌人','加厚外壳'],
    ['青壳甲虫','5-tank-1','06 巨树荧光洞穴','重甲敌人','青绿背甲与触角'],
    ['纽扣熊骑','2-guard-1','03 软包玩具乐园','守卫 · 拦截','玩具圆盾'],
    ['橡果甲卫','5-guard-1','06 巨树荧光洞穴','守卫 · 拦截','树皮甲'],
    ['城防炮手','0-bomb-1','01 石堡余晖','守卫 · 群伤','木轮与金边装甲'],
    ['冰晶巫师','0-frost-1','01 石堡余晖','守卫 · 减速','冰晶与法杖'],
    ['雷霆机关','0-chain-1','01 石堡余晖','守卫 · 连锁','三层线圈'],
    ['赤焰巨龙','0-fire-1','01 石堡余晖','守卫 · 灼烧','火焰术士造型']
  ];
  const groups=[
    ['精选',[0,1,2,3,4,5,6,7]],
    ['速射守卫',[16,17,5,18,19,7,20,21,22,23]],
    ['其他守卫',[0,1,2,29,30,31,32,33,34]],
    ['普通敌人',[8,9,24,10,11,25,12,13,14,15]],
    ['精英与首领',[3,4,6,26,27,28]]
  ];
  const panel=document.getElementById('exhibit'),canvas=document.getElementById('turntable');
  let yaw=-.27,k=1,star=1,index=0,action='',start=0,dragX=null,spin=true;
  function select(i){
    index=i;action='';star=1;yaw=-.27;k=1;
    const [name,id,map,role,detail]=entries[i];
    $('actorName').textContent=name;
    $('actorDesc').textContent=map+'　·　'+role+'　·　'+detail;
    $('actorStars').hidden=!role.startsWith('守卫');
    $('actorStars').textContent='★';
    for(const b of $('actorList').children)b.setAttribute('aria-pressed',String(+b.dataset.actor===i));
    panel.dataset.kind=id.split('-')[1];
  }
  function browse(group,i=groups[group][1][0]){
    for(const b of $('actorGroups').children)b.setAttribute('aria-pressed',String(+b.dataset.group===group));
    const list=$('actorList');
    for(const b of list.children)b.hidden=true;
    for(const id of groups[group][1]){
      const b=list.querySelector('[data-actor="'+id+'"]');
      list.appendChild(b);b.hidden=false;
    }
    select(i);
  }
  function attach(){
    for(const [group,[name]] of groups.entries()){
      const b=document.createElement('button');b.textContent=name;b.dataset.group=group;
      b.onclick=()=>browse(group);$('actorGroups').appendChild(b);
    }
    for(const [i,[name]] of entries.entries()){
      const b=document.createElement('button');b.textContent=name;b.dataset.actor=i;
      b.onclick=()=>select(i);$('actorList').appendChild(b);
    }
    $('gallery').onclick=()=>{
      if(!Diorama.available)return toast('模型载入中，请稍候');
      const u=board.find(u=>u.id===selected?.id);
      const i=u?entries.findIndex(e=>e[1]===D[u.t].world+'-'+D[u.t].kind+'-1'):-1;
      const first=entries.findIndex(e=>e[1]===level+'-arrow-1');
      const id=i>=0?i:([0,2,3,5].includes(level)?entries.findIndex(e=>e[1].startsWith(level+'-')):first);
      browse(groups.findIndex(([,ids])=>ids.includes(id)),id);
      clearDrag();panel.showModal();document.body.classList.add('inspecting');
    };
    panel.addEventListener('close',()=>{document.body.classList.remove('inspecting');dragX=null});
    $('closeGallery').onclick=()=>panel.close();
    $('actorStars').onclick=()=>{star=star%3+1;$('actorStars').textContent='★'.repeat(star)};
    const toggle=on=>{spin=on;$('spin').textContent=spin?'停止旋转':'自动旋转'};
    $('spin').onclick=()=>toggle(!spin);
    for(const b of panel.querySelectorAll('[data-act]'))b.onclick=()=>{action=b.dataset.act;start=performance.now()};
    canvas.onpointerdown=e=>{dragX=e.clientX;canvas.setPointerCapture(e.pointerId);toggle(false)};
    canvas.onpointermove=e=>{if(dragX!==null){yaw+=(e.clientX-dragX)*.014;dragX=e.clientX}};
    canvas.onlostpointercapture=()=>{dragX=null};
    canvas.addEventListener('wheel',e=>{e.preventDefault();k=clamp(k*Math.exp(-e.deltaY*.001),.68,1.34)},{passive:false});
  }
  function draw(dt,now){
    if(spin)yaw+=dt*.397;
    const phase=(now-start)/(action==='death'?1250:action==='walk'?1420:720);
    if(phase>1)action='';
    Diorama.showModel(canvas,entries[index][1],yaw,k,action,Math.min(1,phase),star);
  }
  return {attach,draw,get open(){return panel.open}};
})();
