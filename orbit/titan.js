import pieces from './parts.js'
import * as T from './three.module.min.js'
export function build(canvas,refresh){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 const gl=renderer.getContext()
 const info=gl.getExtension('WEBGL_debug_renderer_info')
 const driver=info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : ''
 const software=/swiftshader|basic render|warp|llvmpipe|software/i.test(driver)
 const desktop=innerWidth>760
 const compact=desktop && (software || document.documentElement.dataset.fx==='lite')
 const ratio=Math.min(1.8,Math.max(1.3,devicePixelRatio*Math.min(1,innerHeight/1180)))
 renderer.setPixelRatio(compact ? .58 : desktop ? Math.min(1.4,devicePixelRatio) : ratio)
 if(compact)document.documentElement.classList.add('pc-compact')
 renderer.setSize(1210,940,false)
 const world=new T.Scene(),camera=new T.PerspectiveCamera(Math.atan(470/1620)*360/Math.PI,1210/940,5,3200)
 camera.position.z=1620
 const body=new T.Group()
 world.add(body)
 // Studio strip lights reflected by a machined edge and a satin back.
 function finish(color,gloss=1){
  return new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(color)},gloss:{value:gloss}},
  vertexShader:`varying vec3 N,P;void main(){N=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 N,P;uniform vec3 tint;uniform float gloss;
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
   if(gloss>.18 && gloss<.2){
    vec2 uv=P.xy/vec2(180.,360.);
    float k=uv.y+.42*uv.x;
    col*=.32+.54*bar(k+.18,.18)+.9*bar(k-.93,.12);
    col+=vec3(.21,.105,.36)*bar(k+.77,.045)+vec3(.012)*fract(sin(dot(P.xy,vec2(43.11,18.43)))*21757.);
   }
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`})
 }
 const metal=finish('#a49ebc',.91),ceramic=finish('#110f1b',.09),panel=finish('#76659c',.19),black=finish('#080811',.03),lens=finish('#131732',.25)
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
  disk(x,y,-54,26,2,ceramic)
  disk(x,y,-55,22,2,lens)
  disk(x,y,-56,13,2,black)
  disk(x,y,-57,8,2,lens)
  mesh(new T.TorusGeometry(32,1.6,8,64),metal,x,y,-53)
  disk(x+6,y+7,-58,2,1,new T.MeshBasicMaterial({color:0xaba9e2}))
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
  },color(c){panel.uniforms.tint.value.set(c).multiplyScalar(.53)},draw(y,z,x,parts){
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
