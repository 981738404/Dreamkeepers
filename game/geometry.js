'use strict';
// Interleaved position, normal, vertex tint, surface ID. Y up, +Z towards the viewer.
(function(root){
  const tau=Math.PI*2, {sin,cos,pow,abs,sign}=Math;
  const norm=v=>{const k=Math.hypot(...v)||1;return v.map(n=>n/k)};
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  const powered=(v,e)=>sign(v)*pow(abs(v),e);
  const colors=new Map();
  function tint(hex){
    if(!colors.has(hex)){
      const n=parseInt(hex.slice(1),16);
      colors.set(hex,[(n>>16)/255,(n>>8&255)/255,(n&255)/255]);
    }
    return colors.get(hex);
  }
  class Geometry{
    constructor(){this.v=[];this.i=[]}
    grid(n,m,c,mat,point){
      const offset=this.v.length/10,rgb=tint(c);
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        this.v.push(...point(i/n,j/m),...rgb,mat);
        if(j&&i){
          const a=offset+j*(n+1)+i;
          this.i.push(a-n-2,a-1,a,a-n-2,a,a-n-1);
        }
      }
    }
    // A superellipsoid gives round padded corners at small exponents.
    oval(x,y,z,w,h,d,c,mat=0,e=1,n=12,rot=0){
      const ca=cos(rot),sa=sin(rot);
      this.grid(n,Math.max(6,n/2),c,mat,(u,v)=>{
        const a=tau*u,b=(v-.5)*Math.PI;
        const shape=k=>[powered(cos(a)*cos(b),k),powered(sin(b),k),powered(sin(a)*cos(b),k)];
        const [X,Y,Z]=shape(e),[A,B,C]=shape(2-e);
        return [x+X*w*ca-Y*h*sa,y+Y*h*ca+X*w*sa,z+Z*d,...norm([A/w*ca-B/h*sa,B/h*ca+A/w*sa,C/d])];
      });
    }
    pad(x,y,z,w,h,d,c,mat=2,n=16){this.oval(x,y,z,w/2,h/2,d/2,c,mat,.29,n)}
    ring(x,y,z,r,t,c,mat=0,vertical=false,n=24){
      this.grid(n,6,c,mat,(u,v)=>{
        const a=tau*u,b=tau*v,k=r+t*cos(b);
        return vertical?[x+cos(a)*k,y+sin(a)*k,z+t*sin(b),cos(a)*cos(b),sin(a)*cos(b),sin(b)]:
          [x+cos(a)*k,y+t*sin(b),z+sin(a)*k,cos(a)*cos(b),sin(b),sin(a)*cos(b)];
      });
    }
    // A varying-radius sweep, with parallel transport to avoid twists.
    tube(points,r,c,mat=0,n=8){
      let axis;
      const frames=points.map((p,i)=>{
        const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
        const dir=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
        if(!axis)axis=Math.abs(dir[1])>.94?[1,0,0]:[0,1,0];
        const side=norm(cross(dir,axis));axis=norm(cross(side,dir));
        return [side,axis];
      });
      this.grid(n,points.length-1,c,mat,(u,v)=>{
        const j=Math.round(v*(points.length-1)),p=points[j],[s,t]=frames[j];
        const normal=s.map((q,k)=>q*cos(tau*u)+t[k]*sin(tau*u));
        return [...normal.map((q,k)=>p[k]+q*(p[3]||r)),...normal];
      });
    }
    data(){return {v:new Float32Array(this.v),i:new Uint32Array(this.i)}}
  }
  root.Geometry=Geometry;
})(typeof window==='undefined'?globalThis:window);
