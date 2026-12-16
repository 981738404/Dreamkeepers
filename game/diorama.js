'use strict';
// Optional WebGL2 stage. The existing Canvas layer owns input, labels and effects.
const Diorama=(()=>{
  const canvas=document.createElement('canvas');
  canvas.id='room';canvas.setAttribute('aria-hidden','true');
  document.getElementById('wrap').prepend(canvas);
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false});
  let enabled=new URLSearchParams(location.search).get('view')!=='classic',ready=false;
  let sceneKey='',walls,land,moving=[],program,uniform={},models=new Map(),lost=false;
  const vertex=`#version 300 es
  layout(location=0) in vec3 position;
  layout(location=1) in vec3 normal;
  layout(location=2) in vec3 tint;
  layout(location=3) in float surface;
  uniform vec4 camera; // cos yaw, sin yaw, scale, board elevation
  uniform vec4 screen; // width, height, origin x, origin y
  uniform vec4 object; // position, scale
  uniform vec2 spin;
  uniform vec2 elevation;
  uniform vec4 joint; // pivot y, rotation in x, rotation in z, wing sweep
  uniform float fall;
  uniform bool depthPass;
  mat2 turn(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
  out vec3 P,N,C;
  out float M;
  void main(){
    mat3 rot=mat3(spin.x,0.,-spin.y,0.,1.,0.,spin.y,0.,spin.x);
    vec3 q=position;vec3 n=normal;
    q.y-=joint.x;
    q.yz=turn(joint.y)*q.yz;n.yz=turn(joint.y)*n.yz;
    q.xy=turn(joint.z)*q.xy;n.xy=turn(joint.z)*n.xy;
    q.xz=turn(joint.w)*q.xz;n.xz=turn(joint.w)*n.xz;
    q.y+=joint.x;
    q.xy=turn(fall)*q.xy;n.xy=turn(fall)*n.xy;
    P=rot*q*object.w+object.xyz; N=rot*n; C=tint; M=surface;
    if(depthPass){
      gl_Position=vec4((P.xz-vec2(7.5)+P.y*vec2(.5,-.55))/11.,-P.y/8.,1.);
      return;
    }
    vec3 p=P-vec3(camera.w,0.,camera.w);
    float a=p.x*camera.x-p.z*camera.y;
    float b=p.x*camera.y+p.z*camera.x;
    vec2 xy=screen.zw+camera.z*vec2(a,b*elevation.x-p.y*elevation.y);
    gl_Position=vec4((xy/screen.xy*2.-1.)*vec2(1.,-1.),-(b*elevation.y+p.y*elevation.x)/55.,1.);
  }`;
  const fragment=`#version 300 es
  precision highp float;
  in vec3 P,N,C;
  in float M;
  uniform vec4 style; // toy, room, hit, light
  uniform vec4 camera;
  uniform vec2 elevation;
  uniform bool depthPass;
  uniform bool shadows;
  uniform highp sampler2DShadow shadowMap;
  uniform float fade;
  uniform vec3 haze;
  out vec4 color;
  float hash(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*.1031);
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  float noise(vec2 p){
    vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
  }
  float lamp(vec2 a){vec3 d=P-vec3(a.x,1.3,a.y);return 1./(1.+dot(d,d)*.25);}
  void main(){
    if(depthPass){color=vec4(1.);return;}
    if(fade>0.&&noise(P.xz*24.+P.y*14.)<fade)discard;
    vec3 n=normalize(N),view=vec3(camera.y*elevation.y,elevation.x,camera.x*elevation.y);
    vec3 key=normalize(vec3(-.42,.83,.47));
    float diff=max(dot(n,key),0.),rim=pow(1.-max(0.,dot(n,view)),3.);
    vec3 base=C;
    float visibility=1.;
    if(shadows){
      vec2 uv=(P.xz-vec2(7.5)+P.y*vec2(.5,-.55))/22.+.5;
      float cmp=.5-P.y/16.-(.0015+.0017*(1.-diff));
      visibility=0.;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
        visibility+=texture(shadowMap,vec3(uv+vec2(i,j)*.00064,cmp))/9.;
    }
    vec2 uv=P.xz+P.y*vec2(.57,.82);
    float grain=hash(gl_FragCoord.xy);
    if(M>.5&&M<1.5){
      float swirl=noise(uv*.82);
      float wood=noise(vec2(uv.x*2.,uv.y*23.+swirl*15.));
      base*=.73+.27*wood+grain*.137+.127*swirl;
    }
    if(M>1.5&&M<2.5){
      float thread=sin(uv.x*96.)*sin(uv.y*96.);
      base*=.941+.067*grain+.048*thread;
    }
    float gloss=pow(max(0.,dot(normalize(view+key),n)),28.);
    float lit=lamp(vec2(-1.46,5.64))+lamp(vec2(16.64,5.8))+lamp(vec2(-1.26,11.54))+lamp(vec2(16.57,12.29));
    vec3 rgb=base*(.55+.56*diff)+vec3(.068,.034,.09)*rim;
    if(style.x<.5){
      rgb=base*(vec3(.32,.339,.522)+diff*vec3(.523,.424,.48));
      rgb+=vec3(1.,.57,.164)*lit*(.72+style.w*.51)*(.39+base);
      rgb+=rim*vec3(.12,.066,.16)+vec3(.23,.124,.026)*style.w;
      if(style.y>.5)rgb=mix(rgb,vec3(.685,.178,.461),.54*smoothstep(1.,10.,-P.z));
    }
    if(M>2.5&&M<3.5){
      float sky=smoothstep(-.25,.7,reflect(-view,n).y);
      rgb=rgb*(.77+sky*.29)+gloss*vec3(.71,.64,.44)+rim*vec3(.21,.22,.29);
    }
    rgb*=mix(vec3(.57,.60,.71),vec3(1.),visibility);
    rgb+=.032*vec3(.45,.58,1.)*max(0.,n.y);
    if(style.y>.5&&style.x>.5)rgb=mix(rgb,haze,.62*smoothstep(3.,16.,-P.z));
    if(M>3.5)rgb=base*1.123+.035;
    if(style.y<.5&&P.y<.095)rgb*=.967+.033*noise(uv*3.);
    color=vec4(mix(rgb,vec3(1.,.941,.762),style.z),1.);
  }`;
  function compile(type,src){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  function upload({v,i}){
    const vao=gl.createVertexArray(),buffer=gl.createBuffer(),index=gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
    for(let k=0;k<4;k++){
      gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,k===3?1:3,gl.FLOAT,false,40,k*12);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW);
    return {vao,buffer,index,n:i.length};
  }
  function free(g){
    if(!g)return;
    gl.deleteVertexArray(g.vao);gl.deleteBuffer(g.buffer);gl.deleteBuffer(g.index);
  }
  function loadActors(bytes){
    const header=new DataView(bytes);
    if(header.getUint32(0,true)!==0x46546c67||header.getUint32(8,true)!==bytes.byteLength)throw Error('actors.glb');
    const len=header.getUint32(12,true),bin=28+len;
    const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,len)));
    // This loader accepts only the interleaved GLB layout produced by tools/actors.mjs.
    function read(accessor,Type){
      const a=doc.accessors[accessor],b=doc.bufferViews[a.bufferView];
      return new Type(bytes,bin+b.byteOffset,b.byteLength/4);
    }
    const parts=new Map();
    for(const mesh of doc.meshes){
      const part=mesh.primitives[0];
      const key=doc.accessors[part.attributes.POSITION].bufferView+':'+doc.accessors[part.indices].bufferView;
      if(!parts.has(key))parts.set(key,upload({v:read(part.attributes.POSITION,Float32Array),i:read(part.indices,Uint32Array)}));
      models.set(mesh.name,parts.get(key));
    }
    if(models.size!==doc.meshes.length||!models.has('0-guard-1-hand'))throw Error('Incomplete actor set');
  }
  let depthBuffer,depthTexture;
  function prepareDepth(){
    depthBuffer=gl.createFramebuffer();
    depthTexture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,depthTexture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,1536,1536,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,depthBuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depthTexture,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)depthBuffer=null;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  async function load(){
    const inline=document.getElementById('actor-data');
    if(!gl||(!inline&&location.protocol==='file:'))return;
    try{
      program=gl.createProgram();
      gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
      gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
      for(const name of ['camera','screen','object','style','spin','elevation','joint','fall','fade','haze','depthPass','shadows'])uniform[name]=gl.getUniformLocation(program,name);
      prepareDepth();
      if(inline){
        const raw=atob(inline.textContent.trim()),bytes=new Uint8Array(raw.length);
        for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
        loadActors(bytes.buffer);
      }else{
        const r=await fetch('./models/actors.glb');
        if(!r.ok)throw Error(String(r.status));
        loadActors(await r.arrayBuffer());
      }
      ready=true;lost=false;
    }catch(e){console.warn('3D scene unavailable',e);ready=false}
    setSceneControls();refreshPictures();
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;ready=false;sceneKey='';canvas.hidden=true;setSceneControls();refreshPictures()});
  canvas.addEventListener('webglcontextrestored',()=>{models.clear();walls=land=null;moving=[];load()});
  function setup(w,h,x,y,k,theta,center,toy,portrait){
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    gl.viewport(0,0,w,h);
    gl.uniform2f(uniform.elevation,portrait?.18:pitch,portrait?.984:rise);
    gl.uniform1i(uniform.shadows,0);
    gl.uniform1f(uniform.fade,0);
    gl.uniform1f(uniform.fall,0);
    gl.uniform4f(uniform.joint,0,0,0,0);
    gl.clearColor(...(portrait?[0,0,0,0]:toy?[.98,.68,.19,1]:[.221,.078,.223,1]));
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(uniform.screen,w,h,x,y);
    gl.uniform4f(uniform.camera,Math.cos(theta),Math.sin(theta),k,center);
  }
  function paint(g,x=0,y=0,z=0,size=1,theta=0){
    gl.uniform4f(uniform.object,x,y,z,size);
    gl.uniform2f(uniform.spin,Math.cos(theta),Math.sin(theta));
    gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0);
  }

  function modelId(w,kind,star=1){
    if(models.has([w,kind,star,'body'].join('-')))return [w,kind,star].join('-');
    if(['normal','fast','tank','boss'].includes(kind))return '5-'+kind+'-1';
    return [kind==='mage'?3:kind==='buff'?5:0,kind,star].join('-');
  }
  function actor(id,x,y,z,size,theta,walk,pose={},dying=0){
    const attack=pose.strike||0,hit=pose.recoil||0;
    const swing=attack*attack,melee=id.includes('guard')||id.includes('boss')||pose.kind==='claw';
    const back=melee?.165:-.086;
    const airborne=Math.sin(Math.PI*dying);
    const baseSize=size;
    size*=1-.43*dying;
    x+=Math.sin(theta)*back*swing*size+Math.sin(pose.heading||0)*hit*.26;
    z+=Math.cos(theta)*back*swing*size+Math.cos(pose.heading||0)*hit*.26;
    y+=baseSize*(airborne*.31+hit*.065);
    const fall=dying>0?Math.min(1,dying*1.57)*1.39:0;
    gl.uniform1f(uniform.fall,fall);
    gl.uniform1f(uniform.fade,Math.max(0,(dying-.38)/.62));
    const part=(name,dy=0,dz=0,pivot=0,tilt=0,lean=0,fold=0)=>{
      const mesh=models.get(id+'-'+name);if(!mesh)return;
      gl.uniform4f(uniform.joint,pivot,tilt,lean,fold);
      paint(mesh,x+dz*Math.sin(theta)*size,y+dy*size,z+dz*Math.cos(theta)*size,size,theta);
    };
    const breathe=.012*Math.sin(Combat.time*3.1+x),lift=Math.abs(walk)*.046+breathe;
    const lean=(melee?.239:-.137)*swing-.31*hit;
    part('body',lift,0,.31,lean);
    part('hat',lift-attack*.056,lean*.35,.79,lean*.52,hit*.23);
    part('left',Math.max(0,walk*.09),walk*.095,.19,-walk*.46);
    part('right',Math.max(0,-walk*.09),-walk*.095,.19,walk*.46);
    const slash=swing*(melee?1.18:.217);
    part('hand',lift,attack*.04,.652,slash-walk*.31,swing*-.12);
    part('off',lift,attack*(melee?.27:.097),.56,walk*.31-attack*.209,attack*.092);
    const flutter=id.includes('fast')?Math.sin(Combat.time*13.8)*.68:.044*Math.sin(Combat.time*4);
    part('wing',lift,0,.58,-.05*swing,0,flutter);
    part('wing2',lift,0,.58,-.05*swing,0,-flutter);
    gl.uniform1f(uniform.fall,0);gl.uniform1f(uniform.fade,0);
    gl.uniform4f(uniform.joint,0,0,0,0);
  }
  function picture(w,kind,st){
    if(!enabled||!ready||!hasStage(w))return null;
    setup(180,190,90,173,91,0,0,w===2,true);
    gl.uniform4f(uniform.style,1,0,0,0);
    actor(modelId(w,kind,st),0,0,0,1,-.31,0);
    return canvas.toDataURL();
  }
  function drawUnit(u,death){
    const foe=!!u.k,w=foe?u.world:D[u.t].world,kind=foe?u.k:D[u.t].kind;
    const size=foe?enemySize(u):(u.giant?1.43:1.05)+u.star*.046;
    const pos=proj(u.x,.77,u.z);
    if(pos[0]<-scale*3||pos[0]>cv.width+scale*3||pos[1]<-scale*4||pos[1]>cv.height+scale*4)return;
    const pose=Combat.pose(u);
    const next=foe&&mode==='td'?at(u.p+.07,u.route):null;
    const theta=next?Math.atan2(next.x-u.x,next.z-u.z):
      active?(pose.facing??u.face??angle-.21):angle-.28;
    const walking=active&&(foe||mode==='arena'&&u.cd<=0);
    const walk=walking?Math.sin(battleTime*10+(u.p||u.id||0)*2):0;
    const f=death?clamp((Combat.time-death.start)/death.duration,0,1):0;
    gl.uniform4f(uniform.style,level===5?0:1,0,death?(f?Math.max(0,1-f*4)*.81:0):pose.flash*.76,level===5&&clockwork>0?1:0);
    actor(modelId(w,kind,u.star||1),u.x,death?death.y:foe?enemyY(u):.1,u.z,size,death?death.facing:theta,walk,pose,f);
  }
  function drawBoard(){
    gl.uniform4f(uniform.style,level===5?0:1,0,0,level===5&&clockwork>0?1:0);
    paint(land);
    for(const u of board)if(!(mode==='arena'&&active&&u.hp<=0))drawUnit(u);
    for(const e of enemies)drawUnit(e);
    for(const d of Combat.fallen)drawUnit(d.u,d);
  }
  function frame(){
    canvas.hidden=!enabled||!ready||!hasStage(level);
    if(canvas.hidden)return false;
    const toy=level===2,k=[level,variant,oldPaths].join();
    if(sceneKey!==k){
      free(walls);free(land);
      for(const prop of moving)free(prop.mesh);
      const fog=parseInt(Realms.haze(level).slice(1),16);
      gl.uniform3f(uniform.haze,(fog>>16)/255,(fog>>8&255)/255,(fog&255)/255);
      if(level===0||level===3){
        walls=upload(skyline(level===3));land=upload(courtyard(level===3));
      }else if(highlighted(level)){
        walls=upload(chamber(toy));land=upload(playfield(toy));
      }else{
        walls=upload(Realms.vista(level));land=upload(Realms.board(level));
      }
      moving=Realms.moving(level).map(({data,place})=>({mesh:upload(data),place}));
      sceneKey=k;
    }
    if(depthBuffer){
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,depthBuffer);
      gl.viewport(0,0,1536,1536);gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1i(uniform.depthPass,1);drawBoard();gl.uniform1i(uniform.depthPass,0);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,depthTexture);
    }
    setup(cv.width,cv.height,cx,cy,scale,0,mid,toy,false);
    gl.uniform4f(uniform.style,level===5?0:1,1,0,level===5&&clockwork>0?1:0);
    paint(walls);
    for(const prop of moving)for(const [x,y,z,r,turn=0] of prop.place(Combat.time)){
      gl.uniform4f(uniform.joint,0,0,turn,0);
      paint(prop.mesh,x,y,z,r);
    }
    gl.uniform4f(uniform.joint,0,0,0,0);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(uniform.camera,Math.cos(angle),Math.sin(angle),scale,mid);
    gl.uniform1i(uniform.shadows,depthBuffer?1:0);
    drawBoard();
    return true;
  }
  function showModel(target,id,yaw,k,action,phase,star){
    if(!ready)return;
    const w=target.width,h=target.height;
    const st=id.split('-');if(st[2]!=='1'||!['fast','boss','normal','tank'].includes(st[1]))st[2]=star;
    setup(w,h,w*.5,h*.861,Math.min(w*.424,h*.428)*k,0,0,true,true);
    const impact=action==='hit'?Math.max(0,1-phase*3):0;
    gl.uniform4f(uniform.style,1,0,impact,0);
    const strike=action==='attack'?Math.sin(Math.PI*Math.min(1,phase*1.7)):0;
    actor(st.join('-'),0,0,0,1,yaw,action==='walk'?Math.sin(phase*12.56):0,
      {strike,flash:impact,recoil:impact},action==='death'?phase:0);
    const dest=target.getContext('2d');
    dest.clearRect(0,0,w,h);dest.drawImage(canvas,0,0);
  }
  function supported(u){return hasStage(level)&&!!D[u.t]}
  function enemySize(e){return (e.giant?1.41:1)*({normal:.9,fast:.813,tank:1.09,boss:1.59})[e.k]}
  function enemyY(e){return .106+bridge(e.x,e.z)+(e.k==='fast'?.285+.097*Math.sin(battleTime*9):0)+(e.jump?Math.sin(e.jump/.55*Math.PI)*1.496:0)}
  return {frame,picture,supported,enemySize,enemyY,load,showModel,
    get available(){return ready&&!lost},get enabled(){return enabled},toggle(){enabled=!enabled}};
})();
