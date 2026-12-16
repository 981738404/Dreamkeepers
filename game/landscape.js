'use strict';
const brass='#e6a337',stone='#978c81',linen='#ffe6ab',rock='#655b62',bark='#60392a',slate='#274775';
function roof(g,x,y,z,r,h,ink){
  const color=ink?'#234057':slate;
  for(let i=0;i<4;i++){
    const t=i/4;
    if(ink){
      const d=r*(1-t*.8);
      g.pad(x,y+h*t,z,d*2,.277,d*1.71,color,3);
      for(const a of [-1,1])for(const b of [-1,1])
        g.tube([[x+a*d*.55,y+h*t,z+b*d*.74,.111],[x+a*d*.89,y+h*t+.045,z+b*d*.796,.079],
          [x+a*d*1.094,y+h*t+.261,z+b*d*.905,.012]],.08,brass,3);
    }else{
      g.tube([[x,y+t*h-.073,z,r*(1-.89*t)],[x,y+(t+.25)*h+.012,z,r*(.732-.883*t)]],.08,i%2?slate:'#385590',0,16);
      g.ring(x,y+t*h-.064,z,r*(1-.89*t),.038,slate,0,false,16);
    }
  }
  g.oval(x,y+h,z,.09,.234,.09,brass,3);
}
function tower(g,x,y,z,r){
  g.oval(x,y+1.2*r,z,r,1.31*r,r,'#b9a994',0,.387,20);
  for(let j=0;j<4;j++){
    for(let i=0;i<12;i++){
      const a=(i+j%2*.5)*Math.PI/6;
      g.oval(x+Math.cos(a)*r*.889,y+(.28+j*.56)*r,z+Math.sin(a)*r*.889,r*.294,r*.283,r*.294,
        ['#908786','#c5b496','#a49e95','#b5a59b'][(i+j)%4],0,.51,8);
    }
  }
  for(const h of [.12,2.08,2.31])g.oval(x,y+h*r,z,r*1.249,r*.171,r*1.249,h===2.31?brass:'#807777',0,.553,20);
  for(const a of [-1,0,1]){
    const t=a*.89,dx=Math.sin(t)*r,dz=Math.cos(t)*r;
    g.oval(x+dx*1.14,y+1.421*r,z+dz*1.14,.134*r,.3*r,.134*r,'#332b38',0,.523,8);
    g.oval(x+dx*1.19,y+1.381*r,z+dz*1.19,.097*r,.241*r,.097*r,'#ffc96c',4,.527,8);
  }
  roof(g,x,y+2.575*r,z,1.32*r,1.577*r,false);
  g.tube([[x,y+4.1*r,z],[x,y+5.13*r,z]],.032,brass,3);
  g.tube([[x,y+4.871*r,z,.182*r],[x+.437*r,y+4.788*r,z+.087,.175*r],[x+1.14*r,y+4.822*r,z,.012]],.07,'#285cc2',2);
}
function gardenTree(g,x,y,z,h,ink,flower=false){
  const pt=(a,b,c,r)=>[x+a*h,y+b*h,z+c*h,r*h];
  g.tube([pt(0,0,0,.16),pt(-.09,.33,0,.119),pt(.056,.54,0,.081),pt(-.1,.88,.014,.028)],.08,bark,1);
  const palette=flower?['#c7557a','#ed8ba1','#ffbcbc']:ink?['#25403a','#40664e','#5d8062']:['#354e24','#6a9135','#9fba46'];
  for(let j=0;j<5;j++){
    const a=2.4*j,s=j===4?0:.316;
    const [u,v,w]=pt(s*Math.sin(a),.59+j*.107,s*Math.cos(a),0);
    g.tube([pt(0,.34+j*.098,0,.069),[u,v,w,.021]],.058,bark,1);
    for(let i=0;i<3;i++){
      g.oval(u+i*.049*h,v+i*.073*h,w,h*(.328-.056*i),h*(ink?.107:.142),h*(.307-.04*i),palette[i],2,.875,10);
    }
  }
}
function stoneLamp(g,x,z,s){
  g.pad(x,.096*s,z,.47*s,.188*s,.47*s,rock,0,8);
  g.pad(x,.371*s,z,.21*s,.532*s,.21*s,stone,0,8);
  g.pad(x,.639*s,z,.469*s,.072*s,.469*s,rock,0,8);
  g.pad(x,.793*s,z,.291*s,.301*s,.291*s,'#ffdb7a',4,8);
  g.pad(x,.976*s,z,.516*s,.139*s,.516*s,slate,0,8);
  g.oval(x,1.082*s,z,.127*s,.131*s,.127*s,brass,3);
}
function skyline(ink){
  const g=new Geometry();
  g.pad(mid,-2.46,mid,90,.68,90,ink?'#377971':'#337692',3,12);
  // White ripples around the rock footings, with patches of lilies.
  for(let i=0;i<135;i++){
    const x=rng(11+i)*28-6,z=rng(98+i)*27-3;
    g.oval(x,-2.096,z,.164+rng(i)*.51,.021,.037,ink?'#87c5a9':'#92d3de',3,.65,8);
    if(i%8===0){
      g.oval(x,-2.054,z,.346,.029,.29,'#699444',2,1,10);
      for(let j=-1;j<=1;j++)g.oval(x+.058*j,-1.939,z,.061,.102,.08,'#ffaabd',2,1,8,-j*.53);
    }
  }
  for(let j=0;j<31;j++){
    const x=-39+j*3.1,z=-16+rng(j+3)*7;
    const h=rng(27+j)*14+5;
    g.oval(x,h*.35-4,z,4.3,h*.671,3.51,ink?'#8ba3a4':'#95adc4',0,.851,12);
  }
  for(let j=0;j<50;j++){
    const x=-20+rng(j+1)*53,z=-10+rng(j+6)*6;
    g.oval(x,-1.44,z,2.36,1.68+2*rng(j+33),2.3,ink?'#405b5b':'#54753b',2,.793,10);
  }
  for(let j=0;j<16;j++){
    const x=-8+j*2;
    g.oval(x,-.951,-2.63,1.749,1.19,2.192,ink?'#625d5e':'#79716a',0,.457,10);
    if(j%2)gardenTree(g,x,.11,-2.681,1.68+rng(7+j)*2,ink,ink&&j%4===1);
  }
  for(const a of [-1,1])for(let j=0;j<14;j++){
    const x=mid+a*(10.56+rng(j)*1.426),z=-6+j*2.1;
    g.oval(x,-1.262,z,1.933,rng(j)*2.064+.911,1.749,j%2?'#746a67':'#594d50',1,.619,10);
    if(j%2===0)gardenTree(g,x,-.269,z,1.65+rng(44+j)*2.161,ink,ink&&j%4===2);
  }
  for(let i=0;i<28;i++){
    const x=-4+i*.869;
    g.oval(x,-.77,-1.666,.871,1.01,.992,rock,0,.532,10);
    g.oval(x,.059,-1.563,.796,.192,.854,ink?'#698057':'#84983f',2,.696,10);
    if(Math.abs(x-mid)>1.34)for(let j=0;j<3;j++){
      g.oval(x+j*.163,.201,-.893,.281,.329*rng(i+j)+.16,.233,j===1?'#659438':'#446932',2,.834,8);
      g.oval(x+j*.163,.348,-.726,.069,.071,.061,ink?'#e58492':'#f7bf40',2,1,8);
    }
  }
  if(!ink){
    for(let i=0;i<31;i++){
      const x=mid+(i-15)*.689;
      if(Math.abs(x-mid)<1.36)continue;
      for(let j=0;j<4;j++)g.pad(x+j%2*.102,.256+j*.44,-2.151,.689,.438,1.118,j%2?'#a89f98':'#b9ab93',0,8);
      if(i%2===0)g.pad(x,2.026,-2.151,.593,.518,1.14,'#e0ceb3',0,8);
    }
    for(const a of [-1,1]){
      tower(g,mid+a*2.246,0,-2,.911);
      tower(g,mid+a*7.39,0,-2.81,.831);
      g.pad(mid+a*4.93,1.276,-1.561,.724,1.336,.121,slate,2,10);
      g.ring(mid+a*4.93,1.326,-1.478,.162,.036,brass,3,true);
      stoneLamp(g,mid+a*1.265,-.998,1.76);
    }
    g.pad(mid,1.055,-2.26,3.54,2.403,.732,'#493032',1);
    for(let i=-5;i<=5;i++)g.pad(mid+i*.241,1.09,-1.814,.093,2.166,.11,'#261e29',3,8);
    for(let j=0;j<3;j++)g.pad(mid,.459+j*.542,-1.786,2.542,.082,.116,'#864e25',3,8);
    g.pad(mid,2.52,-2.127,3.687,.756,1.475,'#c1af9c');
    for(let i=-2;i<=2;i++)g.pad(mid+i*.602,3.016,-2.127,.463,.434,1.372,'#d8cfbd',0,8);
    g.oval(mid,2.236,-1.184,.565,.63,.133,brass,3,.631);
    g.oval(mid,2.236,-1.098,.406,.509,.115,slate,3,.631);
    g.ring(mid,2.284,-.983,.207,.047,brass,3,true);
  }else{
    // Moon gate, layered pavilion and flanking painted screens.
    const mx=4.063;
    g.ring(mx,1.396,-2.044,1.47,.321,'#e8d8b1',0,true,36);
    g.ring(mx,1.396,-1.786,1.47,.085,brass,3,true,36);
    for(const a of [-1,1]){
      g.pad(mx+a*2.823,1.096,-2.26,2.697,2.318,.51,'#e3ceb3');
      g.pad(mx+a*2.923,2.304,-2.26,2.8,.237,.884,'#253852',3);
      stoneLamp(g,mx+a*1.826,-1.096,1.566);
    }
    const x=11.122;
    for(const a of [-1,1])for(const b of [-1,1])g.tube([[x+a*1.496,0,-2.27+b*.802],[x+a*1.496,2.538,-2.27+b*.802]],.121,'#9d4020',3);
    g.pad(x,1.153,-2.408,3.408,2.301,1.639,'#813920',1);
    for(let i=-3;i<=3;i++)g.pad(x+i*.414,1.128,-1.568,.327,1.485,.136,i%2?'#ffdd8a':'#ffbd51',4,8);
    for(let j=0;j<3;j++)g.pad(x,.631+j*.431,-1.479,3.279,.052,.133,'#78412b',1,8);
    roof(g,x,2.43,-2.19,2.49,1.924,true);
    for(const a of [-1,1])g.oval(x+a*1.81,1.917,-.984,.246,.387,.246,'#fa643a',4);
    gardenTree(g,14.736,.13,-1.264,2.864,true,true);
  }
  return g.data();
}
function terrace(g,x,z,ink){
  g.oval(x,.029,z,.442,.086,.442,ink?'#584e56':'#60595b',0,.42,12);
  g.oval(x,.097,z,.393,.05,.393,ink?'#9e7352':'#b6a088',0,.472,12);
  g.ring(x,.142,z,.334,.025,'#ffd68c',4,false,12);
  for(const a of [0,1])g.pad(x,.151,z,a?.071:.282,.026,a?.282:.071,'#fff4bb',4,8);
}
function courtyard(ink){
  const g=new Geometry();
  g.pad(mid,-.881,mid,16.596,1.687,16.596,'#786b68',0,24);
  g.pad(mid,-.181,mid,16.333,.34,16.333,ink?'#778658':'#799a3e',2,24);
  const bases=new Set(slots.map(s=>key(s.x,s.z)));
  for(let x=0;x<N;x++)for(let z=0;z<N;z++){
    const id=x+z*16,k=key(x,z),r=rng(id+2);
    if(pathset.has(k)){
      g.pad(x,.004,z,.997,.141,.997,ink?'#c0ad93':'#d4ad77',0,8);
      for(let j=0;j<3;j++){
        g.oval(x+rng(id+j*4)*.687-.343,.085,z+rng(123+id*3+j)*.653-.326,.169,.013,.095,
          j%2?'#e1c599':'#b49b7c',0,.64,8);
      }
    }else if(bases.has(k))terrace(g,x,z,ink);
    else if(mode==='td'){
      if(r>.966)stoneLamp(g,x,z,.876);
      else if(r>.908)gardenTree(g,x,0,z,.93,ink,ink&&r>.832);
      else{
        if(r<.32){
          for(let j=0;j<5;j++){
            const u=x+rng(id*j+17)*.747-.39,v=z+rng(8+j+id)*.616-.31;
            g.oval(u,.092,v,.052,.16,.047,j%2?'#a2bb54':'#4b712f',2,.91,8,j*.27-.58);
          }
          continue;
        }
        g.oval(x,.055,z,.376,.123,.311,ink?'#475c4e':'#507632',2,.853,8);
        for(let j=-1;j<=1;j++){
          const u=x+j*.194,v=z+rng(id+j)*.368-.19;
          g.oval(u,.164,v,.136,.126+r*.21,.158,j%2?'#609041':'#91b03f',2,1,8,j*.332);
          if(r>.55&&j!==1){
          for(let m=0;m<5;m++){
            const t=m*1.2566;
            g.oval(u+.08*Math.cos(t),.42,v+.076*Math.sin(t),.062,.046,.062,ink?'#ff99b5':'#fff0cf',2,1,8);
          }
          g.oval(u,.464,v,.049,.036,.049,'#ffc63f',4,1,8);
        }
        }
      }
    }
  }
  for(let i=0;i<24;i++)for(const a of [-1,1]){
    const t=i*.723-.735;
    for(const [x,z] of [[t,mid+a*8.403],[mid+a*8.403,t]]){
      g.oval(x,-.74,z,.59,.536+rng(i+82)*.36,.568,i%2?'#736564':'#958886',0,.596,8);
      if(i%3===0)g.oval(x,-.154,z,.423,.1,.41,'#76913b',2,.625,8);
    }
  }
  if(mode==='td'){
    for(const r of paths){
      const {x,z}=r[0];
      g.ring(x,.656,z,.55,.117,ink?'#773523':'#704538',1,true);
      g.ring(x,.656,z,.457,.043,'#ff8058',4,true);
    }
    const {x,z}=path[path.length-1];
    terrace(g,x,z,ink);
    g.oval(x,.79,z,.348,.655,.35,'#69ffff',4,1,8);
  }
  return g.data();
}
