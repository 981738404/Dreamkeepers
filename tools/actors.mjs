import {creature} from './creatures.mjs';
import {knight,brute,moth,artisan,machine} from './sculpts.mjs';
import '../game/geometry.js';
import {createHash} from 'node:crypto';
import {writeFile,mkdir} from 'node:fs/promises';

// Actor dimensions in grid cells. Each nonempty mesh becomes a named joint.
const gold='#ffb23e',cream='#fff0ca',ink='#241a39',glow='#88ffdd',rose='#ff6785',lake='#219eaa';
function actor(w,kind,star){
  if(kind==='normal'&&w!==2&&w!==5)return creature(w);
  if(w===0&&kind==='guard')return knight(star);
  if(w===5&&kind==='boss')return brute();
  if(w===5&&kind==='fast')return moth();
  if(kind==='bomb'||kind==='chain')return machine(kind,star);
  if(w===0||kind==='arrow'&&w!==2&&w!==5||['buff','mage','fire','frost'].includes(kind))return artisan(kind,star,w);
  const toy=w===2,guard=kind==='guard',hero=guard||kind==='arrow';
  const boss=kind==='boss',fast=kind==='fast',tank=kind==='tank';
  const body=new Geometry(),hat=new Geometry(),left=new Geometry(),right=new Geometry(),hand=new Geometry(),off=new Geometry();
  const fabric=toy?2:1;
  const coat=hero?(toy?(guard?'#ad542d':'#fff6e4'):(guard?'#954931':'#218279')):
    toy?(boss?'#9f519d':tank?'#3556ac':fast?'#f35536':'#ffbf27'):
    boss?'#522d3c':tank?'#48677b':fast?'#843ea2':'#b85249';
  const trim=star===3?gold:star===2?'#c1ebff':hero?lake:'#e76545';
  const sides=[-1,1];
  const sphere=(g,x,y,z,r,c,m=0)=>g.oval(x,y,z,r,r,r,c,m);
  const tuft=(g,x,y,z,r,h,c,lean=0)=>g.oval(x,y,z,r,h,r*.74,c,2,.89,12,lean);
  const eye=(x,y,z)=>{
    hat.oval(x,y,z,.044,.061,.033,hero?ink:'#ff5940',hero?3:4);
    sphere(hat,x-.01,y+.023,z+.027,.016,cream,4);
  };
  body.oval(0,.39,0,.305,.305,.23,coat,fabric);
  body.oval(0,.365,.17,.185,.195,.09,hero?cream:trim,2);
  for(const a of sides){
    const leg=a<0?left:right;
    leg.oval(a*.157,.103,.042,.133,.11,.185,toy?trim:'#35213a',fabric,.75);
    (a<0?hand:off).oval(a*.29,.414,.025,.106,.164,.123,coat,fabric,.9,12,a*.36);
    sphere(a<0?hand:off,a*.344,.322,.082,.095,hero?cream:trim,fabric);
  }
  const face=toy&&hero&&!guard?cream:coat;
  hat.oval(0,.79,0,.356,.314,.302,face,fabric,tank?.47:.92,16);
  if(hero){
    body.oval(0,.57,0,.34,.073,.263,guard?'#18bfc3':rose,2);
    body.tube([[-.23,.57,0,.073],[-.4,.49,-.25,.065],[-.54,.6,-.43,.02]],.04,rose,2);
    if(!toy){
      hat.oval(0,.78,.18,.284,.226,.167,cream,2);
      if(guard){
        hat.oval(0,1,0,.414,.208,.34,'#663034',1);
        hat.ring(0,.98,0,.37,.045,'#c27638',1);
        hat.tube([[0,1.14,0,.05],[.04,1.28,0,.045],[.115,1.32,0,.025]],.04,'#6b3629',1);
        for(let i=0;i<9;i++)sphere(hat,.32*Math.cos(i*.698),1.078,.28*Math.sin(i*.698),.045,'#b8703d',1);
      }else{
        for(const a of sides){
          hat.tube([[a*.13,.99,0],[a*.22,1.24,0],[a*.31,1.25,0]],.023,ink);
          sphere(hat,a*.31,1.25,0,.06,glow,4);
          tuft(body,a*.318,.67,-.165,.142,.33,'#5af3cf',-a*.57);
        }
        sphere(body,0,.38,-.26,.18,'#fff388',4);
      }
    }else{
      for(const a of sides){
        const len=guard?.153:.32;
        tuft(hat,a*.219,1.018+len*.43,0,.131,len,face,-a*.27);
        tuft(hat,a*.22,1.024+len*.43,.06,.079,len*.76,guard?gold:rose,-a*.27);
      }
      hat.oval(0,.705,.276,.149,.109,.065,'#ffe0bc',2);
      hat.oval(0,.746,.341,.046,.031,.025,guard?ink:rose,3);
      for(const a of sides)hat.oval(a*.211,.755,.248,.052,.029,.026,rose);
      if(!guard){
        const coil=Array.from({length:30},(_,i)=>[Math.cos(i*.65)*.081,.97+i*.009,-.302+Math.sin(i*.65)*.081]);
        hat.tube(coil,.018,'#6899bb',3);sphere(hat,0,1.27,-.302,.091,rose,3);
      }
    }
    for(const a of sides)eye(a*.126,.837,toy?.278:.331);
    if(guard){
      off.oval(.303,.404,.287,.253,.264,.084,trim,3);
      off.ring(.303,.404,.345,.205,.024,gold,3,true);
      if(toy)for(const a of sides)for(const b of sides)sphere(off,.303+a*.061,.404+b*.061,.367,.03,ink);
      else tuft(off,.303,.404,.38,.092,.155,glow,-.46);
    }else{
      off.tube([[.33,.19,.257],[.465,.325,.274],[.479,.479,.25],[.35,.711,.22]],.032,gold,3);
      off.tube([[.33,.19,.257],[.293,.45,.199],[.35,.711,.22]],.009,cream);
      sphere(off,.45,.453,.293,.072,toy?rose:glow,4);
    }
    if(star>=2)for(const a of sides){
      body.oval(a*.323,.54,0,.151,.105,.156,trim,3,.6);
      tuft(hat,a*.353,.947,-.105,.079,.249,trim,-a*.78);
      body.oval(a*.202,.456,-.237,.17,.369,.051,guard?lake:rose,2,.9,12,a*.42);
    }
    if(star===3){
      hat.ring(0,1.401,0,.349,.028,gold,4);
      for(let i=-2;i<=2;i++)tuft(hat,i*.137,1.385,.156,.053,i===0?.175:.108,gold,-i*.23);
      for(const a of sides)for(let j=0;j<3;j++)tuft(body,a*(.375+j*.079),.656+j*.09,-.245,.078,.277,j===1?gold:glow,-a*.8);
    }
  }else{
    if(toy){
      if(boss){
        for(const a of sides){
          sphere(hat,a*.28,1.024,0,.167,coat,2);
          sphere(hat,a*.28,1.024,.102,.097,rose,2);
          body.pad(a*.382,.355,.081,.274,.338,.33,rose);
        }
        hat.oval(0,.725,.28,.147,.083,.065,cream,2);
        sphere(hat,0,.754,.34,.047,ink);
        for(let j=-3;j<=3;j++)hat.tube([[j*.047-.016,.934,.253],[j*.047+.016,.98,.236]],.012,cream);
        for(let j=-1;j<=1;j++)tuft(hat,j*.104,1.132,0,.083,.144,gold,-.34*j);
      }else if(tank){
        for(const a of sides){
          body.pad(a*.375,.43,.034,.226,.36,.41,'#4b9bdd',3);
          for(let j=0;j<3;j++)sphere(body,a*.29,.131,(j-1)*.168,.105,ink);
        }
        hat.pad(0,1.09,0,.37,.105,.265,gold,3);hat.pad(0,1.19,0,.12,.15,.12,rose,3);
      }else if(fast){
        for(const a of sides)body.oval(a*.467,.545,-.083,.336,.055,.206,'#ffe760',3,.54);
        hat.oval(0,.756,.327,.091,.091,.123,cream,3);
        hat.oval(0,.754,.414,.33,.047,.027,lake,3,.87,12,.63);
      }else{
        hat.oval(0,.716,.297,.146,.061,.136,'#fc6b19',3);
        hat.tube([[0,1.063,0],[.036,1.176,0],[.14,1.196,0]],.05,rose);
        body.ring(0,.684,-.35,.178,.043,gold,3,true);
      }
    }else{
      if(tank){
        body.oval(0,.51,-.206,.455,.438,.395,'#246364',3,.73);
        for(let j=0;j<4;j++)body.ring(0,.292+j*.133,-.145,.402,.034,'#9fbb74');
      }else if(!fast&&!boss){
        hat.oval(0,.99,0,.413,.196,.367,'#e35238',2);
        for(let i=0;i<5;i++)sphere(hat,Math.cos(i*1.33)*.282,1.113,Math.sin(i*1.33)*.235,.061,'#ffde94');
      }
      for(const a of sides){
        if(boss){
          hat.tube([[a*.17,.963,0,.101],[a*.459,1.146,0,.077],[a*.589,1.474,0,.058],[a*.53,1.653,0,.012]],.05,'#c78345',1);
          hat.tube([[a*.473,1.181,0,.057],[a*.319,1.427,0,.009]],.051,gold);
          for(let j=0;j<3;j++)tuft(body,a*(.319+j*.094),.516+j*.08,0,.095,.254,'#7bbc78',-a*.54);
        }else if(fast){
          for(let j=0;j<4;j++)tuft(body,a*(.347+j*.101),.596+j*.094,0,.106,.295,j%2?'#ff86cc':'#a36aeb',-a*.49);
          tuft(hat,a*.23,1.023,-.054,.094,.202,ink,-a*.43);
        }else if(tank)tuft(hat,a*.205,1,0,.086,.236,'#acde81',-a*.25);
      }
    }
    hat.oval(0,.834,.263,.255,.111,.05,ink,0,.55);
    for(const a of sides)eye(a*.12,.841,.313);
  }
  return {body,hat,left,right,hand,off};
}
const doc={asset:{version:'2.0',generator:'Dreamkeepers / actors.mjs'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],buffers:[],bufferViews:[],accessors:[],animations:[],materials:[{name:'Tint',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.72}}]};
let bytes=0;const parts=[],views=new Map();
function view(a,stride){
  // Share unchanged limbs and animation tracks across star levels.
  const key=(stride||0)+':'+createHash('sha256').update(a).digest('hex');
  if(views.has(key))return views.get(key);
  const i=doc.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:a.byteLength,...(stride?{byteStride:stride}:{})})-1;
  views.set(key,i);parts.push(Buffer.from(a.buffer));bytes+=a.byteLength;return i;
}
function acc(bufferView,count,type,byteOffset=0,extra={}){
  return doc.accessors.push({bufferView,componentType:5126,count,type,byteOffset,...extra})-1;
}
const times=acc(view(new Float32Array([0,.25,.5,.75,1])),5,'SCALAR',0,{min:[0],max:[1]});
function exportPart(name,g){
  const {v,i}=g.data(),n=v.length/10,b=view(v,40);
  const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x);
  for(let j=0;j<v.length;j+=10)for(let k=0;k<3;k++){min[k]=Math.min(min[k],v[j+k]);max[k]=Math.max(max[k],v[j+k])}
  const attributes={POSITION:acc(b,n,'VEC3',0,{min,max}),NORMAL:acc(b,n,'VEC3',12),COLOR_0:acc(b,n,'VEC3',24),_SURFACE:acc(b,n,'SCALAR',36)};
  const indices=acc(view(i),i.length,'SCALAR',0,{componentType:5125});
  const mesh=doc.meshes.push({name,primitives:[{attributes,indices,material:0}]})-1;
  return doc.nodes.push({name,mesh})-1;
}
let count=0;
const catalog=[
  [2,['arrow','guard','normal','fast','tank','boss']],
  [5,['arrow','guard','normal','fast','tank','boss','buff']],
  [0,['arrow','guard','bomb','chain','frost','fire']],
  [3,['mage']],
  ...[1,3,4,6,7,8,9].map(w=>[w,['arrow']]),
  ...[0,1,3,4,6,7,8,9].map(w=>[w,['normal']])
];
for(const [w,kinds] of catalog)for(const kind of kinds){
  for(let st=1;st<=(['normal','fast','tank','boss'].includes(kind)?1:3);st++){
    const key=[w,kind,st].join('-'),children=[],channels=[],samplers=[];
    for(const [part,g] of Object.entries(actor(w,kind,st))){
      if(!g.i.length)continue;
      const node=exportPart(key+'-'+part,g);
      children.push(node);
      const sign=part==='left'?1:part==='right'?-1:0;
      const moves=[0,1,0,-1,0].flatMap(a=>[0,sign?Math.max(0,a*sign*.09):Math.abs(a)*.03,sign*a*.096]);
      const output=acc(view(new Float32Array(moves)),5,'VEC3');
      channels.push({target:{node,path:'translation'},sampler:samplers.push({input:times,output})-1});
    }
    doc.animations.push({name:key+'-walk',channels,samplers});
    doc.scenes[0].nodes.push(doc.nodes.push({name:key,children,translation:[(count%5)*2,0,Math.floor(count/5)*2]})-1);
    count++;
  }
}
doc.buffers.push({byteLength:bytes});
const json=Buffer.from(JSON.stringify(doc));
const padded=Buffer.alloc(Math.ceil(json.length/4)*4,32);json.copy(padded);
const header=(...a)=>Buffer.from(new Uint32Array(a).buffer);
const file=Buffer.concat([header(0x46546c67,2,28+padded.length+bytes,padded.length,0x4e4f534a),padded,header(bytes,0x004e4942),...parts]);
await mkdir('game/models',{recursive:true});
await writeFile('game/models/actors.glb',file);
console.log(count,'actors;',file.length,'bytes');
