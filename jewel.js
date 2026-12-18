// A small, independent WebGL still life for the footer. A photograph stays behind
// the canvas on devices without WebGL and whenever reduced motion is requested.
;(()=>{
 const container=document.querySelector('.bloom'), canvas=container.querySelector('canvas');
 const footer=container.closest('footer'), motion=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false,render,frame=0,dx=0,dy=0,u=0,v=0;
 const tau=2*Math.PI;
 function construct(gl){
  const program=gl.createProgram();
  function add(type,code){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,code);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  add(gl.VERTEX_SHADER,`
   attribute vec3 point, normal;
   attribute float material;
   uniform vec3 rotation;
   varying vec3 n,p,world;
   varying float stone;
   void main(){
    vec3 a=sin(rotation),b=cos(rotation);
    mat3 m=mat3(b.z,a.z,0.,-a.z,b.z,0.,0.,0.,1.)*
       mat3(b.y,0.,-a.y,0.,1.,0.,a.y,0.,b.y)*
       mat3(1.,0.,0.,0.,b.x,a.x,0.,-a.x,b.x);
    world=m*point; p=point; n=m*normal;stone=material;
    gl_Position=vec4(world.xy*0.745, -world.z*.58,1.);
   }`);
  add(gl.FRAGMENT_SHADER,`
   precision highp float;
   varying vec3 n,p,world;
   varying float stone;
   float band(float x,float width,float feather){
    return 1.-smoothstep(width,width+feather,abs(x));
   }
   float strip(vec3 d,vec3 pole,float w,float f){
    return band(dot(d,normalize(pole)),w,f);
   }
   void main(){
    vec3 N=normalize(n),V=normalize(vec3(-world.xy*.11,1.));
    if(dot(N,V)<0.)N=-N;
    vec3 r=reflect(-V,N);
    float edge=1.-abs(dot(N,V));
    // Two softboxes, a dark flag, a horizon and a very narrow rim.
    float s=strip(r,vec3(.25,1.,.19),.21,.32);
    float s2=strip(r,vec3(1.,-.42,.38),.037,.095);
    float rim=strip(r,vec3(.95,.12,-.27),.013,.032);
    float cap=pow(max(dot(r,normalize(vec3(.62,.83,.4))),0.),8.);
    float eye=pow(max(dot(r,normalize(vec3(-.57,.71,.3))),0.),40.);
    float x=.13+.40*smoothstep(-.32,.6,r.y)+s*.72+cap*.81+eye;
    x=mix(x,.024,.97*strip(r,vec3(-.31,.83,-.27),.095,.13));
    x+=.87*s2+.82*rim+.32*pow(edge,3.);
    float inner=dot(normalize(p.xy),N.xy);
    float shadow=1.-.51*band(p.x,.155,.31)*smoothstep(.77,1.,p.y)*(1.-smoothstep(1.055,1.11,p.y));
    x*=shadow;
    vec3 col=mix(vec3(.078,.026,.014),vec3(1.,.739,.472),smoothstep(-.02,1.,x));
    col+=vec3(.37,.325,.39)*smoothstep(.82,1.37,x);
    col+=vec3(.08,.047,.081)*pow(edge,2.);
    if(stone>.5){
     // Step cuts reflect the pavilion back up through the table.
     vec3 d=refract(-V,N,.63);
     vec2 uv=vec2((p.x-sign(p.x)*.102)/.099,p.z/.26);
     vec2 q=abs(uv+vec2(d.x,d.y*.45)*.22);
     float face=max(max(q.x,q.y),(q.x+q.y)*.60);
     float k=step(q.x,q.y)+step(.6*(q.x+q.y),face-.005)*.5;
     float b=floor(face*7.);
     float flash=.5+.5*sin(27.*k+7.4*r.x+5.6*r.z+b*5.+3.*sign(uv.x)+2.*sign(uv.y)+stone*9.);
     float f=.09+.77*pow(flash,2.)+.21*s2+.10*s+.18*band(face-.51,.012,.022);
     col=mix(vec3(.004,.03,.017),vec3(.017,.78,.433),f);
     col+=vec3(.52,.98,.77)*(.6*pow(f,4.)+.18*band(fract(face*7.),.025,.02));
     col+=vec3(.8,1.,.89)*(.38*pow(s2,4.)+.61*eye+.18*rim+.16*pow(edge,2.));
    }
    gl_FragColor=vec4(col,1.);
   }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const vertices=[];
  const put=(P,N,m=0)=>vertices.push(...P,...N,m);
  const sub=(a,b)=>a.map((n,i)=>n-b[i]);
  function triangle(a,b,c,m){
   const [x,y,z]=sub(a,b),[i,j,k]=sub(c,b);
   const normal=[y*k-z*j,z*i-x*k,x*j-y*i];
   const length=Math.hypot(...normal)||1;
   for(const point of [a,b,c])put(point,normal.map(t=>t/length),m)
  }
  function patch(cols,rows,sample){
   for(let i=0;i<cols;i++){
    let a=sample(i/cols,0),b=sample((i+1)/cols,0);
    for(let j=1;j<=rows;j++){
     const c=sample((i+1)/cols,j/rows),d=sample(i/cols,j/rows);
     for(const v of [a,b,c,a,c,d])put(...v);
     a=d;b=c
    }
   }
  }
  const {sin,cos}=Math;
  patch(168,36,(u,v)=>{
   const a=u*tau,b=v*tau,r=.99+.076*cos(b);
   return [[r*cos(a),r*sin(a),.091*sin(b)],[cos(a)*cos(b),sin(a)*cos(b),.86*sin(b)]]
  });
  function oval(x,y,z,X,Y,Z){
   patch(24,14,(s,t)=>{
    const a=tau*s,b=(t-.5)*Math.PI,i=cos(a)*cos(b),j=sin(b),k=sin(a)*cos(b);
    return [[x+i*X,y+j*Y,z+k*Z],[i/X,j/Y,k/Z]]
   })
  }
  // The two green baguettes sit side by side in a shared gold setting.
  for(const side of [-1,1]){
   const ox=side*.102;
   oval(ox,.99,0,.141,.105,.274);
   for(const z of [-1,1])oval(ox,1.072,.252*z,.117,.094,.039);
   const corner=[[-.68,-1],[.68,-1],[1,-.83],[1,.83],[.68,1],[-.68,1],[-1,.83],[-1,-.83]];
   const lines=[[.35,.49,.972],[1,1,1.088],[1,1,1.11],[.83,.91,1.14],[.66,.78,1.16],[.51,.68,1.172]];
   const cuts=lines.map(([w,h,y])=>corner.map(([x,z])=>[ox+x*.1*w,y,z*.264*h]));
   for(let j=1;j<cuts.length;j++){
    const a=cuts[j-1],b=cuts[j];
    for(let i=0;i<8;i++){
     const k=(i+1)%8;
     triangle(a[i],a[k],b[k],1+j*.19);triangle(a[i],b[k],b[i],1+j*.19)
    }
   }
   const table=cuts[cuts.length-1];
   for(let i=0;i<8;i++)triangle(table[i],table[(i+1)%8],[ox,1.172,0],2.4)
  }
  const data=new Float32Array(vertices);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(const [id,size,offset] of [['point',3,0],['normal',3,3],['material',1,6]]){
   const n=gl.getAttribLocation(program,id);
   gl.enableVertexAttribArray(n);gl.vertexAttribPointer(n,size,gl.FLOAT,false,28,offset*4)
  }
  const rot=gl.getUniformLocation(program,'rotation');
  gl.enable(gl.DEPTH_TEST);
  gl.viewport(0,0,canvas.width,canvas.height);
  return (p,x,y)=>{
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform3f(rot,.73+.19*p+y*.075,-.72+p*.53+x*.12,.51+p*.27+x*.04);
   gl.drawArrays(gl.TRIANGLES,0,data.length/7)
  };
 }
 function draw(){
  frame=0;
  if(!visible||document.hidden||motion.matches)return;
  if(!render){
   try{
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl){visible=false;return}
    render=construct(gl)
   }catch{visible=false;return}
  }
  u+=(dx-u)*.14;v+=(dy-v)*.14;
  const p=Math.max(0,Math.min(1,1-footer.getBoundingClientRect().top/innerHeight));
  render(p,u,v);
  container.classList.add('ready');
  if(Math.abs(dx-u)+Math.abs(dy-v)>.005)queue();
 }
 function queue(){if(visible&&!motion.matches&&!frame)frame=requestAnimationFrame(draw)}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();container.classList.remove('ready');render=null});
 canvas.addEventListener('webglcontextrestored',queue);
 motion.addEventListener('change',()=>{container.classList.remove('ready');queue()});
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;queue()},{rootMargin:'130px'}).observe(container);
 footer.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!visible)return;
  dx=e.clientX/innerWidth-.5;dy=e.clientY/innerHeight-.5;queue()
 });
 footer.addEventListener('pointerleave',()=>{dx=dy=0;queue()});
 document.addEventListener('visibilitychange',queue);
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',queue);
})();
