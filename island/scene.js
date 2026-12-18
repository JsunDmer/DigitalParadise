import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const pi = Math.PI, tau = 2*pi, {sin,cos} = Math
const V = (x,y,z) => new T.Vector3(x,y,z)
let seed = 741
function random() {
  seed = seed * 16807 % 2147483647
  return seed / 2147483647
}
function add(parent,node,x,y,z) {
  parent.add(node)
  node.position.set(x,y,z)
  return node
}
const group = (parent,x=0,y=0,z=0) => add(parent,new T.Group(),x,y,z)
const mats = new Map()
function paint(color) {
  if (!mats.has(color)) mats.set(color,new T.MeshStandardMaterial({color,roughness:.78}))
  return mats.get(color)
}
function shape(p,geo,color,x,y,z) {
  const m = new T.Mesh(geo,paint(color))
  m.castShadow = m.receiveShadow = true
  return add(p,m,x,y,z)
}
const spheres = [new T.SphereGeometry(1,10,7),new T.SphereGeometry(1,20,14),new T.SphereGeometry(1,36,24)]
function ball(p,c,x,y,z,w,h=w,d=w) {
  const m=shape(p,spheres[w<.13?0:w<.63?1:2],c,x,y,z)
  m.scale.set(w,h,d)
  return m
}
function box(p,c,x,y,z,w,h,d,r=.06) {
  return shape(p,new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z)
}
function cyl(p,c,x,y,z,top,bottom,height,n=24) {
  return shape(p,new T.CylinderGeometry(top,bottom,height,n),c,x,y,z)
}
function stick(p,c,a,b,r,s=r) {
  const A=V(...a), B=V(...b), delta=B.clone().sub(A)
  const mesh=cyl(p,c,...A.lerp(B,.5).toArray(),s,r,delta.length(),12)
  mesh.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize())
  return mesh
}
function tube(p,c,pts,r) {
  const path=new T.CatmullRomCurve3(pts.map(a=>V(...a)))
  return shape(p,new T.TubeGeometry(path,24,r,8,false),c,0,0,0)
}
function loop(p,c,x,y,z,r,b) {
  return shape(p,new T.TorusGeometry(r,b,10,40),c,x,y,z)
}
// Combine rigid parts into one vertex-coloured mesh. Keep joints and moving props separate.
function bake(parent) {
  const parts=[]
  parent.updateWorldMatrix(true,true)
  const inv=parent.matrixWorld.clone().invert()
  parent.traverse(o=>{
    if (!o.isMesh) return
    const g=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
    const n=g.attributes.position.count
    if (!g.index) g.setIndex(Array.from({length:n},(_,i)=>i))
    g.deleteAttribute('uv')
    const colors=new Float32Array(n*3)
    for(let i=0;i<n;i++) o.material.color.toArray(colors,3*i)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    parts.push(g)
  })
  const merged=mergeGeometries(parts)
  parent.clear()
  const mesh=new T.Mesh(merged,new T.MeshStandardMaterial({vertexColors:true,roughness:.81}))
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return parent
}
function coast(p,c,rings) {
  const points=[],indices=[],n=112
  for(const [row,[w,d,y]] of rings.entries()) {
    for(let i=0;i<n;i++){
      const a=tau*i/n, f=1+.032*cos(3*a+.4)+.022*sin(5*a)+.017*cos(7*a-1)
      points.push(w*f*cos(a),y,d*f*sin(a))
      if(row){
        const j=row*n+i,k=row*n+(i+1)%n
        indices.push(j-n,j,k,k,k-n,j-n)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  const m=shape(p,g,c,0,0,0)
  m.castShadow=false
  return m
}
const cream=0xfff2cc, milk=0xfff9e9, wood=0x98512c, cocoa=0x442132, coral=0xff4936, gold=0xffbc18
function star(p,x,y,z,r,color=gold) {
  const path=new T.Shape()
  for(let i=0;i<10;i++){
    const a=pi/2+i*pi/5, s=r*(i%2?.55:1)
    path[i?'lineTo':'moveTo'](s*cos(a),s*sin(a))
  }
  path.closePath()
  return shape(p,new T.ExtrudeGeometry(path,{depth:.12*r,bevelThickness:r*.13,bevelSize:r*.11,bevelSegments:3}),color,x,y,z)
}
function pine(p,x,z,s) {
  const tree=group(p,x,0,z)
  tree.scale.setScalar(s)
  cyl(tree,wood,0,.52,0,.13,.19,1)
  for(let i=0;i<3;i++){
    const r=.79-i*.14, y=.86+i*.58
    const pts=[[0,0],[r*.85,0],[r,.11],[r,.22],[r*.88,.46],[r*.4,1],[r*.22,1.12],[0,1.17]]
    shape(tree,new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),18),[0x149278,0x20af71,0x5dc849][i],0,y,0)
  }
}
function bush(p,x,z,s) {
  for(let i=-1;i<=1;i++) ball(p,[0x53bc38,0x32aa4c,0x76d23c][i+1],x+s*i*.4,.14*s,z+.12*i*i,s*.44,s*(.74-.3*i*i),s*.46)
}
function flower(p,x,z,s,c,y=.18*s) {
  const f=group(p,x,y,z)
  f.rotation.x=-.67
  f.scale.setScalar(s)
  for(let i=0;i<5;i++) ball(f,c,.113*cos(tau*i/5),.113*sin(tau*i/5),0,.09,.095,.058)
  ball(f,0xffa619,0,0,.046,.085,.085,.052)
}
function garden(p) {
  for(const a of [[-4.8,-2,.89],[-3.7,-2.75,1.14],[-1.85,-3.18,.87],[-.9,-3,1.21],[.26,-3.3,.72],[3.83,-2.6,1.1],[4.95,-1.55,.98],[5.46,-.4,.68],[-5.56,-.42,.65]])pine(p,...a)
  for(const a of [[-5,.3,1.17],[-4.3,.74,.87],[-2.15,-.4,1.15],[-1.35,-1,.8],[.37,-1.85,1.4],[4.4,1.1,.83],[4.97,.51,.74],[4.2,-.25,1.13],[-2.58,2.8,.65],[-3.02,2.38,.43],[-3.99,2.1,.36],[3.51,2.26,.74]]) bush(p,...a)
  for(let i=0;i<100;i++){
    const a=random()*tau,r=.52+random()*.43,x=5.7*r*cos(a),z=3.93*r*sin(a)
    if((z<1.3&&Math.abs(x)<4.65)||(z>0&&x>-.5&&x<2.75))continue
    const s=.52+random()*.46
    if(i%3)flower(p,x,z,s,[milk,0xff6791,gold,milk,0xff8433][i%5])
    else for(let j=-1;j<=1;j++) ball(p,0x66be32,x+j*.09,.09,z,.045,.13+random()*.1,.052).rotation.z=-j*.58
  }
  for(const [x,z,s] of [[-4.55,1.56,.95],[-4.12,1.72,.6],[3.93,1.65,.91],[4.32,1.53,.6],[-2.2,3,.63]]) {
    const m=group(p,x,0,z)
    m.scale.setScalar(s)
    ball(m,cream,0,.2,0,.15,.24,.15)
    ball(m,coral,0,.39,0,.31,.23,.31)
    for(let i=0;i<6;i++)ball(m,milk,.23*cos(i*1.047),.51,.23*sin(i*1.047),.06)
    ball(m,milk,0,.606,0,.076,.028,.076)
  }
  // A wandering path of honey-coloured paving stones, leading to the jetty.
  for(let i=0;i<14;i++){
    const f=i/13
    ball(p,i%2?0xffdc8c:0xffe29a,2.38-1.8*sin(f*2.1),.016,.05+f*3.96,.64-.15*f,.048,.31).rotation.y=.28*cos(f*3)
  }
  for(let i=0;i<34;i++) {
    const a=tau*(i+random())/34
    if(Math.abs(cos(a))<.38)continue
    const x=cos(a)*6.03,z=sin(a)*4.14,r=.05+random()*.16
    ball(p,i%3?0xffebbf:0xffbf71,x,-.32,z,r,.094,r*.84)
  }
}
function makeHouse(p) {
  const h=group(p,2.56,0,-1.14)
  h.rotation.y=-.32
  box(h,0xf9ab4c,0,.23,0,2.96,.48,2.34,.15)
  box(h,0xffe1a0,0,1.12,0,2.82,1.94,2.24,.14)
  const front=new T.Shape()
  front.moveTo(-1.42,1.94);front.lineTo(0,3.39);front.lineTo(1.42,1.94);front.closePath()
  shape(h,new T.ExtrudeGeometry(front,{depth:2.17,bevelSize:.035,bevelThickness:.035}),cream,0,0,-1.09)
  box(h,0xdb7044,.85,3.26,-.59,.43,1.25,.47)
  box(h,cream,.85,3.86,-.59,.57,.22,.6)
  for(const side of [-1,1]){
    const face=group(h,0,0,0)
    face.position.y=3.52
    face.rotation.z=-side*.755
    box(face,0xb73830,side*1.22,-.06,0,2.62,.29,3.12,.12)
    for(let i=0;i<4;i++)for(let j=0;j<7;j++){
      box(face,[0xff5434,0xff6540,0xef3d29,0xff482f][(i+j*3)%4],side*(.32+i*.61),.18-.026*i,(j-3)*.45,.79,.28,.5,.13)
    }
    box(face,0xffecb5,side*1.17,-.16,1.52,2.66,.19,.21,.08)
    box(h,cream,side*1.4,1.28,0,.12,1.37,.92)
    box(h,0x469fb7,side*1.47,1.32,0,.08,1.02,.72)
    box(h,cream,side*1.52,1.32,0,.09,.09,.77)
    box(h,cream,side*1.52,1.32,0,.09,1.06,.08)
  }
  box(h,0xfa4a2e,0,3.61,0,.44,.39,3.31,.19)
  function arch(color,z,w,b) {
    ball(h,color,0,1.09,z,w,w,b)
    box(h,color,0,.66,z,2*w,.96,2*b,.045)
  }
  arch(0xa14b2a,1.14,.665,.084)
  arch(0x08a696,1.235,.546,.053)
  for(let i=-2;i<=2;i++)box(h,0x03897e,i*.18,.82,1.29,.014,1.17-.07*i*i,.018)
  ball(h,gold,.335,.8,1.32,.105)
  for(const [x,y,r] of [[0,2.47,.355],[-.985,1.14,.235],[.985,1.14,.235]]){
    ball(h,0x408db0,x,y,1.145,r,r,.07)
    loop(h,0xc3713a,x,y,1.201,r,.068)
    box(h,milk,x,y,1.245,1.87*r,.063,.06)
    box(h,milk,x,y,1.245,.063,1.87*r,.06)
  }
  box(h,0xda7841,0,.09,1.44,1.65,.2,.7,.08)
  box(h,0xffbe77,0,.211,1.32,1.44,.16,.43,.07)
  for(const dir of [-1,1]) {
    const fence=group(h,dir*1.84,0,.98)
    fence.rotation.y=dir*.34
    for(let i=0;i<3;i++)box(fence,milk,dir*i*.38,.39,0,.205,.8,.14,.07)
    for(const y of [.24,.54])box(fence,cream,dir*.37,y,-.07,1.19,.115,.12)
  }
  const chimney=h.localToWorld(V(.85,4,-.59))
  bake(h)
  return {h,chimney}
}
function orchard(p) {
  const tree=group(p,-3.15,0,.03)
  cyl(tree,wood,0,1.22,0,.285,.48,2.44)
  for(let i=0;i<5;i++)stick(tree,wood,[.07, .62,0],[.64*cos(i*1.26),.04,.64*sin(i*1.26)],.32,.135)
  for(const dir of [-1,1]) stick(tree,wood,[0,1.02,0],[dir*1.0,2.36,0],.27,.19)
  for(const [x,y,z,r,c] of [[0,2.85,-.34,1.61,0x259b43],[-1,2.45,0,1.07,0x43b834],[1,2.5,.04,1.03,0x4aba27],[-.68,3.41,0,1.13,0x84cf25],[.62,3.45,.04,1.02,0x79cd26],[0,2.7,.46,1.16,0x54bc26],[0,4,0,.73,0x9edb31]]){
    ball(tree,c,x,y,z,r,r*.95,r*.96)
  }
  for(const [x,y,z,a] of [[-1.66,3.07,.71,.83],[1.5,3.01,.81,-.85],[.68,2.15,1.32,.4],[-.56,2.22,1.36,-.65],[-.85,3.98,.92,.75],[.77,4,.91,-.85]]) {
    ball(tree,0xb6e837,x,y,z,.13,.29,.07).rotation.z=a
  }
  bake(tree)
  function apple(skin) {
    const a=new T.Group()
    for(const i of [-1,1])ball(a,skin,i*.117,0,0,.362,.436,.424).rotation.z=-i*.25
    ball(a,skin,0,-.04,.016,.45,.385,.436)
    stick(a,wood,[0,.27,0],[.055,.62,0],.043)
    ball(a,0x237e24,.19,.52,.025,.236,.11,.091).rotation.z=.49
    ball(a,0x94db26,.186,.563,.051,.194,.074,.082).rotation.z=.47
    ball(a,0xffc9a9,-.208,.235,.334,.078,.116,.036).rotation.z=-.52
    ball(a,milk,-.311,.125,.321,.036)
    return bake(a).children[0]
  }
  // 两种果皮共用模型，换题只切换几何体，不重新生成网格。
  const red=apple(0xff2132), yellow=apple(0xffbd00)
  const apples=[[-4.34,2.72,1.13],[-3.15,3.81,1.36],[-1.96,2.72,1.13]].map(([x,y,z])=>{
    const a=group(p,x,y,z)
    const mesh=red.clone()
    a.add(mesh)
    a.userData.setYellow=value=>{mesh.geometry=value?yellow.geometry:red.geometry}
    return a
  })
  return {tree,apples}
}
function teddy(p) {
  const bear=group(p,-.35,.06,1.42)
  const head=group(bear,0,1.63,0), body=group(bear)
  const fur=0xc97534,honey=0xf29943
  ball(body,fur,0,.73,0,.625,.714,.502)
  ball(body,0x159eae,0,.46,0,.646,.471,.547)
  box(body,0x14aebe,0,.74,.411,.78,.57,.21,.1)
  star(body,0,.75,.534,.151)
  const eyes=[],feet=[]
  for(const i of [-1,1]){
    const foot=group(bear,i*.4,.21,.26)
    ball(foot,fur,0,0,0,.276,.223,.31)
    ball(foot,0xffcf83,0,-.009,.252,.173,.13,.077)
    feet.push(bake(foot))
    box(body,0x159eae,.305*i,1,.4,.166,.54,.167).rotation.z=-i*.18
    ball(body,gold,.294*i,.93,.511,.076)
    ball(head,fur,i*.67,.54,0,.328,.336,.245)
    ball(head,0xffb17a,i*.67,.56,.159,.215,.218,.094)
    ball(head,0xff8f71,i*.54,-.136,.532,.132,.076,.065)
    const eye=group(bear,i*.34,1.704,.659)
    ball(eye,cocoa,0,0,0,.088,.112,.063)
    ball(eye,milk,-.018,.039,.05,.029)
    eyes.push(bake(eye))
  }
  ball(head,honey,0,0,0,.886,.78,.706)
  ball(head,0xffe3ab,0,-.156,.632,.376,.25,.131)
  ball(head,cocoa,0,-.051,.76,.113,.081,.064)
  tube(head,cocoa,[[-.124,-.168,.756],[0,-.236,.765],[.124,-.168,.756]],.022)
  ball(head,0xff7045,0,-.57,.319,.533,.134,.297)
  ball(head,0xf94621,.498,-.608,.267,.222,.105,.116).rotation.z=.45
  ball(body,fur,.588,.845,0,.198,.361,.21).rotation.z=.32
  const arm=group(bear,-.526,1,.06)
  ball(arm,honey,-.258,0,.046,.376,.192,.196)
  ball(arm,0xffdb99,-.47,0,.195,.106,.108,.06)
  bake(body);bake(head);bake(arm)
  return {bear,eyes,arm,feet}
}
export function makeCrown(bear) {
  const crown=group(bear,0,2.4,.11)
  crown.rotation.x=-.19
  const profile=new T.Shape()
  profile.moveTo(-.31,-.09)
  for(const [x,y] of [[-.42,.31],[-.17,.15],[0,.43],[.17,.15],[.42,.31],[.31,-.09]]) profile.lineTo(x,y)
  profile.closePath()
  shape(crown,new T.ExtrudeGeometry(profile,{depth:.11,bevelSize:.03,bevelThickness:.03,bevelSegments:2}),gold,0,0,0)
  box(crown,0xff9213,0,-.061,.064,.724,.099,.23)
  for(const k of [-1,0,1])ball(crown,milk,k*.42,k?.32:.45,.068,.061)
  star(crown,0,.112,.165,.119,0xff4060)
  return bake(crown)
}
function basket(p){
  const b=group(p,-1.8,0,1.96)
  cyl(b,0x924326,0,.27,0,.56,.39,.55)
  for(let i=0;i<4;i++)cyl(b,i%2?0xf19634:0xffb844,0,.092+.128*i,0,.453+.043*i,.417+.043*i,.122)
  loop(b,wood,0,.539,0,.573,.047).rotation.x=pi/2
  tube(b,0xc66820,[[-.55,.5,0],[-.43,.92,0],[0,1.1,0],[.43,.92,0],[.55,.5,0]],.047)
  return bake(b)
}
function jetty(p) {
  const pier=group(p,.67,-.34,3.64)
  pier.rotation.y=.31
  for(let i=0;i<8;i++)box(pier,i%2?0xed9141:0xffab52,0,0,i*.382,1.71+.068*sin(i*15),.165,.358,.055)
  for(const k of [-1,1])for(let i=0;i<3;i++){
    const x=.887*k,z=i*1.19+.157
    cyl(pier,wood,x,-.058,z,.132,.151,.826)
    cyl(pier,0xffc579,x,.36,z,.139,.139,.061)
    for(let j=0;j<2;j++)loop(pier,cream,x,.193+j*.064,z,.138,.036).rotation.x=pi/2
  }
}
function sailboat(scene) {
  const boat=group(scene,5.31,0,3.9)
  boat.rotation.y=-.42
  ball(boat,0xfe432d,0,.181,0,1.08,.325,.45)
  ball(boat,milk,0,.317,0,1.11,.25,.457)
  ball(boat,0xff9237,0,.457,0,1.064,.16,.435)
  for(let i=-1;i<=1;i++)ball(boat,0x17799e,i*.34,.276,.431,.073)
  cyl(boat,wood,0,1.31,0,.033,.04,1.98)
  function sail(c,a,b,d){
    const s=new T.Shape()
    s.moveTo(...a);s.lineTo(...b);s.lineTo(...d);s.closePath()
    shape(boat,new T.ExtrudeGeometry(s,{depth:.054,bevelSize:.014,bevelThickness:.021}),c,0,0,0)
  }
  sail(0xffba19,[.084,.753],[.084,2.003],[.85,.753])
  sail(milk,[-.109,.751],[-.109,1.925],[-.874,.751])
  sail(coral,[0,2.32],[0,2.066],[-.524,2.21])
  loop(boat,coral,.16,.395,.449,.16,.061)
  return bake(boat)
}
function lighthouse(scene) {
  const tower=group(scene,6.65,0,-3.25)
  tower.rotation.y=-.35
  loop(tower,0xe6fff9,0,-.104,0,.84,.053).rotation.x=pi/2
  ball(tower,0x7393ac,0,-.067,0,.83,.35,.75)
  for(const [x,z,r] of [[-.58,.35,.34],[.48,.48,.25],[.74,.18,.19]]) {
    ball(tower,0x9fb5bd,x,-.02,z,r,r*.75,r)
  }
  cyl(tower,0x186389,0,.29,0,.515,.55,.23)
  for(let i=0;i<4;i++){
    cyl(tower,i%2?coral:milk,0,.593+.387*i,0,.418-.04*i,.458-.04*i,.387)
  }
  ball(tower,0x186389,0,.62,.415,.128,.154,.054)
  loop(tower,gold,0,.62,.45,.138,.025)
  cyl(tower,0x186389,0,1.99,0,.475,.402,.14)
  cyl(tower,0xffdf68,0,2.25,0,.31,.315,.43)
  for(let i=0;i<6;i++){
    const a=tau*i/6
    cyl(tower,0x186389,.31*cos(a),2.25,.31*sin(a),.025,.025,.47,8)
  }
  cyl(tower,coral,0,2.61,0,.075,.462,.328)
  ball(tower,gold,0,2.82,0,.105)
  bake(tower)
}
function duck(scene,x,z,s) {
  const d=group(scene,x,0,z)
  d.scale.setScalar(s)
  ball(d,gold,0,.192,0,.388,.239,.252)
  ball(d,0xffd628,.203,.467,0,.249,.251,.231)
  ball(d,0xff7525,.441,.435,.038,.144,.061,.135)
  ball(d,cocoa,.295,.507,.188,.047)
  ball(d,milk,.306,.525,.226,.014)
  ball(d,0xff9774,.249,.43,.213,.063,.036,.024)
  ball(d,0xffe74c,-.118,.198,.182,.205,.136,.104)
  ball(d,0xffd628,-.326,.294,0,.125,.08,.123).rotation.z=-.52
  return bake(d)
}
export function makeBuoy(scene,kind) {
  const b=group(scene)
  const color={heart:0xff1838,star:0xffc600,circle:0x0369ee,triangle:0x14bd62,square:0x963eff,oval:0xff761c}[kind]
  cyl(b,color,0,.13,0,.56,.49,.23)
  cyl(b,milk,0,.25,0,.525,.553,.1)
  cyl(b,color,0,.321,0,.455,.528,.06)
  cyl(b,0x235789,0,.55,0,.066,.081,.49)
  const badge=group(b,0,1,0)
  badge.rotation.x=-.45
  if(kind==='circle') {
    loop(badge,color,0,0,0,.466,.144)
  } else if(kind==='square') {
    box(badge,color,0,0,0,1.01,1.01,.22,.095)
  } else if(kind==='oval') {
    ball(badge,color,0,0,0,.649,.388,.13)
  } else if(kind==='triangle') {
    const path=new T.Shape()
    path.moveTo(0,.54)
    path.lineTo(-.54,-.39)
    path.lineTo(.54,-.39)
    path.closePath()
    shape(badge,new T.ExtrudeGeometry(path,{depth:.095,bevelSize:.056,bevelThickness:.074,bevelSegments:3}),color,0,0,0)
  } else if(kind==='star') {
    star(badge,0,0,0,.564,color)
  } else {
    const path=new T.Shape()
    path.moveTo(0,-.49)
    path.bezierCurveTo(.14,-.4,.532,-.078,.532,.19)
    path.bezierCurveTo(.532,.532,.178,.553,0,.297)
    path.bezierCurveTo(-.178,.553,-.532,.532,-.532,.19)
    path.bezierCurveTo(-.532,-.078,-.14,-.4,0,-.49)
    path.closePath()
    shape(badge,new T.ExtrudeGeometry(path,{depth:.09,bevelSize:.072,bevelThickness:.076,bevelSegments:3}),color,0,0,0)
    ball(badge,0xffcad1,-.313,.324,.157,.101,.047,.025).rotation.z=.45
  }
  return bake(b)
}
export function buildWorld(scene) {
  const land=group(scene,0,.718,0)
  coast(land,0xffce79,[[6.55,4.78,-.82],[6.56,4.75,-.644],[6.46,4.66,-.51],[6.19,4.41,-.377],[5.65,3.93,-.31],[0,0,-.31]])
  coast(land,0x9cdb37,[[5.79,4.01,-.43],[5.96,4.14,-.32],[5.9,4.11,-.21],[5.69,3.96,-.068],[5.31,3.66,0],[0,0,0]])
  const foam=coast(scene,0xeaffea,[[6.94,5.13,-.094],[6.91,5.1,-.019],[6.45,4.66,-.013]])
  foam.material=new T.MeshBasicMaterial({color:0xecfff5})
  const shelf=coast(scene,0x55e5df,[[7.34,5.53,-.152],[7.33,5.51,-.126],[6.57,4.76,-.122]])
  shelf.material=new T.MeshBasicMaterial({color:0x9df9e1,transparent:true,opacity:.56})
  const yard=group(land)
  garden(yard);jetty(yard);bake(yard)
  const {tree,apples}=orchard(land)
  const {h,chimney}=makeHouse(land)
  const {bear,eyes,arm,feet}=teddy(land)
  const bin=basket(land)
  lighthouse(scene)
  const boat=sailboat(scene)
  const ducks=[duck(scene,-5.43,3.91,1.16),duck(scene,-6.26,3.81,.71),duck(scene,-6.89,3.54,.56)]
  const reward=star(land,2.14,1.41,.18,.317)
  reward.rotation.y=-.32
  const smoke=[0,1,2].map(()=>ball(scene,milk,0,0,0,.21))
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d')
  const grad=ctx.createRadialGradient(32,32,0,32,32,32)
  grad.addColorStop(0,'rgba(0,0,0,.57)');grad.addColorStop(1,'rgba(0,0,0,0)')
  ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
  const smat=new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(canvas),depthWrite:false,color:0x302432,opacity:.64})
  function shadow(o,size,level=.777) {
    const shade=add(scene,new T.Mesh(new T.PlaneGeometry(size,size*.69),smat),o.position.x,level,o.position.z)
    shade.rotation.x=-pi/2
    return shade
  }
  const bearShade=shadow(bear,2.37)
  for(const args of [[bin,1.87,.77],[tree,4.56,.78],[h,5,.776]]){
    shadow(...args)
  }
  const movingShades=[boat,...ducks].map(o=>[o,shadow(o,o===boat?2.82:1.24,.012)])
  return {land,tree,apples,bear,bin,boat,house:h,reward,shadow,animate(t,wave,sail,stride=0){
    for (const [i,foot] of feet.entries()) {
      const step = stride * (i ? 1 : -1)
      foot.position.z=.26+.15*step
      foot.position.y=.21+.105*Math.max(0,step)
      foot.rotation.x=-.26*step
    }
    bearShade.position.x=bear.position.x
    bearShade.position.z=bear.position.z
    foam.scale.setScalar(1+.008*sin(1.8*t))
    boat.position.y=.06*sin(t*2)+sail*.22
    boat.rotation.z=.068*sin(t*1.8)+sail*.22
    ducks.forEach((d,i)=>{
      d.position.y=.053*sin(2.7*t+i)
      d.rotation.z=.085*cos(2.7*t+i)+sail*.35
      if(!d.userData.inLine)d.position.x=[-5.43,-6.26,-6.89][i]+.27*sin(.71*t+i*.3)
    })
    for(const [o,shade] of movingShades) {
      shade.position.x=o.position.x
      shade.position.z=o.position.z
      shade.scale.copy(o.scale)
    }
    bear.scale.y=1+.018*sin(t*2.83)
    bear.position.y=.062+wave*.17
    arm.rotation.z=-.22-.18*sin(t*2)-wave*(.82+.38*sin(t*15))
    eyes.forEach(e=>e.scale.y=1-.95*Math.pow(Math.max(0,cos(1.67*t)),140))
    smoke.forEach((o,i)=>{
      const u=(t*.36+i/3)%1
      o.position.copy(chimney).add(V(.55*u*u,u*1.37,0))
      o.scale.setScalar(Math.sin(pi*u)*(.126+.108*u))
    })
  },ducks}
}

// Group the face, body and tail separately so a greeting can move each rigid piece.
function littleFriend(w,fox) {
  const friend=fox?group(w.land,2.45,.04,2.22):group(w.land,-3.62,.025,1.37)
  const fur=fox?0xff7716:0xfff4de, accent=fox?0x0687da:0xe63272
  const body=group(friend),head=group(friend,0,fox?1.16:1.13,0),tail=group(friend,0,.33,-.18)
  const shade=w.shadow(friend,1.72)
  friend.rotation.y=fox?-.19:.16
  head.rotation.x=-.27
  ball(body,accent,0,.48,0,.407,.411,.341)
  ball(body,fox?0xffcd32:0xff80a3,0,.769,0,.422,.123,.373)
  ball(body,fox?milk:gold,0,.618,.346,.109,.111,.07)
  ball(head,fur,0,0,0,.62,.498,.478)
  for(const k of [-1,1]) {
    ball(body,fur,k*.254,.141,.119,.186,.165,.226)
    ball(body,fur,k*.397,.538,.111,.13,.216,.132).rotation.z=k*.53
    const ear=group(head,.392*k,.331,-.043)
    ear.rotation.z=-k*.31
    // Tapered, domed ear tips catch the light like soft clay.
    const height=fox?.47:.397
    const profile=[[0,-.1],[.223,-.06],[.236,.018],[.204,.13],[.093,height-.054],[.05,height-.012],[0,height]]
    const geo=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),14)
    shape(ear,geo,fur,0,0,0).scale.z=.72
    shape(ear,geo,fox?0x90352a:0xff969d,0,.035,.087).scale.set(.61,.68,.43)
    if(fox) {
      ball(head,milk,k*.279,-.156,.267,.333,.209,.187).rotation.z=k*.28
      ball(head,cream,k*.125,.204,.399,.052,.087,.04).rotation.z=k*.54
    }else{
      for(const j of [-1,1]) {
        stick(head,0xb55f46,[k*.405,-.113,.344],[k*.675,-.107+.068*j,.292],.016,.012)
      }
    }
    ball(head,cocoa,k*.239,.019,.443,.068,.087,.048)
    ball(head,milk,k*.239-.017,.05,.486,.022)
    ball(head,0xff8991,k*.36,-.111,fox?.442:.368,.095,.05,.034)
    tube(head,cocoa,[[0,-.117,.502],[k*.059,-.167,.496],[k*.125,-.128,.481]],.015)
  }
  ball(head,fox?cocoa:0xf06475,0,-.079,.48,.077,.055,.041)
  if(fox) {
    ball(tail,fur,.56,.147,0,.394,.259,.22).rotation.z=.6
    ball(tail,cream,.818,.372,0,.223,.149,.165).rotation.z=1.03
  }else{
    for(const k of [-1,0,1])ball(head,0xffb160,k*.127,.357,.29,.044,.114,.048).rotation.x=-.69
    for(const k of [-1,1])ball(head,accent,-.404+k*.112,.316+k*.031,.273,.127,.112,.081)
    ball(head,gold,-.404,.316,.342,.078)
    tube(tail,fur,[[-.215,-.06,0],[-.597,.021,0],[-.71,.255,0],[-.66,.4,0]],.079)
    ball(tail,0xffac4b,-.66,.4,0,.085)
  }
  bake(body);bake(head);bake(tail)
  const y=friend.position.y
  function animate(t,active) {
    const hop=active?Math.abs(sin(t*7)):0
    friend.position.y=y+.175*hop
    shade.scale.setScalar(1-.16*hop)
    head.rotation.z=active?.156*sin(t*7):.044*sin(t*2.06)
    head.position.y=(fox?1.16:1.13)+.015*sin(t*3)
    tail.rotation.z=(active?.22:.1)*sin(t*(active?9:3.15))
  }
  return {friend,animate}
}

export function addFriends(w) {
  const cat=littleFriend(w,false),fox=littleFriend(w,true)
  const flowers=group(w.land),flags=group(w.house,0,0,1.63)
  const balloons=group(w.land,4.72,.74,.49)
  for(const [x,z,s,c] of [[.83,.48,1.33,0xff4c89],[1.18,.7,.97,milk],[3.25,.95,1.53,0xff4482],[3.73,.87,1.25,0xffdb2d],[3.51,1.24,1.04,milk]]){
    stick(flowers,0x1a9c39,[x,0,z],[x,.46*s,z],.037)
    for(const k of [-1,1])ball(flowers,0x2eb950,x+k*.105,.154,z,.157,.076,.085).rotation.z=.56*k
    flower(flowers,x,z,s,c,.46*s)
  }
  const line=x=>2.084+.105*x*x
  tube(flags,cream,[-1.46,-.73,0,.73,1.46].map(x=>[x,line(x),0]),.028)
  const pennant=new T.Shape()
  pennant.moveTo(-.16,0);pennant.lineTo(.16,0);pennant.lineTo(0,-.32);pennant.closePath()
  const banner=new T.ExtrudeGeometry(pennant,{depth:.037,bevelSize:.018,bevelThickness:.018,bevelSegments:2})
  const colors=[0xff3e58,0xffbc0e,0x00bb94,0x168cec,0xc25ce4,0xff4f65,0xffbc0e]
  colors.forEach((color,i)=>{
    const x=(i-3)*.39
    shape(flags,banner,color,x,line(x),0).rotation.z=Math.atan(.21*x)
  })
  for(const [x,y,z,c] of [[-.377,1.63,0,0xff385d],[.35,1.52,0,0x08b8fd],[.026,2.17,.1,0xffbd07]]) {
    const balloon=group(balloons,x,y,z)
    balloon.rotation.z=-x*.45
    ball(balloon,c,0,0,0,.362,.445,.345)
    ball(balloon,0xfffbdf,-.107,.213,.277,.048,.086,.025).rotation.z=-.442
    cyl(balloon,c,0,-.463,0,.029,.086,.107,10)
    tube(balloons,milk,[[0,0,0],[.71*x,.48,z*.5],[.8*x,y-.464,z]],.014)
  }
  const decorations=[flowers,flags,balloons].map(bake)
  return {cat:cat.friend,fox:fox.friend,decorations,animate(t,active){
    cat.animate(t,active==='cat')
    fox.animate(t,active==='fox')
    balloons.rotation.z=.059*sin(1.8*t)
  }}
}

export { group, shape, box, cyl, stick, tube, loop, coast, star, bake }
