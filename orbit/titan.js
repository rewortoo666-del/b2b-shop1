import pieces from './parts.js'
import * as T from './three.module.min.js'
export function build(canvas,refresh){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 const gl=renderer.getContext()
 const info=gl.getExtension('WEBGL_debug_renderer_info')
 const driver=info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : ''
 const software=/swiftshader|basic render|warp|llvmpipe|software/i.test(driver)
 const desktop=innerWidth>760
 const compact=software || (desktop && document.documentElement.dataset.fx==='lite')
 const ratio=Math.min(1.25,Math.max(.84,devicePixelRatio*innerWidth/960))
 renderer.setPixelRatio(compact ? (desktop ? .58 : .86) : desktop ? Math.min(1.4,devicePixelRatio) : ratio)
 if(compact)document.documentElement.classList.add('pc-compact')
 renderer.setSize(1210,940,false)
 const world=new T.Scene(),camera=new T.PerspectiveCamera(Math.atan(470/1620)*360/Math.PI,1210/940,5,3200)
 camera.position.z=1620
 const body=new T.Group()
 world.add(body)
 // Studio strip lights reflected by a machined edge and a satin back.
 function finish(color,gloss=1,defines={}){
  return new T.ShaderMaterial({defines,uniforms:{tint:{value:new T.Color(color)},gloss:{value:gloss}},
  vertexShader:`varying vec3 N,P;
  varying vec2 surface;
  void main(){
   N=normalMatrix*normal;
   vec4 p=modelViewMatrix*vec4(position,1.);
   P=p.xyz;
   #ifdef OPTICAL_GLASS
    surface=position.xz/26.;
   #else
    surface=position.xy/vec2(171.,360.);
   #endif
   gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`varying vec3 N,P;varying vec2 surface;uniform vec3 tint;uniform float gloss;
  float bar(float d,float w){return exp(-d*d/w);}
  void main(){
   vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n);
   float rim=pow(1.-max(0.,dot(n,v)),3.);
   float h=r.y+r.x*.27;
   float light=.34+.33*(n.y+.6)+.14*r.x;
   float s=bar(h-.34,.004)+.58*bar(h+.49,.014)+.65*bar(r.x+.5,.003);
   float g=bar(r.y+r.x*.6+.22,.06);
   vec3 col=tint*(light+g*.35)+gloss*(s*vec3(1.,.945,1.1)+g*vec3(.11,.055,.23)+rim*vec3(.44,.36,.65));
   col+=vec3(.028,.014,.076)*bar(h+.03,.05);
   #ifdef SATIN_BACK
    // Anchor the finish to the machined surface. Only the softbox follows the viewer.
    float k=surface.y-.35*surface.x;
    float softbox=k+.63+.52*r.x;
    col=tint*(.27+.38*bar(k-.55,.42)+.61*bar(softbox,.21));
    col+=vec3(.085,.044,.18)*bar(softbox,.068);
    col+=vec3(.055,.058,.094)*bar(k-.96+.45*r.x,.05);
    col+=vec3(.29,.26,.45)*rim+gloss*s*.33;
   #endif
   #ifdef OPTICAL_GLASS
    float radius=length(surface);
    vec2 glint=surface+vec2(.31,-.34)-.28*r.xy;
    float reflection=dot(glint,glint);
    col=tint*(.14+.88*bar(radius-.62,.018));
    col+=vec3(.11,.063,.22)*bar(radius-.85,.002);
    col+=vec3(.022,.115,.22)*bar(radius-.4,.006)*max(0.,-surface.y);
    col+=vec3(.29,.39,.82)*exp(-reflection*18.)+vec3(.78,.89,1.)*exp(-reflection*125.);
    col+=vec3(.038,.049,.12)*bar(surface.y+.44*surface.x+.43-.34*r.y,.07);
   #endif
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`})
 }
 const metal=finish('#a49ebc',.91),ceramic=finish('#110f1b',.09),black=finish('#080811',.03)
 const panel=finish('#a393e1',.19,{SATIN_BACK:1})
 const tint=panel.uniforms.tint.value.multiplyScalar(.53)
 const original=tint.clone(),target=tint.clone()
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
 let transitionStart=null
 const lens=finish('#222451',.25,{OPTICAL_GLASS:1})
 function mesh(geometry,material,x,y,z){
  const o=new T.Mesh(geometry,material);o.position.set(x,y,z);body.add(o);return o
 }
 function slab(w,h,r,d,b,m,x,y,z){
  const s=new T.Shape(),a=w/2-b,c=h/2-b,t=r-b
  s.moveTo(a-t,c);s.lineTo(-a+t,c);s.absarc(-a+t,c-t,t,Math.PI/2,Math.PI)
  s.lineTo(-a,-c+t);s.absarc(-a+t,-c+t,t,Math.PI,Math.PI*1.5)
  s.lineTo(a-t,-c);s.absarc(a-t,-c+t,t,Math.PI*1.5,Math.PI*2)
  s.lineTo(a,c-t);s.absarc(a-t,c-t,t,0,Math.PI/2)
  return mesh(new T.ExtrudeGeometry(s,{depth:d-b*2,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:compact?2:5,curveSegments:compact?5:12}),m,x,y,z-d/2+b)
 }
 slab(350,728,58,36,6,metal,0,0,0)
 const front=slab(344,722,55,4,1.9,ceramic,0,0,18)
 const rear=slab(341,719,54,4,1.8,panel,0,0,-18)
 for(const [x,y,h] of [[175,54,89],[-175,107,48],[-175,42,48],[-175,185,29]]){
  slab(6,h,3,13,2.1,metal,x,y,0)
 }
 for(const x of [-175,175])for(const y of [-251,251])slab(1,4,.45,24,.25,ceramic,x,y,0)
 const details=body.children.length
 // Rear camera deck, lens barrels, flash and depth sensor.
 slab(308,172,46,19,7,metal,0,252,-27)
 slab(301,165,44,4,1.6,panel,0,252,-36)
 function disk(x,y,z,r,d,m){
  const o=mesh(new T.CylinderGeometry(r,r,d,64),m,x,y,z);o.rotation.x=Math.PI/2;return o
 }
 for(const [x,y] of [[104,288],[104,216],[33,252]]){
  disk(x,y,-44,35,15,metal)
  disk(x,y,-52,32,3,black)
  disk(x,y,-54,26,2,lens)
  mesh(new T.TorusGeometry(32,1.6,compact?5:8,compact?36:64),metal,x,y,-53)
 }
 disk(-104,290,-39,13,4,new T.MeshBasicMaterial({color:0xffe6c6}))
 disk(-104,214,-39,12,4,black)
 disk(-104,252,-39,4,4,ceramic)
 const logo=new T.TextureLoader().load('ultra-assets/brand.webp',refresh)
 logo.colorSpace=T.SRGBColorSpace
 const badge=mesh(new T.PlaneGeometry(117,117),new T.MeshBasicMaterial({map:logo,transparent:true}),0,-16,-20.4)
 badge.rotation.y=Math.PI
 const groups=[new T.Group(),new T.Group(),new T.Group()]
 const objects=[...body.children]
 objects.forEach((o,i)=>groups[o===front?0:o===rear||i>=details?2:1].add(o))
 groups.forEach(g=>body.add(g))
 const glass=slab(348,726,57,9,3,metal,0,0,12)
 const support=slab(344,722,55,9,3,metal,0,0,-13)
 groups[0].add(glass);groups[2].add(support)
 const internals=[new T.Group(),new T.Group()]
 groups[1].add(internals[0]);groups[2].add(internals[1])
 internals[0].position.z=18.15
 internals[1].position.z=-8.25
 fetch(new URL('./parts.bin',import.meta.url)).then(r=>r.arrayBuffer()).then(buf=>{
  for(const [side,start,count,hex,gloss] of pieces){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(buf,start*12,count*3),3))
   geo.computeVertexNormals()
   internals[side].add(new T.Mesh(geo,finish(hex,gloss)))
  }
  refresh()
 })
 return {economy(){
   renderer.setPixelRatio(.58)
   document.documentElement.classList.add('pc-compact')
  },color(c){
   original.copy(tint)
   target.set(c).multiplyScalar(.53)
   transitionStart=performance.now()
  },draw(y,z,x,parts){
  if(transitionStart!==null){
   const fraction=reducedMotion.matches ? 1 : Math.min(1,(performance.now()-transitionStart)/480)
   tint.lerpColors(original,target,fraction*fraction*(3-2*fraction))
   // Studio clears its dirty flag after draw returns.
   if(fraction<1)queueMicrotask(refresh)
   else transitionStart=null
  }
  glass.visible=support.visible=internals[0].visible=internals[1].visible=parts[0][0]<-1
  groups.forEach((g,i)=>{
   const [u,v,w,ry,rz]=parts[i]
   g.position.set(u,-v,w-(1-i)*12)
   g.rotation.set(0,ry,-rz,'ZYX')
  })
  body.rotation.set(x,y,-z,'ZYX')
  renderer.render(world,camera)
 }}
}
