'use strict';
// Backdrops stay behind the board. Only the play surface rotates with the camera.
const Realms=(()=>{
  const {sin,cos,PI}=Math, tau=PI*2, sides=[-1,1];
  const gold='#e5ab53',cream='#ffe9b7',iron='#343243',azure='#56e6fa';
  // Foundation, ground, route, road inset, accent, distant haze
  const colors={
    1:['#785363','#9eb360','#debcaa','#fee3d3','#ef7191','#ffd2dc'],
    4:['#1e193a','#292842','#475b87','#7d98bc','#27eaff','#232364'],
    6:['#412b2c','#735043','#d49a55','#f9d690','#ffaf4a','#bc7680'],
    7:['#183c61','#217687','#89c7bd','#befce6','#62ffee','#094475'],
    8:['#426699','#9ebaea','#dfedff','#9cdbff','#79efff','#a5c4ee'],
    9:['#2b214c','#47416b','#887bb5','#e1cdff','#fdc55a','#231e53']
  };
  const haze=w=>colors[w]?.[5]||'#d4e3ff';
  const jewel=(g,x,y,z,r,c,m=3)=>g.oval(x,y,z,r,r,r,c,m,1,10);
  function column(g,x,y,z,h,r,c,trim=gold){
    g.tube([[x,y,z,r],[x,y+h,z,r*.78]],r,c,0,12);
    for(const j of [0,.1,.93,1])g.oval(x,y+j*h,z,r*1.36,r*.33,r*1.36,j===0||j===1?c:trim,3,.38);
  }
  function crystal(g,x,y,z,h,c){
    for(const j of [-1,0,1]){
      const a=j*h,u=x+a*.134,b=y+(j===0?1:j<0?.63:.48)*h;
      g.tube([[u,y,z,h*.137],[u+a*.089,b-h*.18,z+.029,h*.125],[u+a*.13,b,z,.002]],.1,
        j===0?c:j===1?'#648bec':'#47b4ec',3,6);
      g.tube([[u,y,z+h*.136],[u+a*.089,b-h*.18,z+.029+h*.125]],h*.009,cream,4,4);
    }
  }
  function shrine(g){
    // Continuous riverbank under the perimeter trees, stone lanterns and school.
    g.pad(mid,-1.775,-3.61,36,3.49,6.31,'#736272',0,24);
    g.pad(mid,-.092,-3.68,36,.168,6.36,'#8ca34e',2,24);
    for(let j=0;j<34;j++){
      const x=j*1.045-9.46;
      g.oval(x,-1.364,-.581,.77,1.32,.681,j%2?'#977977':'#a98e87',0,.541,10);
      g.oval(x,-.086,-.604,.776,.127,.68,'#95ac58',2,.572,10);
    }
    for(const a of sides)for(let i=0;i<10;i++){
      const x=mid+a*11.73,z=i*2.38;
      g.oval(x,-2.14,z,2.434,1.536,1.993,'#786474',0,.59,12);
      g.oval(x,-.769,z,2.082,.425,1.673,'#769449',2,.671,12);
    }
    for(let i=-4;i<=4;i++){
      const x=mid+i*1.43;
      g.pad(x,1.181,-3,1.49,3.57,2.2,'#ba6856',1);
      for(const a of sides)for(let j=0;j<2;j++){
        g.pad(x+a*.28,.654+j*1.284,-1.86,.45,.947,.093,'#ffbf71',4,8);
        g.pad(x+a*.28,.69+j*1.284,-1.78,.038,1,.055,'#873837',1,8);
      }
      g.pad(x,1.39,-1.77,1.45,.109,.162,'#633146',1,8);
      g.pad(x+.68,1.35,-1.74,.141,3.16,.23,'#862c36',1,8);
    }
    for(let j=0;j<3;j++)g.pad(mid,2.897+j*.179,-3,13.7-j*.42,.245,3.39-j*.69,'#42416a',3);
    g.pad(mid,1.867,-1.728,2.44,4.31,1.31,'#953742',1);
    g.pad(mid,.751,-1.039,1.383,1.611,.181,'#492934',1);
    for(const a of sides)g.pad(mid+a*.53,.754,-.931,.106,1.586,.181,gold,3,8);
    roof(g,mid,3.631,-1.777,1.67,1.01,true);
    g.oval(mid,2.679,-.951,.784,.784,.096,cream,4,1,24);
    g.ring(mid,2.679,-.809,.764,.074,gold,3,true,32);
    for(let j=0;j<12;j++){
      const a=tau*j/12;
      jewel(g,mid+.603*cos(a),2.679+.603*sin(a),-.799,.049,'#6f352a',0);
    }
    g.tube([[mid-.284,2.926,-.72],[mid,2.679,-.72],[mid+.096,3.178,-.72]],.039,'#582030');
    for(const a of sides){
      for(let i=0;i<7;i++){
        const x=mid+a*(3.784+i*1.946),z=-1.64-i%2;
        gardenTree(g,x,-.53,z,2.803+rng(i+45)*2,false,true);
        stoneLamp(g,x,z+.872,1.195);
      }
      for(let i=0;i<9;i++)gardenTree(g,mid+a*(10.91+rng(i)*1.265),-1.65,i*2.38,3.1+rng(i)*2,false,true);
      for(let i=0;i<8;i++){
        const x=mid+a*(1.292+i*.548);
        g.oval(x,1.469+.04*(i-4)**2,-.866,.152,.214,.152,i%2?'#fe7250':'#ffcc83',4);
        g.oval(x,1.681+.04*(i-4)**2,-.866,.097,.035,.097,iron);
      }
    }
  }
  function city(g){
    const neon=['#ff45cc','#55dbff','#6655ff','#ff996c'];
    for(let i=0;i<51;i++){
      const x=-22+i%17*3.45,z=-12+Math.floor(i/17)*3.638,h=2.6+rng(81+i)*7.836;
      const c=neon[i%4];
      g.pad(x,h/2-2.4,z,2.83,h,2.49,i%2?'#212241':'#363264',0,8);
      for(let k=0;k<6;k++)g.pad(x,h-2.73-k*.41,z+1.226,2.151,.118,.112,k%3===0?c:'#4c60ad',4,8);
      g.pad(x,h/2-2.732,z+1.185,.077,h-.12,.149,c,4,8);
    }
    for(const a of sides){
      for(let j=0;j<9;j++){
        const x=mid+a*(11.46+rng(j)*2.11),z=j*2.6-1,h=1.538+rng(j+2)*4.024;
        g.pad(x,-2+h/2,z,2.43,h,2.534,'#1e2146',0,8);
        g.pad(x,h-2.47,z,2.523,.067,2.624,neon[j%4],4,8);
        g.ring(x,h-1.918,z,.68,.122,'#3f4984',3);
      }
      const x=mid+a*7.851;
      g.pad(x,1,-1.5,3.151,5.61,2.82,'#392449',3);
      g.pad(x,1.817,-.029,2.816,2.11,.216,neon[a+1],4);
      g.pad(x,1.817,.079,2.624,1.906,.144,'#361552',0);
      for(let i=0;i<3;i++){
        const u=x+(i-1)*.624;
        g.tube([[u-.27,1.19,.22],[u+.22,1.81,.22],[u-.27,2.42,.22]],.074,neon[a+1],4);
      }
    }
    g.pad(mid,1.472,-2.079,37,.294,.916,iron,3);
    g.pad(mid,1.455,-1.565,37,.064,.077,'#fa38ba',4);
    for(let i=-3;i<=3;i++)column(g,mid+i*4.11,-2,-2.1,3.4,.325,'#454771',azure);
  }
  function rail(g){
    for(let j=-1;j<=1;j++){
      const x=j*2.49;
      g.oval(x,.01,0,1.223,.507,.481,'#8a95cb',3,.45,16);
      g.pad(x,0,.437,2.24,.449,.152,'#251d53',3,8);
      for(let i=-2;i<=2;i++)g.pad(x+i*.392,.032,.521,.325,.26,.071,azure,4,8);
      g.pad(x,-.231,.469,2.18,.037,.081,'#ff1c92',4,8);
    }
    jewel(g,3.66,0,.12,.105,cream,4);
  }
  function cog(g){
    g.ring(0,0,0,.827,.149,'#b76925',3,true,32);
    g.ring(0,0,.127,.812,.04,gold,3,true,32);
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      g.oval(.993*cos(a),.993*sin(a),0,.152,.089,.142,gold,3,.37,8,a);
      if(i%2===0)g.tube([[0,0,0],[.785*cos(a),.785*sin(a),0]],.069,'#aa571c',3);
    }
    jewel(g,0,0,0,.29,gold);
    jewel(g,0,0,.222,.168,azure,4);
  }
  function workshop(g){
    for(let j=-9;j<=9;j++){
      const x=mid+j*1.655,z=-4.36+rng(j)*1.39,h=1.926+3.291*rng(j+4);
      column(g,x,-2,z,h+2,.671,'#7e4033');
      g.oval(x,h,z,.803,.377,.803,'#ac5d28',3);
      for(let i=0;i<5;i++)g.pad(x,h-.494-i*.467,z+.555,.806,.126,.124,'#ff9737',4,8);
      column(g,x,h+.241,z,1.192,.249,iron);
    }
    for(const a of sides)for(let j=0;j<9;j++){
      const z=2.5*j-2,x=mid+a*(11+rng(j)*1.76);
      column(g,x,-2.49,z,3.831,.77,'#633335');
      g.oval(x,1.39,z,.931,.736,.931,'#b86734',3);
      g.tube([[x,1.7,z],[x,2.71,z],[x,2.95,z+.299],[x,2.95,z+1.479],[x,2.373,z+1.932],[x,-1.83,z+1.932]],.191,gold,3);
    }
    for(let j=0;j<3;j++){
      const y=.521-j*.433;
      g.tube([[-10,y,-1.969],[3.4,y,-1.969],[4.126,y+.623,-1.969],[4.436,y+2.439,-1.969],
        [5.081,y+3.014,-1.969],[20,y+3.014,-1.969]],.192,j%2?'#703b25':gold,3);
    }
  }
  function airship(g){
    g.oval(0,0,0,1.723,.747,.747,'#f5ad5c',2,1,24);
    for(const x of [-1,-.51,0,.51,1]){
      const r=.76*Math.sqrt(1-(x/1.73)**2);
      g.tube(Array.from({length:25},(_,i)=>[x,r*cos(i*tau/24),r*sin(i*tau/24)]),.041,'#aa5033',1,6);
    }
    g.pad(0,-1.053,0,1.263,.351,.652,'#672d26',1);
    for(const a of sides)g.tube([[a*.549,-.46,.389],[a*.41,-1.072,.218]],.033,gold,3);
    for(let j=-1;j<=1;j++)jewel(g,j*.292,-1.024,.321,.092,cream,4);
    g.oval(-1.522,.198,0,.19,.791,.112,'#a6402d',2,.68,10,.55);
  }
  function coral(g,x,y,z,h,c){
    for(let i=-2;i<=2;i++){
      const a=i*h*.21,b=y+h*(.68+.32*cos(i*1.681));
      const end=x+a+.058*h*sin(i+2);
      g.tube([[x,y,z,.081*h],[x+a*.27,y+h*.28,z,.073*h],[x+a,y+h*.475,z,.058*h],[end,b,z,.035*h]],.04,c,2,6);
      jewel(g,end,b,z,.053*h,i%2?'#ffa783':'#ff90be',4);
    }
  }
  function observatory(g,sea){
    const c=sea?'#8dc2dc':'#ddd5d7',cap=sea?'#34b2cf':'#454faa';
    for(let j=0;j<3;j++)g.pad(mid,-.389+j*.214,-2.871,7.2-j*.685,.285,3.89-j*.528,c,0);
    for(let i=-2;i<=2;i++)column(g,mid+i*1.299,0,-1.72,2.186,.213,c);
    g.pad(mid,1.08,-3.69,5.56,2.246,1.217,sea?'#375a99':'#453169',0);
    for(let i=-2;i<2;i++){
      const x=mid+(i+.5)*1.299;
      g.oval(x,.723,-3,.441,1.04,.136,sea?'#ffb166':'#ffd671',4,.646,16);
      g.tube(Array.from({length:15},(_,i)=>[x+.652*cos(PI*i/14),1.424+.649*sin(PI*i/14),-1.728]),.083,gold,3);
    }
    g.oval(mid,2.11,-2.631,2.957,.194,1.588,c,0,.59,24);
    g.oval(mid,2.174,-2.677,2.561,1.576,1.464,cap,3,1,28);
    for(let j=-3;j<=3;j++){
      const ang=j*.411;
      const arc=Array.from({length:13},(_,i)=>{
        const a=PI*i/24;
        return [mid+2.57*sin(ang)*cos(a),2.181+1.579*sin(a),-2.677+1.48*cos(ang)*cos(a)];
      });
      g.tube(arc,.041,gold,3);
    }
    jewel(g,mid,3.788,-2.677,.232,gold);
    g.tube([[mid,3.814,-2.677,.16],[mid,4.603,-2.677,.006]],.18,gold,3);
    for(const a of sides)for(let j=0;j<14;j++){
      const x=mid+a*(3.5+Math.min(j*1.39,7.841)+rng(j)),z=j<5?-2-rng(j)*1.5:(j-5)*2.34-1;
      if(sea){
        g.oval(x,-1.819,z,1.562,1.981,1.813,j%2?'#23427a':'#176476',0,.68);
        coral(g,x,-.095,z,1.088+rng(j)*1.585,j%2?'#c0358b':'#fa825b');
      }else{
        column(g,x,-2.4,z,2.876+rng(j)*1.724,.418,c);
        jewel(g,x,.881+rng(j)*1.724,z,.34,gold);
      }
    }
    if(!sea){
      for(const a of sides){
        const x=mid+a*5.408;
        for(let i=0;i<3;i++)g.ring(x,1.619,-2.29,1.225+i*.346,.051+i*.012,gold,3,true,40);
        g.oval(x,1.619,-2.29,.982,.982,.982,a<0?'#8253b5':'#4591c4',3,1,24);
        g.ring(x,1.619,-2.29,1.684,.083,cream,4);
      }
    }
  }
  function jelly(g){
    g.oval(0,.08,0,.639,.436,.639,'#7083ef',3,1,20);
    g.ring(0,0,0,.626,.041,'#ff85ff',4);
    for(let j=0;j<10;j++){
      const t=tau*j/10,u=.528*cos(t),v=.528*sin(t);
      jewel(g,u,-.041,v,.106,j%2?azure:'#ff83ff',4);
      const line=Array.from({length:10},(_,i)=>[u+.084*sin(i+j),-.116*i*(j%2?.857:1.325),v,.039-.0026*i]);
      g.tube(line,.028,j%2?'#62a8ff':'#ee9dff',4,6);
    }
  }
  function cedar(g,x,y,z,h){
    g.tube([[x,y,z],[x,y+.504*h,z]],.075*h,'#68506c',1);
    for(let j=0;j<3;j++){
      const a=y+(.196+j*.236)*h,r=h*(.32-.058*j);
      for(let k=0;k<2;k++){
        const base=a+k*h*.084;
        g.tube([[x,base-.028*h,z,.005],[x,base,z,r*(1-k*.066)],[x,base+.35*h,z,.003]],r,k?'#d4f3ff':'#275c82',0,10);
      }
    }
  }
  function glacier(g){
    for(let i=0;i<25;i++){
      const x=-32+i*3.39,h=6.31+rng(i)*6;
      g.tube([[x,-4,-8,5],[x+.63,h-6,-8,2.77],[x+1,h-2,-8,.01]],4,'#5979b0',0,8);
      g.tube([[x+.308,h-6,-8,3.1],[x+1,h-1.8,-8,.005]],3,'#dfecff',0,8);
    }
    for(const a of sides){
      for(let i=0;i<14;i++){
        const x=mid+a*(3.356+Math.min(7.9,i*2.36)+rng(i)*1.34),z=i<4?-2.36:i*2.374-11;
        g.oval(x,-1.466,z,2.008,1.486,2.217,'#c1e6ff',0,.574);
        cedar(g,x,-.33,z,2.571+rng(51+i)*2.647);
        crystal(g,x-a*.789,-.362,z+.637,1.39+rng(i)*.8,azure);
      }
    }
    g.pad(mid,1.097,-3.131,6.608,2.685,2.298,'#9bbde7',0);
    for(let j=-3;j<=3;j++){
      const x=mid+j*1.131,h=3.672-Math.abs(j)*.442,z=-2.538-.528*(j%2);
      column(g,x,-.64,z,h+.676,.568,'#d5efff','#9ec0ff');
      g.tube([[x,h,z,.798],[x,h+1.817,z,.006]],.57,'#478bda',3,12);
      jewel(g,x,h+1.773,z,.139,cream,4);
      g.oval(x,h-.784,z+.473,.112,.324,.091,'#fff2b5',4,.624);
    }
    g.oval(mid,.634,-1.912,.549,.945,.311,'#2b3965',0,.574);
  }

  function vista(w){
    const g=new Geometry(),h=haze(w);
    const base={1:'#559bab',4:'#141336',6:'#643844',7:'#093d71',8:'#477fc0',9:'#1c1742'}[w];
    g.pad(mid,-3.48,mid,152,1.24,145,base,0,16);
    g.pad(mid,9,-28,149,52,1,h,0,8);
    if(w===1||w===7||w===8){
      for(let i=0;i<128;i++){
        const x=rng(i+67)*34-10,z=rng(i+1)*31-8;
        g.oval(x,-2.81,z,.162+rng(i)*.432,.009,.04,w===7?'#246c97':'#96d9ed',3,.678,8);
      }
    }
    if(w===9||w===7){
      for(let i=0;i<229;i++){
        const x=rng(i+3)*45-15,z=rng(i+777)*32-10;
        jewel(g,x,-2.74+rng(i+55)*2.541,z,.029+rng(i+78)*.057,i%2?azure:cream,4);
        if(w===9&&i%6===0)g.oval(x,-2.47,z,.526,.618,.644,i%4?'#474170':'#564979',0,.79,8);
      }
    }
    switch(w){
      case 1: shrine(g);break;
      case 4: city(g);break;
      case 6: workshop(g);break;
      case 7: observatory(g,true);break;
      case 8: glacier(g);break;
      case 9: observatory(g,false);break;
    }
    return g.data();
  }
  function moving(w){
    const props=[];
    const add=(build,place)=>{
      const g=new Geometry();build(g);props.push({data:g.data(),place});
    };
    if(w===4)add(rail,t=>[[((t*2.64+8)%38)-11,2.16,-2.09,1]]);
    if(w===6){
      add(cog,t=>[[7.667,1.713,-.81,1.81,t*.273],[10.72,1.288,-.81,1.083,-t*.455],[13.069,1.552,-.81,1.15,t*.429]]);
      add(airship,t=>[[1.73+2.08*sin(t*.223),2.844+.231*cos(t*.58),-1,1.166]]);
    }
    if(w===7)add(jelly,t=>Array.from({length:6},(_,j)=>[
      [1.22,13.265,3.491,16.422,-2.126,18.129][j]+.344*cos(j+t*.54),2.42+.436*sin(t*.943+j),j<4?-1:6.121,.764+.267*(j%2),.126*cos(j+t*.647)
    ]));
    if(w===9)add(g=>jewel(g,0,0,0,.207,cream,4),t=>sides.map(a=>[
      mid+a*(5.408+1.57*cos(t*.571)),1.619+1.57*sin(t*.571),-2.03,1
    ]));
    return props;
  }
  function plant(g,x,z,r){
    for(let j=-1;j<=1;j++)g.oval(x+.137*j,.117,z,.114,.175+.124*r,.132,j%2?'#62803c':'#80a649',2,.849,8,j*.63);
    for(let j=0;j<5;j++)g.oval(x+.104*cos(j*tau/5),.24,z+.104*sin(j*tau/5),.081,.061,.078,j%2?'#ff94aa':'#ffe2ee',2,1,8);
    jewel(g,x,.326,z,.049,gold);
  }
  function ornament(g,w,x,z,r,id){
    if(w===1){
      if(r>.946)gardenTree(g,x,0,z,.868,true,true);
      else if(r>.871)stoneLamp(g,x,z,.797);
      else if(r>.264)plant(g,x,z,r);
      else for(let j=0;j<3;j++)g.oval(x+.189*j-.2,.011,z+sin(id+j)*.23,.081,.016,.117,'#ffcee3',2,1,8);
    }else if(w===4||w===6){
      const machine=w===6,trim='#606899',lamp=id%2?'#fa54df':azure;
      if(machine){
        if(r>.75){
          const h=.321+rng(id+23)*.317;
          column(g,x,0,z,h,.241,'#843924');
          g.oval(x,h,z,.309,.151,.309,'#ba652a',3);
          g.ring(x,h+.032,z,.292,.024,cream,4,false,12);
          for(const a of sides)g.tube([[x+a*.215,h*.758,z],[x+a*.365,h*.736,z],[x+a*.393,h*.531,z],[x+a*.393,0,z]],.049,gold,3,6);
        }else if(r>.424){
          g.ring(x,.076,z,.259,.062,gold,3,false,16);
          for(let j=0;j<8;j++){
            const a=j*PI/4;
            g.oval(x+.316*cos(a),.078,z+.316*sin(a),.056,.047,.057,gold,3,.4,8);
            if(j%2===0)g.tube([[x,.066,z],[x+.235*cos(a),.066,z+.235*sin(a)]],.041,gold,3,6);
          }
          jewel(g,x,.065,z,.089,iron);
        }else if(r>.151)for(let j=-1;j<=1;j++){
          const u=x+j*.186;
          g.tube([[u,-.171,z-.351],[u,.089,z-.244],[u,.105,z+.221],[u,-.167,z+.346]],.068,j?gold:'#b35828',3,8);
        }
        return;
      }
      if(r>.771){
        const h=.35+r*.084;
        g.pad(x,h/2,z,.651,h,.561,'#34365c',3,8);
        for(const a of sides)g.pad(x+a*.216,h*.507,z,.071,h+.044,.606,trim,3,8);
        g.pad(x,h*.644,z+.29,.273,.049,.025,lamp,4,8);
        if(r>.938){
          g.tube([[x,h,z],[x,h+.427,z]],.042,trim,3);
          jewel(g,x,h+.427,z,.086,lamp,4);
        }
      }else if(r>.527){
        g.oval(x,.013,z,.313,.068,.313,iron,3,.4,12);
        g.ring(x,.082,z,.262,.034,trim,3,false,12);
        for(let i=-1;i<=1;i++)g.pad(x+i*.103,.075,z,.045,.032,.392,trim,3,8);
      }else if(r>.3){
        for(const a of sides)g.tube([[x-.351,.019,z+a*.1],[x+.036,.019,z+a*.1],[x+.23,.019,z+.267+a*.1]],.018,lamp,4);
      }
    }else if(w===7){
      if(r>.69)coral(g,x,0,z,.406+rng(id+128)*.424,id%2?'#dd546c':'#a964d3');
      else{
        for(let j=-1;j<=1;j++)g.oval(x+.149*j,.048,z+sin(id+j)*.089,.178,.101+r*.259,.154,j===0?'#307282':'#45969c',0,.748,8,j*.264);
        if(r>.46)jewel(g,x,.276,z,.123,'#fff6d8');
        else if(r>.293)for(const a of sides)g.oval(x+a*.179,.219,z,.062,.315,.091,'#4ec9a2',3,1,8,-a*.517);
      }
    }else if(w===8){
      if(r>.889)cedar(g,x,0,z,1.018);
      else if(r>.715)crystal(g,x,0,z,r,'#8ceaff');
      else if(r>.234){
        g.oval(x,.031,z,.384,.123+r*.16,.323,'#577caa',0,.707,8);
        g.oval(x,.157+r*.12,z,.36,.092,.291,'#eafaff',0,.761,8);
      }
    }else if(w===9){
      if(r>.846){
        column(g,x,-.06,z,.42,.185,'#bbb3e9');
        g.oval(x,.616,z,.156,.26,.156,id%2?'#fb9eff':azure,4,1,8);
        g.ring(x,.619,z,.304,.019,gold,3,true,12);
      }else if(r>.585){
        g.oval(x,.039,z,.351,.207,.295,'#6f6499',3,.644,8,r-.5);
        g.ring(x,.176,z,.361,.019,gold,3,false,12);
      }else if(r>.263){
        for(let i=0;i<4;i++)jewel(g,x+.31*sin(i+id),.041,z+.342*cos(3*i+id),.036,i%2?cream:'#9178e8',4);
      }
    }
  }
  function board(w){
    const g=new Geometry(),[base,ground,road,edge,accent]=colors[w],industrial=w===4||w===6;
    g.pad(mid,-.935,mid,16.57,1.761,16.57,base,0,24);
    g.pad(mid,-.213,mid,16.481,.399,16.481,ground,0,24);
    const sockets=new Set(slots.map(p=>key(p.x,p.z)));
    for(let x=0;x<N;x++)for(let z=0;z<N;z++){
      const id=x+z*N,k=key(x,z),r=rng(id+w*171);
      if(pathset.has(k)){
        g.pad(x,.013,z,.996,.123,.996,road,w===8?3:0,8);
        for(const a of sides){
          const c=w===4?(a<0?'#fd53c8':accent):edge,m=w===4?4:0;
          if(!pathset.has(key(x+a,z)))g.pad(x+a*.441,.078,z,.049,.016,.957,c,m,8);
          if(!pathset.has(key(x,z+a)))g.pad(x,.078,z+a*.441,.957,.016,.049,c,m,8);
        }
        if(industrial){
          for(const a of sides)g.pad(x+.314*a,.08,z+.328,.056,.029,.056,edge,3,8);
        }else if(w===9){
          jewel(g,x,.077,z,.062,gold,3);
        }else for(let j=-1;j<=1;j++)g.oval(x+j*.239,.079,z+sin(id+j)*.284,.096,.009,.056,edge,0,.708,8);
        continue;
      }
      if(sockets.has(k)){
        g.oval(x,.016,z,.455,.087,.455,base,0,.339,12);
        g.oval(x,.094,z,.414,.053,.414,w===4?'#455997':'#886567',0,.371,12);
        g.ring(x,.132,z,.364,.021,w===1?cream:accent,4,false,16);
        for(const a of [0,1])g.pad(x,.153,z,a?.078:.315,.023,a?.315:.078,cream,4,8);
        continue;
      }
      if(industrial||w===9)g.pad(x,-.053,z,.977,.123,.977,(x+z)%2?ground:base,w===6?1:0,8);
      if(mode==='td')ornament(g,w,x,z,r,id);
    }
    for(let j=0;j<20;j++)for(const a of sides){
      const u=mid+a*8.239,v=mid+(j-9.5)*.853;
      for(const [x,z] of [[u,v],[v,u]]){
        if(w===1||w===7||w===8){
          g.oval(x,-.744,z,.579,.772,.591,base,0,.567,8);
          g.oval(x,-.124,z,.527,.148,.515,w===8?road:ground,0,.663,8);
          if(j%3===0&&w===7)coral(g,x,-.142,z,.614,'#c35ace');
        }else{
          g.pad(x,-.766,z,.827,1.537,.827,base,3,8);
          g.pad(x,-.382,z,.866,.091,.866,accent,4,8);
          if(j%2===0)g.pad(x,-.121,z,.702,.301,.702,w===6?gold:edge,3,8);
        }
      }
    }
    if(mode==='td'){
      for(const r of paths){
        const {x,z}=r[0];
        g.ring(x,.647,z,.554,.113,base,3,true);
        g.ring(x,.647,z,.453,.043,'#ff7758',4,true);
        for(const a of sides)jewel(g,x+a*.552,.647,z,.121,accent,3);
      }
      const {x,z}=path[path.length-1];
      g.oval(x,.165,z,.417,.121,.417,gold,3,.471,12);
      g.oval(x,.741,z,.318,.624,.318,azure,4,1,8);
      g.ring(x,.649,z,.393,.027,cream,3);
    }
    return g.data();
  }
  function particles(w,time){
    if(w!==1&&w!==7&&w!==8&&w!==9)return;
    ctx.save();
    const flower=w===1,sea=w===7;
    if(flower)ctx.globalCompositeOperation='source-over';
    for(let i=0;i<76;i++){
      const t=(rng(i+68)*6+time*(.46+rng(35+i)*.411))%6;
      const x=rng(36+i)*22-3+.423*sin(t+16*i),z=rng(i+279)*21-3;
      const [a,b]=proj(x,sea?t:6-t,z);
      const r=scale*(.011+.023*rng(i+21));
      ctx.globalAlpha=.68*sin(PI*t/6);
      if(flower){
        ctx.beginPath();ctx.ellipse(a,b,r*1.89,r,t*2.1,0,tau);ctx.fillStyle='#ffbade';ctx.fill();
      }else if(sea){
        ctx.beginPath();ctx.arc(a,b,r*2,0,tau);ctx.lineWidth=Math.max(.7,r*.26);
        ctx.strokeStyle='#9efeff';ctx.stroke();
      }else circle(a,b,r,w===8?'#eafaff':'#ffdf82');
    }
    ctx.restore();
  }
  return {board,vista,moving,haze,particles};
})();
