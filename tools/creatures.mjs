import {kit} from './sculpts.mjs';

// Shared shoulder and hip pivots let the same hit and death animation drive each creature.
const sides=[-1,1],dark='#201c33',white='#fff1d8',gold='#ecab3f',red='#ff3b43',aqua='#36deff';
const ball=(g,x,y,z,r,c,m=3)=>g.oval(x,y,z,r,r,r,c,m,1,12);
function paw(g,a,c){
  g.oval(a*.143,.111,.049,.128,.118,.17,c,2,.732);
  g.oval(a*.143,.171,.021,.122,.047,.131,dark,3);
}
function eyes(g,x,y,z,c=red){
  for(const a of sides){
    g.oval(a*x,y,z,.067,.091,.032,dark,3,1,16);
    g.oval(a*x,y,z+.024,.042,.058,.019,c,4);
    ball(g,a*x-.01,y+.027,z+.041,.014,white,4);
  }
}
function bell(g,x,y,z,r){
  ball(g,x,y,z,r,gold);
  g.ring(x,y,z,r,.009,'#b06328',3,false,12);
  ball(g,x,y-.02,z+r,.014,dark);
}
function familiar(p,w){
  const {hat,body}=p,fox=w===1,panda=w===3;
  const c=fox?'#ed6038':panda?dark:'#514969',fur=panda?white:c;
  body.oval(0,.399,0,.26,.273,.231,c,2);
  body.oval(0,.36,.14,.198,.192,.124,white,2);
  hat.oval(0,.84,0,.372,.333,.322,fur,2,1,24);
  for(const a of sides){
    const arm=a<0?p.hand:p.off;
    arm.oval(a*.286,.444,.086,.105,.198,.109,c,2,.872,14,a*.318);
    ball(arm,a*.341,.302,.139,.095,panda?dark:white,2);
    paw(a<0?p.left:p.right,a,c);
    if(panda){
      ball(hat,a*.282,1.062,-.024,.142,dark,2);
      ball(hat,a*.282,1.062,.042,.094,'#806070',2);
      hat.oval(a*.144,.855,.267,.115,.125,.067,dark,2,.878,16,-a*.468);
    }else{
      const ear=[[a*.214,1.006,-.028,.159],[a*.293,1.182,-.057,.105],[a*.332,1.351,-.072,.005]];
      hat.tube(ear,.12,c,2,12);
      hat.tube([[a*.243,1.077,.101,.078],[a*.314,1.288,-.019,.006]],.1,'#ff9c8a',2);
      hat.oval(a*.157,.738,.196,.205,.097,.123,white,2,.9,16,a*.379);
      hat.oval(a*.162,.958,.284,.095,.028,.033,fox?white:'#bb9b84',2,.8,12,a*.442);
    }
    if(fox){
      const wing=a<0?p.wing:p.wing2;
      wing.tube([[a*.058,.291,-.169,.093],[a*.29,.329,-.341,.127],[a*.467,.555,-.446,.174],[a*.462,.667,-.5,.124]],.1,c,2,12);
      wing.tube([[a*.463,.667,-.5,.125],[a*.415,.774,-.509,.086],[a*.314,.851,-.543,.005]],.1,white,2,12);
      hat.oval(a*.31,.809,.222,.084,.021,.016,red,2,.834,10,a*.416);
    }
  }
  hat.oval(0,.742,.302,.136,.081,.079,white,2);
  hat.oval(0,.776,.381,.049,.033,.026,dark,3);
  eyes(hat,.139,.863,panda?.326:.298,fox?'#ff9723':red);
  body.oval(0,.573,0,.316,.085,.273,panda?'#377964':fox?'#ab2047':'#982c3a',2,.78);
  bell(body,0,.496,.269,.075);
  if(panda){
    hat.oval(0,1.139,0,.498,.059,.424,'#a26831',1);
    hat.tube([[0,1.132,0,.502],[0,1.342,0,.045]],.2,'#cf984e',1,16);
    ball(hat,0,1.338,0,.048,'#34776d');
    p.hand.tube([[-.381,.115,.124],[-.411,1.02,.138]],.044,'#496842',1);
    for(let j=0;j<4;j++)p.hand.ring(-.401,.306+j*.211,.131,.044,.009,'#c0d467');
  }else if(!fox){
    hat.oval(0,1.069,0,.327,.153,.293,'#625d88',3,.63);
    hat.ring(0,1.068,0,.322,.024,gold,3);
    for(let i=-1;i<=1;i++)hat.tube([[i*.106,1.183,0,.068],[i*.159,1.319-.047*Math.abs(i),0,.002]],.04,gold,3);
  }else{
    hat.oval(0,1.021,.247,.037,.087,.021,white,2);
    for(let j=0;j<5;j++){
      const a=j*Math.PI*.4;
      ball(hat,.284+.069*Math.cos(a),1.091+.069*Math.sin(a),.151,.049,'#ff729f',2);
    }
    ball(hat,.284,1.091,.17,.042,gold);
  }
}
function automaton(p,steam){
  const {hat,body}=p;
  const c=steam?'#b35f22':'#5243ac',light=steam?orangeGlow:'#ff1f84',trim=steam?gold:aqua;
  body.oval(0,.414,0,.244,.247,.226,dark,3,.681);
  body.oval(0,.413,0,.269,.179,.248,c,3,.491);
  for(let j=0;j<3;j++)body.pad(0,.329+.076*j,.248,.242,.032,.03,light,4,8);
  hat.oval(0,.847,0,.371,.303,.336,c,3,steam?.549:.376,20);
  for(const a of sides){
    const arm=a<0?p.hand:p.off;
    arm.oval(a*.309,.466,0,.133,.163,.151,trim,3,.61);
    arm.oval(a*.386,.318,.052,.119,.171,.146,c,3,.597);
    arm.oval(a*.393,.266,.194,.069,.071,.036,light,4);
    paw(a<0?p.left:p.right,a,dark);
    hat.oval(a*.364,.857,0,.065,.129,.123,trim,3,.562);
    if(!steam){
      hat.tube([[a*.314,1.023,-.119,.07],[a*.422,1.277,-.234,.031],[a*.425,1.342,-.273,.01]],.04,trim,4);
      p[a<0?'wing':'wing2'].oval(a*.393,.642,-.288,.062,.371,.106,c,3,.424,12,-a*.781);
    }
  }
  if(steam){
    for(let j=0;j<2;j++){
      const x=(j-.5)*.319;
      hat.oval(x,.869,.324,.159,.158,.062,dark,3);
      hat.ring(x,.869,.365,.144,.027,gold,3,true);
      ball(hat,x,.869,.389,.083,light,4);
    }
    hat.oval(0,1.221,0,.119,.134,.119,dark,3,.45);
    hat.oval(0,1.327,0,.147,.036,.147,gold,3);
    hat.oval(0,1.367,0,.104,.019,.104,dark);
    body.ring(0,.579,-.294,.261,.043,gold,3,true);
  }else{
    hat.pad(0,.859,.293,.694,.317,.187,dark,3);
    for(const a of sides)hat.oval(a*.149,.858,.391,.096,.026,.022,light,4,.617,12,a*.488);
    hat.pad(0,.653,.34,.256,.031,.046,trim,4,8);
  }
}
const orangeGlow='#ff932a';
function crab(p){
  const {hat,body}=p,c='#e45044';
  body.oval(0,.439,0,.421,.267,.322,c,3,1,20);
  body.oval(0,.334,.134,.34,.145,.225,'#ffb26c',2);
  for(const a of sides){
    const arm=a<0?p.hand:p.off,leg=a<0?p.left:p.right;
    for(let j=0;j<3;j++){
      const z=(j-1)*.222;
      leg.tube([[a*.226,.38,z,.077],[a*.422,.273,z,.054],[a*.48,.047,z,.009]],.048,c,3);
    }
    arm.tube([[a*.323,.418,.044],[a*.518,.459,.099],[a*.562,.631,.158]],.071,'#b33934',3);
    arm.oval(a*.552,.707,.182,.162,.167,.132,c,3);
    for(const b of sides)arm.tube([[a*.55+b*.077,.741,.177,.089],[a*.559+b*.101,.877,.154,.058],[a*.539+b*.067,.939,.156,.004]],.062,'#ff8250',3);
    hat.tube([[a*.113,.556,.088],[a*.161,.833,.093]],.058,c,3);
    ball(hat,a*.161,.828,.106,.134,white,2);
    hat.tube([[a*.076,.632,-.181,.063],[a*.241,.831,-.284,.041],[a*.245,.931,-.33,.01]],.06,'#ff968e',2);
  }
  eyes(hat,.161,.836,.224);
  body.tube([[-.093,.423,.321],[0,.398,.339],[.093,.423,.321]],.014,dark);
  for(let i=-2;i<=2;i++)ball(body,.113*i,.61-.016*i*i,-.163,.044,white);
}
function penguin(p){
  const {body,hat}=p,c='#282e55';
  body.oval(0,.449,0,.297,.357,.269,c,2,1,20);
  body.oval(0,.439,.141,.249,.283,.164,white,2);
  hat.oval(0,.866,0,.329,.309,.301,c,2,1,20);
  for(const a of sides){
    const arm=a<0?p.hand:p.off,leg=a<0?p.left:p.right;
    leg.oval(a*.153,.071,.097,.143,.064,.187,'#ff951a',3,.773);
    arm.oval(a*.333,.484,0,.085,.262,.151,c,2,.93,12,a*.474);
    hat.oval(a*.122,.836,.188,.174,.212,.131,white,2);
    hat.oval(a*.135,.948,.321,.105,.022,.023,c,2,.709,12,a*.295);
    hat.oval(a*.325,.859,-.006,.089,.141,.135,'#c73c54',2);
  }
  eyes(hat,.125,.858,.309,'#4c8aff');
  hat.oval(0,.773,.31,.103,.054,.118,'#ffae2a',3);
  body.oval(0,.663,0,.342,.098,.301,'#c43550',2,.553,16,.083);
  body.oval(.217,.512,.211,.084,.191,.059,'#f13b52',2,.5,12,.422);
  hat.oval(0,1.096,0,.321,.181,.311,'#409fd8',2);
  hat.ring(0,1.062,0,.293,.049,white,2);
  ball(hat,0,1.302,0,.093,white,2);
  for(let j=-1;j<=1;j++)ball(body,0,.411+j*.092,.304,.031,gold);
}
function imp(p){
  const {hat,body}=p;
  body.oval(0,.425,0,.238,.279,.222,'#7744b6',2);
  hat.oval(0,.876,0,.359,.328,.327,'#362669',3,1,24);
  hat.oval(0,.841,.163,.264,.226,.216,dark);
  eyes(hat,.109,.855,.361,'#ffabff');
  for(let i=0;i<5;i++){
    const t=i*Math.PI*.4;
    hat.tube([[.212*Math.sin(t),.884+.202*Math.cos(t),-.026,.191],[.419*Math.sin(t),.884+.419*Math.cos(t),-.027,.091],[.532*Math.sin(t),.884+.532*Math.cos(t),-.057,.006]],.1,gold,3);
    ball(hat,.49*Math.sin(t),.884+.49*Math.cos(t),-.048,.051,'#ffe786',4);
  }
  for(const a of sides){
    paw(a<0?p.left:p.right,a,dark);
    const arm=a<0?p.hand:p.off;
    arm.oval(a*.276,.43,.065,.109,.135,.14,'#9264df',3);
    ball(arm,a*.307,.431,.173,.083,'#ff9bff',4);
  }
  body.ring(0,.454,0,.421,.021,gold,3);
  ball(body,.34,.443,.247,.066,aqua,4);
  hat.ring(0,1.197,0,.48,.021,gold,3);
}
export function creature(w){
  const p=kit();
  if([0,1,3].includes(w))familiar(p,w);
  else if(w===4||w===6)automaton(p,w===6);
  else if(w===7)crab(p);
  else if(w===8)penguin(p);
  else if(w===9)imp(p);
  else throw Error('Missing creature '+w);
  return p;
}
