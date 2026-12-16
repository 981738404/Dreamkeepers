// Parts are authored in the same Y-up space as the playfield. The runtime pivots
// each limb at its shoulder and moves capes, crests and wings independently.
const gold='#f4b443', bronze='#a06025', ivory='#ffeab6', iron='#566075', steel='#c9d3e1', dark='#221b30', blue='#274496', jade='#14615c';
const sides=[-1,1],tau=2*Math.PI;
function kit(){
  const body=new Geometry(),hat=new Geometry(),left=new Geometry(),right=new Geometry();
  const hand=new Geometry(),off=new Geometry(),wing=new Geometry(),wing2=new Geometry();
  return {body,hat,left,right,hand,off,wing,wing2};
}
function bead(g,x,y,z,r,c,m=3){g.oval(x,y,z,r,r,r,c,m,1,10)}
function cable(g,p,c,r=.022,m=3){g.tube(p,r,c,m,10)}
function disc(g,x,y,z,r,c,m=3){g.oval(x,y,z,r,r,r*.184,c,m,.74,20)}
function studRing(g,x,y,z,r,count,c){
  for(let i=0;i<count;i++){
    const a=i*tau/count;
    bead(g,x+Math.sin(a)*r,y+Math.cos(a)*r,z,.013,c);
  }
}
function leaf(g,x,y,z,s,c,a=0,m=2){g.oval(x,y,z,s*.364,s,s*.27,c,m,.85,12,a)}
function blossom(g,x,y,z,r){
  for(let i=0;i<5;i++){
    const t=i*tau/5;
    leaf(g,x+Math.sin(t)*r*.6,y+Math.cos(t)*r*.6,z,r*.69,i%2?'#ef5469':'#ff8a83',-t);
  }
  bead(g,x,y,z+.024,r*.39,gold);
}
function mask(g,c,light){
  g.oval(0,.998,.013,.31,.31,.284,c,3,.78,24);
  g.pad(0,.987,.239,.525,.151,.139,dark,0);
  for(const a of sides){
    g.oval(a*.107,.986,.319,.063,.028,.019,light,4,.55,10,a*.24);
    g.oval(a*.195,.857,.204,.09,.134,.069,c,3,.54,12,-a*.18);
    cable(g,[[0,1.058,.335],[a*.146,1.09,.313],[a*.27,1.087,.206],[a*.31,1.056,0]],gold);
    g.ring(a*.291,1.053,.024,.077,.018,bronze,3,true);
    bead(g,a*.294,1.04,.044,.077,gold);
  }
  g.pad(0,.904,.316,.05,.295,.041,gold,3);
}
function frame(p,c,accent,large=false){
  const {body,left,right,hand,off}=p;
  const w=large?.359:.272;
  body.oval(0,.532,0,w,.314,.231,c,3,.684,18);
  body.oval(0,.61,.018,w+.031,.16,.238,c,3,.634,16);
  body.oval(0,.421,0,w+.012,.058,.249,'#613d2e',1,.43);
  body.pad(0,.418,.245,.159,.101,.039,gold,3);
  body.pad(0,.418,.273,.091,.057,.021,bronze,3);
  for(const a of sides){
    const leg=a<0?left:right,arm=a<0?hand:off,x=a*w*.64;
    leg.oval(x,.256,0,.113,.158,.115,dark,2);
    leg.oval(x,.105,.047,.139,.106,.181,c,3,.638,16);
    leg.oval(x,.041,.054,.147,.04,.191,'#362536',1,.51);
    leg.oval(x,.177,0,.143,.045,.138,accent,3,.66);
    leg.oval(x,.248,.092,.099,.093,.066,c,3,.627);
    arm.oval(a*w*1.14,.556,0,.115,.22,.116,'#422738',2,.79,12,a*.29);
    arm.oval(a*(w+.122),.406,.079,.128,.15,.137,c,3,.65);
    arm.oval(a*(w+.122),.443,.074,.138,.039,.144,accent,3,.54);
    arm.oval(a*(w+.125),.326,.136,.113,.104,.119,'#613526',1,.57);
    for(let j=0;j<3;j++)arm.oval(a*(w+.076+j*.046),.321,.234,.027,.056,.036,c,3,.64,8);
    arm.oval(a*(w+.041),.691,0,.19,.171,.199,c,3,.706,16);
    arm.oval(a*(w+.041),.658,0,.203,.048,.209,accent,3,.6,16);
    for(const v of [-1,1])bead(arm,a*(w+.041)+v*.077,.711,.186,.021,gold);
  }
}
function cape(p,c,trim){
  const g=p.wing;
  for(let j=-3;j<=3;j++){
    const x=j*.072;
    cable(g,[[x,.709,-.18,.072],[x*1.3,.462,-.285,.083],[x*1.54,.193,-.348,.093]],c,.05,2);
    g.oval(x*1.54,.178,-.339,.097,.04,.095,trim,3,.673);
  }
}
function knight(st){
  const p=kit(),{body,hat,hand,off}=p;
  frame(p,iron,gold);cape(p,blue,gold);mask(hat,iron,'#ffe658');
  hat.oval(0,1.127,.015,.319,.194,.285,bronze,3,.8,24);
  for(let j=-2;j<=2;j++){
    hat.oval(j*.076,1.144,.241,.041,.098,.037,gold,3,.51,12,j*-.115);
    hat.pad(j*.076,1.152,.28,.017,.079,.013,dark,0);
  }
  hat.oval(0,1.308,0,.103,.087,.104,gold,3);
  for(let j=-2;j<=2;j++){
    const x=j*.042;
    cable(hat,[[x,1.343,0,.044],[x,1.506,.037,.071],[x,1.605,-.094,.077],[x,1.501,-.277,.073],[x*.87,1.322,-.41,.016]],j%2?blue:'#3b62bc',.05,2);
  }
  body.oval(0,.772,.036,.309,.105,.25,blue,2);
  body.pad(0,.306,.199,.227,.289,.08,blue,2);
  body.ring(0,.295,.25,.055,.017,gold,3,true);studRing(body,0,.295,.251,.075,8,gold);
  for(const a of sides)cable(body,[[0,.539,.275],[a*.147,.613,.246],[a*.245,.736,.165]],gold,.029);
  bead(body,0,.551,.277,.055,st===3?'#42eeff':gold,st===3?4:3);
  // Clock face, toothed brass rim and twin hands.
  const x=.393,y=.526;
  disc(off,x,y,.29,.324,bronze);
  off.ring(x,y,.323,.286,.043,gold,3,true);
  disc(off,x,y,.338,.215,ivory);
  off.ring(x,y,.375,.215,.021,iron,3,true);
  for(let j=0;j<12;j++){
    const t=j*tau/12;
    off.oval(x+.327*Math.sin(t),y+.327*Math.cos(t),.313,.064,.058,.056,j%2?gold:bronze,3,.45,10,-t);
    off.oval(x+.181*Math.sin(t),y+.181*Math.cos(t),.387,.009,.023,.009,bronze,0,.35,8,-t);
  }
  cable(off,[[x-.096,y+.064,.399],[x,y,.402],[x+.079,y+.131,.401]],dark,.013);
  bead(off,x,y,.407,.025,gold);
  cable(hand,[[-.404,.224,.173],[-.413,.469,.273]],'#73432c',.037,1);
  hand.pad(-.414,.468,.289,.306,.056,.074,gold,3);
  cable(hand,[[-.41,.481,.29,.087],[-.473,.913,.421,.081],[-.483,1.218,.499,.002]],steel,.05,3);
  cable(hand,[[-.414,.49,.366],[-.47,.92,.501],[-.481,1.184,.499]],ivory,.011);
  for(const a of sides)bead(hand,-.41+a*.129,.475,.289,.04,gold);
  if(st>=2)for(const a of sides){
    const arm=a<0?hand:off;
    arm.oval(a*.343,.793,0,.201,.114,.188,gold,3,.67,16);
    leaf(hat,a*.294,1.253,0,.186,gold,-a*.617,3);
    if(st===3)for(let j=0;j<4;j++)leaf(p.wing2,a*(.356+j*.091),.863+j*.119,-.245,.297,j%2?'#ffca49':'#99eeff',-a*.79,3);
  }
  return p;
}
function brute(){
  const p=kit(),{hat,body,hand}=p;
  frame(p,'#745145','#b77b37',true);mask(hat,'#5d4740','#ffbb13');
  for(const a of sides){
    const arm=a<0?hand:p.off;
    cable(hat,[[a*.187,1.207,0,.107],[a*.435,1.296,0,.109],[a*.554,1.465,-.032,.073],[a*.475,1.635,-.063,.047],[a*.345,1.666,-.022,.006]],'#71402a',.04,1);
    cable(hat,[[a*.484,1.382,0,.07],[a*.341,1.53,.056,.022],[a*.333,1.563,.086,.006]],'#b17642',.041,1);
    for(let j=0;j<4;j++){
      leaf(hat,a*(.412+j*.037),1.614,.02,.078,j%2?'#699544':'#b0d366',a*(j-2)*.65);
      const x=a*(.237+j*.088);
      leaf(arm,x,.707,.195,.12+.039*(j%3),j%2?'#647e28':'#91a545',-a*.25);
      cable(arm,[[x,.756,-.034,.092],[x+a*.046,.915,-.011,.063],[x+a*.115,1.06-.052*j,0,.002]],j%2?'#ffa71e':'#ffc536',.042,3);
    }
    cable(hat,[[a*.095,1.263,.165,.06],[a*.313,1.223,.133,.058],[a*.362,.963,.138,.037],[a*.28,.797,.162,.02]],'#8a532d',.067,1);
    for(let j=0;j<3;j++)leaf(body,a*(.042+j*.074),.728,.251,.124+.03*(2-j),'#73842a',-a*.27);
    body.oval(a*.158,.52,.25,.123,.101,.064,'#906452',1);
  }
  body.pad(0,.29,.21,.302,.295,.104,'#657132',2);
  leaf(body,0,.281,.28,.09,gold,.54,3);
  cable(hand,[[-.48,.212,.127],[-.55,.827,.324]],'#57382b',.057,1);
  hand.pad(-.608,.846,.37,.387,.34,.238,'#766257',1);
  hand.pad(-.815,.846,.37,.106,.369,.247,'#dab484',3);
  for(let j=0;j<3;j++)leaf(hand,-.613+j*.085,1.022,.367,.132,'#ffa52c',-.262+j*.28,4);
  return p;
}
function moth(){
  const p=kit(),{body,hat}=p;
  frame(p,'#473268','#8876ab');
  hat.oval(0,.966,0,.33,.331,.301,'#44235e',2,.793,20);
  hat.oval(0,.958,.211,.256,.238,.112,'#19192f',3,.774,16);
  bead(body,0,.667,.265,.068,'#ff3adf',4);
  for(const a of sides){
    const wing=a<0?p.wing:p.wing2;
    const arm=a<0?p.hand:p.off;
    hat.oval(a*.108,.976,.315,.081,.031,.024,'#ff30ec',4,.82,10,a*.62);
    cable(hat,[[0,1.195,.255],[a*.179,1.087,.313],[a*.255,.977,.29],[a*.212,.871,.254]],'#9573b8',.025);
    cable(hat,[[a*.09,1.211,0],[a*.19,1.369,.041],[a*.358,1.479,.08]],'#ff66c6',.019);
    leaf(hat,a*.32,1.461,.078,.171,'#e850bb',-a*1.134,3);
    for(let j=0;j<3;j++)leaf(body,a*(.127+j*.087),.721,.172,.139,j%2?'#5ae2ee':'#247ab3',-a*1.114);
    for(const b of [1,-1]){
      const x=a*(b===1?.651:.538),y=b===1?.953:.492,q=b===1?-a*.954:a*.755;
      for(let j=0;j<3;j++)wing.oval(x,y,-.206+j*.038,.264-j*.058,.631-j*.095,.043,['#302047','#3ebacd','#703779'][j],2,.932,20,q);
      const cx=x+a*.134,cy=y+b*.121;
      disc(wing,cx,cy,-.075,.128,dark);
      wing.ring(cx,cy,-.057,.091,.023,'#ff42c6',4,true,18);
      bead(wing,cx,cy,-.041,.037,'#a9fdfb',4);
    }
    cable(arm,[[a*.388,.35,.19,.066],[a*.474,.211,.316,.047],[a*.591,.113,.437,.008]],'#ff40df',.04,4);
  }
  return p;
}
export {kit,knight,brute,moth};

// Local silhouettes on the common apprentice rig.
const uniforms={
  1:['#cc3961','#442138'],3:['#2b645d','#252439'],4:['#41378c','#dd89ff'],
  6:['#8c4335','#52242a'],7:['#22859b','#60338a'],8:['#3972ab','#ecdebe'],9:['#5935a5','#9bc8ff']
};
function costume(p,w,robe,hair){
  const {body,hat,hand,off}=p;
  const aqua='#39eaff';
  if(w===1){
    for(const a of sides){
      bead(hat,a*.234,1.208,-.081,.17,hair,2);
      cable(hat,[[a*.258,1.13,0,.11],[a*.381,.926,-.118,.104],[a*.406,.668,-.178,.096],[a*.352,.43,-.241,.033]],hair,.12,2);
      leaf(body,a*.116,.396,-.22,.223,robe,a*-.993);
      blossom(hat,a*.265,1.217,.114,.114);
    }
    blossom(hand,-.57,.611,.258,.086);
    body.oval(0,.411,0,.283,.071,.245,'#ffb4cb',2);
  }else if(w===3){
    hat.tube([[0,1.166,0,.49],[0,1.369,-.026,.078]],.23,'#2a4256',3,18);
    hat.ring(0,1.164,0,.48,.018,gold,3);
    bead(hat,0,1.367,-.021,.066,gold);
    for(const a of sides)cable(hat,[[a*.392,1.162,.048],[a*.367,.91,.081],[a*.194,.696,.134]],bronze,.011,1);
    cape(p,robe,gold);
  }else if(w===4){
    hat.pad(0,.995,.306,.586,.161,.088,dark,3);
    hat.pad(0,1.004,.349,.517,.035,.026,aqua,4);
    for(const a of sides){
      hat.oval(a*.342,.979,0,.069,.149,.145,robe,3,.619);
      hat.oval(a*.378,.979,0,.041,.121,.1,aqua,4);
      hat.tube([[a*.306,1.026,-.07,.042],[a*.411,1.391,-.181,.016]],.024,'#ff64c5',4);
      const wing=a<0?p.wing:p.wing2;
      wing.oval(a*.299,.596,-.254,.114,.34,.106,dark,3,.54,12,-a*.532);
      wing.oval(a*.299,.596,-.331,.077,.28,.052,aqua,4,.64,10,-a*.532);
    }
  }else if(w===6){
    hat.oval(0,1.364,0,.263,.21,.241,'#5e3729',1,.37,16);
    hat.oval(0,1.194,0,.412,.059,.358,bronze,3);
    hat.ring(0,1.249,0,.267,.026,gold,3);
    for(const a of sides){
      disc(hat,a*.136,1.211,.265,.113,'#368097');
      hat.ring(a*.136,1.214,.276,.119,.022,gold,3,true);
      body.oval(a*.169,.539,-.253,.138,.294,.126,bronze,3,.587);
      body.ring(a*.169,.71,-.251,.135,.021,gold,3);
    }
  }else if(w===7){
    for(const a of sides){
      for(let j=0;j<3;j++){
        leaf(hat,a*.342,.938+.087*j,-.075,.174,j%2?'#f76580':'#f69e84',-a*(1.372-.333*j));
        bead(hat,a*(.237-j*.032),1.177+j*.046,.161,.037,ivory);
      }
      hat.tube([[a*.169,1.184,0,.066],[a*.284,1.288,-.038,.054],[a*.331,1.459,-.049,.015]],.054,'#f87573',2);
      hat.tube([[a*.285,1.299,-.027,.047],[a*.181,1.409,-.029,.009]],.029,'#f87573',2);
    }
    bead(hat,0,1.228,.201,.099,ivory);
    for(let i=0;i<6;i++)bead(body,.151*Math.sin(i*1.256),.568+.132*Math.cos(i*1.256),.184,.043,ivory);
  }else if(w===8){
    hat.oval(0,1.186,0,.339,.208,.314,robe,2);
    for(let j=0;j<19;j++)bead(hat,.326*Math.sin(j*tau/19),1.148,.298*Math.cos(j*tau/19),.068,'#fffaff',2);
    for(const a of sides){
      hat.oval(a*.34,.934,.011,.094,.201,.148,robe,2,.516,16,a*.15);
      bead(hat,a*.364,.77,.022,.079,'#fffaff',2);
    }
    bead(hat,.1,1.386,-.044,.102,'#fffaff',2);
    cape(p,'#7ad2ed',ivory);
  }else{
    hat.ring(0,1.32,0,.426,.016,gold,3);
    bead(hat,-.354,1.322,.24,.069,'#ff7791',4);
    for(const a of sides){
      const wing=a<0?p.wing:p.wing2;
      for(let j=0;j<3;j++)leaf(wing,a*(.284+j*.084),.673-j*.119,-.183,.32,j%2?ivory:'#af75ff',-a*(.454+.446*j),3);
    }
    off.ring(.467,.73,.155,.151,.017,gold,3,true);
    bead(off,.467,.73,.155,.086,aqua,4);
  }
  if(w===4||w===6){
    const c=w===4?aqua:gold;
    hand.oval(-.417,.533,.236,.161,.177,.146,robe,3,.474);
    for(let i=0;i<3;i++)hand.ring(-.417,.555,.26+i*.082,.139,.022,c,3,true,16);
    bead(hand,-.417,.555,.441,.093,c,4);
  }else{
    const tint=w===7?'#ef7259':w===8?aqua:gold;
    cable(hand,[[-.434,.139,.214],[-.598,.397,.223],[-.58,.678,.227],[-.459,.95,.243]],tint,.038);
    cable(hand,[[-.434,.139,.214],[-.366,.482,.177],[-.459,.95,.243]],ivory,.009);
  }
}

function artisan(kind,st,w=0){
  const ink=kind==='mage',bloom=kind==='buff',frost=kind==='frost',ranger=kind==='arrow';
  const p=kit(),{body,hat,hand,off,left,right}=p;
  const local=ranger&&uniforms[w];
  const robe=local?local[0]:ink?jade:bloom?'#6d8b41':ranger?'#4a863c':frost?'#3a8fb4':'#74355d';
  const hair=local?local[1]:ink?'#242033':bloom?'#aa4428':ranger?'#7f421c':'#b9f1ff';
  const accent=st>=2?gold:ivory;
  for(const a of sides){
    const arm=a<0?hand:off,leg=a<0?left:right;
    leg.oval(a*.139,.169,0,.103,.141,.103,'#4a2a2b',1);
    leg.oval(a*.139,.082,.063,.118,.089,.168,'#703d2a',1,.656);
    leg.oval(a*.139,.187,.019,.109,.033,.12,gold,3);
    arm.oval(a*.31,.525,.034,.119,.169,.127,robe,2,.801,14,a*.44);
    arm.oval(a*.381,.467,.086,.133,.097,.131,ivory,2,.74);
    arm.oval(a*.401,.415,.108,.131,.035,.131,gold,3);
    bead(arm,a*.417,.352,.128,.094,'#613527',1);
  }
  body.oval(0,.527,0,.239,.249,.205,robe,2);
  for(let i=0;i<6;i++)body.oval(0,.234+i*.037,0,.319-i*.02,.068,.242-i*.008,i===0?accent:robe,2,.854,18);
  body.pad(0,.311,.221,.227,.309,.037,ivory,2);
  body.oval(0,.449,0,.282,.041,.244,'#763e26',1,.614);
  body.pad(0,.451,.243,.105,.095,.05,gold,3);
  hat.oval(0,.964,-.025,.341,.33,.309,hair,2,1,24);
  hat.oval(0,.943,.066,.309,.264,.264,'#fac598',0,1,22);
  for(const a of sides){
    hat.oval(a*.125,.962,.306,.043,.062,.028,dark,3,1,12);
    bead(hat,a*.124-.009,.987,.331,.014,ivory,4);
    hat.oval(a*.202,.892,.254,.049,.022,.016,'#fd967b');
    hat.oval(a*.166,1.144,.216,.169,.092,.101,hair,2,.712,14,a*-.41);
    hat.oval(a*.307,.968,.07,.078,.207,.135,hair,2,.879,14,-a*.19);
    leaf(body,a*.121,.611,.201,.174,accent,a*-.85);
  }
  cable(hat,[[-.054,.857,.311],[0,.839,.318],[.054,.857,.311]],'#993e36',.009,0);
  if(ink){
    cape(p,jade,bronze);
    hat.oval(0,.816,.114,.316,.117,.242,jade,2,.695);
    hat.oval(0,1.277,-.04,.139,.069,.163,gold,3);
    cable(hat,[[0,1.296,-.055,.124],[-.091,1.462,-.129,.126],[-.295,1.505,-.225,.113],[-.437,1.376,-.332,.086],[-.607,1.407,-.372,.013]],hair,.08,2);
    for(const a of sides){
      body.oval(a*.261,.709,0,.171,.069,.21,gold,3,.631);
      body.oval(a*.247,.743,0,.154,.036,.171,jade,2,.642);
      cable(body,[[a*.043,.678,.253],[a*.089,.457,.283],[a*.18,.219,.251]],gold,.017);
    }
    body.ring(0,.309,.249,.07,.018,ink?'#25222d':gold,1,true);
    cable(hand,[[-.41,.068,.129],[-.421,1.142,.129]],dark,.045,1);
    for(let j=0;j<3;j++)hand.oval(-.421,1.028+j*.062,.129,.101,.047,.101,gold,3);
    cable(hand,[[-.421,1.139,.129,.081],[-.426,1.246,.124,.125],[-.449,1.346,.117,.119],[-.462,1.41,.106,.084]],ivory,.08,2);
    cable(hand,[[-.462,1.401,.106,.084],[-.469,1.502,.117,.048],[-.417,1.599,.113,.004]],dark,.063,1);
    off.ring(.431,.456,.279,.115,.016,gold,3,true);
    off.pad(.436,.303,.284,.162,.232,.151,'#ffc956',4);
    for(const y of [.177,.421])off.pad(.436,y,.284,.219,.055,.213,bronze,3);
    for(let j=0;j<st+1;j++){
      const x=(j-st/2)*.308;
      p.wing2.pad(x,1.27+.12*Math.sin(j*3),-.332,.191,.334,.021,ivory,2);
      p.wing2.ring(x,1.274+.12*Math.sin(j*3),-.305,.041,.013,dark,0,true);
    }
  }else if(bloom){
    for(const a of sides){
      for(let j=0;j<4;j++)bead(hat,a*.274,.93-j*.078,-.102,.094,hair,2);
      hat.ring(a*.132,1.212,.241,.134,.028,gold,3,true);
      disc(hat,a*.132,1.215,.22,.11,'#77442c');
      hat.oval(a*.132-.025,1.25,.251,.038,.016,.011,ivory,3,1,8,.39);
      for(let j=0;j<3;j++)leaf(body,a*(.133+j*.068),.694,.179,.124,j%2?'#f36673':'#ec8991',-a*(.357+j*.436));
      body.oval(a*.217,.593,-.261,.128,.289,.133,a<0?'#ef6297':'#a3d059',3,.52);
      for(const y of [.362,.823])body.oval(a*.217,y,-.261,.139,.049,.142,bronze,3,.43);
    }
    bead(hat,.113,1.289,-.147,.174,hair,2);blossom(hat,.319,1.175,.217,.131);
    blossom(body,0,.31,.253,.079);
    hand.oval(-.423,.544,.219,.098,.266,.102,gold,3,.51);
    hand.oval(-.42,.574,.232,.074,.235,.1,'#f36183',3,.55);
    for(const a of sides)cable(hand,[[-.42,.647,.241],[-.42+a*.18,.83,.254],[-.42+a*.142,.932,.267]],bronze,.039);
    blossom(hand,-.42,.714,.346,.105);
    bead(p.wing,.57,1.092,.015,.118,gold);
    disc(p.wing,.57,1.092,.127,.084,dark);
    for(const a of sides){
      bead(p.wing,.57+a*.033,1.093,.146,.018,'#ecff78',4);
      leaf(p.wing,.57+a*.104,1.218,.019,.124,ivory,a*-.856);
    }
    blossom(p.wing,.57,1.21,.095,.055);
  }else if(local){
    costume(p,w,robe,hair);
  }else{
    hat.oval(0,1.211,0,.382,.154,.342,robe,2);
    hat.oval(0,1.163,.023,.421,.041,.384,accent,3);
    if(ranger){
      leaf(hat,.214,1.342,-.038,.219,'#cbe461',-.571);
      cable(hand,[[-.434,.139,.214],[-.598,.397,.223],[-.58,.678,.227],[-.459,.95,.243]],gold,.038);
      cable(hand,[[-.434,.139,.214],[-.366,.482,.177],[-.459,.95,.243]],ivory,.009);
    }else{
      cable(hand,[[-.433,.107,.127],[-.433,1.046,.146]],gold,.034);
      leaf(hand,-.433,1.164,.146,.207,frost?'#81efff':'#ff824c',0,4);
      for(const a of sides)leaf(hat,a*.166,1.355,0,.213,frost?'#94e4ff':'#ff9d5b',-a*.45,3);
    }
  }
  if(st>1)for(const a of sides)leaf(hat,a*.336,1.18,-.065,.191,gold,-a*.7,3);
  if(st===3)hat.ring(0,1.566,-.009,.338,.023,'#ffda6a',4);
  return p;
}
function machine(kind,st){
  const p=kit(),{hat,body,hand}=p;
  const chain=kind==='chain',c=chain?'#7442b1':'#435569';
  for(const a of sides){
    const g=a<0?p.left:p.right;
    disc(g,a*.279,.227,.161,.192,'#422d2a');
    g.ring(a*.279,.227,.193,.157,.026,gold,3,true);
    studRing(g,a*.279,.227,.222,.108,8,ivory);
    bead(g,a*.279,.227,.214,.058,bronze);
  }
  body.pad(0,.263,0,.667,.28,.481,bronze,1);
  hat.oval(0,.607,0,.368,.351,.326,c,3,.771,20);
  hat.ring(0,.594,0,.346,.042,gold,3);
  if(chain){
    for(let i=0;i<3;i++)hat.ring(0,.948+i*.121,0,.219-i*.039,.046,gold,3);
    bead(hand,0,1.354,0,.188,'#be9fff',4);
  }else{
    cable(hand,[[0,.662,.119,.209],[0,.751,.571,.221]],c,.19);
    for(const z of [.279,.563])hand.ring(0,.638+z*.21,z,.208,.041,gold,3,true);
    disc(hand,0,.758,.561,.192,dark);
    disc(hand,0,.758,.599,.102,'#fe8132',4);
  }
  if(st>=2)for(const a of sides)leaf(hat,a*.284,.841,-.134,.179,gold,-a*.621,3);
  if(st===3)hat.ring(0,1.054,0,.422,.031,'#fff15b',4);
  return p;
}
export {artisan,machine};
