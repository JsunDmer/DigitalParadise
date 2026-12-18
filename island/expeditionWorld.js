import * as T from 'three'
import {group,shape,box,cyl,stick,tube,loop,coast,star,bake} from './scene.js'

const {sin,cos,PI}=Math
const ivory=0xfff8e5, gold=0xffc323, cocoa=0x482333, rose=0xff7488
const spheres=[[8,6],[12,8],[22,14]].map(([a,b])=>new T.SphereGeometry(1,a,b))
function oval(p,c,x,y,z,w,h=w,d=w) {
  const r=Math.max(w,h,d)
  const mesh=shape(p,spheres[r<.14?0:r<.6?1:2],c,x,y,z)
  mesh.scale.set(w,h,d)
  return mesh
}

function ground(p,stage) {
  const [rim,shore,field]={
    2:[0xecffe0,0xffc463,0x9cdf4e],
    3:[0xe0ffff,0xf8a856,0xffdf99],
    4:[0x77ceff,0x6344cf,0x7877eb]
  }[stage]
  coast(p,rim,[[6.91,5.42,-.16],[6.86,5.4,-.11],[6.39,4.95,-.1]])
  coast(p,shore,[[6.65,5.16,-.17],[6.57,5.08,-.09],[6.13,4.74,-.04],[0,0,-.04]])
  coast(p,field,[[6.29,4.85,-.08],[6.22,4.8,-.015],[5.97,4.58,0],[0,0,0]])
  // 交互区留在前排；碎石和花纹只沿靠海的边缘布置。
  for(let i=0;i<22;i++) {
    const a=i*.141,r=.057+.052*(1+cos(i*47))
    oval(p,i%3?shore:rim,6.08*cos(a),-.015,4.71*sin(a),r,.048,r*.7)
  }
}

function smile(p,z=0) {
  const eyes=group(p,0,.09,z)
  const cheeks=group(p)
  for(const side of [-1,1]) {
    oval(eyes,cocoa,.31*side,0,-.039,.094,.128,.068)
    oval(eyes,ivory,.31*side-.02,.036,.018,.031)
    oval(cheeks,rose,.483*side,-.076,z-.111,.133,.076,.063)
  }
  tube(cheeks,cocoa,[[-.121,-.033,z],[0,-.103,z+.021],[.121,-.033,z]],.025)
  bake(cheeks)
  bake(eyes)
  return t=>{eyes.scale.y=1-.95*Math.max(0,cos(t*1.7))**160}
}

function blossom(p,x,y,z,r,color) {
  const flower=group(p,x,y,z)
  flower.rotation.x=-.58
  for(let i=0;i<6;i++) {
    const a=i*PI/3
    oval(flower,color,r*.57*cos(a),r*.57*sin(a),0,r*.44,r*.33,r*.22).rotation.z=a
  }
  oval(flower,gold,0,0,.1*r,.38*r,.38*r,.33*r)
}

function honeyTree(p) {
  const tree=group(p,-4.3,0,-1.83)
  cyl(tree,0xae5225,0,1.2,0,.22,.415,2.5)
  stick(tree,0xae5225,[0,1.27,0],[1.65,2.75,0],.235,.114)
  for(const [x,y,z,r,c] of [[-.73,2.57,0,.99,0xe75777],[.83,2.99,-.14,1.03,0xfb6881],[0,3.39,-.29,1.16,0xff95aa],[0,2.89,.4,1,0xff8c89]]) {
    oval(tree,c,x,y,z,r,.84*r,r*.85)
  }
  for(const [x,y,z,r] of [[-.54,3.15,1.14,.216],[-.13,3.38,1.11,.161],[.47,2.92,1.213,.193],[.719,3.23,1.025,.138]]){
    blossom(tree,x,y,z,r,ivory)
  }
  stick(tree,0x83361b,[1.44,2.61,.11],[1.44,2.01,.11],.045)
  for(let i=-2;i<=2;i++) {
    const r=.63-.076*i*i
    oval(tree,i%2?0xf99614:gold,1.44,1.55+i*.204,.14,r,.212,r)
  }
  oval(tree,cocoa,1.44,1.52,.759,.19,.183,.053)
  loop(tree,0xd57314,1.44,1.52,.756,.2,.056)
}

function mushroom(p) {
  const h=group(p,3.77,0,-1.69)
  h.rotation.y=-.28
  cyl(h,0xffdfa0,0,1,0,1.02,1.24,2,36)
  oval(h,ivory,0,1.96,0,1.73,.4,1.71)
  oval(h,0xff3a46,0,2.4,0,1.83,1.19,1.83)
  for(let i=0;i<11;i++){
    const a=i*2*PI/11
    const dot=group(h,0,2.4,0)
    dot.rotation.y=a
    const lift=i%2?.74:.33
    oval(dot,ivory,0,1.18*sin(lift),1.82*cos(lift),.25,.24,.056).rotation.x=-lift-.1
  }
  oval(h,ivory,0,3.55,0,.48,.074,.48)
  for(const [c,r,z] of [[0xbc6533,.523,1.13],[0x098f94,.431,1.21]]) {
    box(h,c,0,.44,z,2*r,.91,.17)
    oval(h,c,0,.86,z,r,r,.091)
  }
  oval(h,gold,.252,.6,1.326,.094)
  blossom(h,0,.94,1.32,.205,ivory)
  for(const i of [-1,1]) {
    const window=group(h,0,.99,0)
    window.rotation.y=i*.946
    oval(window,0x04869e,0,0,1.14,.328,.328,.086)
    loop(window,0xc77b34,0,0,1.204,.326,.067)
    for(const k of [0,1])box(window,ivory,0,0,1.237,.063,.58,.073).rotation.z=k*PI/2
  }
  box(h,0xd37f47,0,.055,1.53,1.59,.17,.52)
  box(h,0xffae5d,0,.172,1.43,1.33,.137,.32)
}

function valley(land,root) {
  honeyTree(land)
  mushroom(land)
  for(const [x,z,r] of [[-5.14,-.35,.89],[-3.79,-.53,.74],[-1.86,-2.85,.86],[1.69,-3.12,1.25],[5.16,-.4,.81]]) {
    for(let k=-1;k<2;k++)oval(land,[0x439e5f,0x66be32,0x81cb2d][k+1],x+.45*k,r*.24,z,.53*r,r*(.76-.35*k*k),.48*r)
  }
  for(const side of [-1,1])for(let i=0;i<5;i++) {
    const x=side*(2.3+i*.76),z=-.53+.59*sin(i*3.68),r=.27+.1*cos(i*7.6)
    if(side===1&&(i===1||i===2))continue
    stick(land,0x489630,[x,0,z],[x,.22+r,z],.039)
    for(const k of [-1,1])oval(land,0x2caa50,x+k*.132,.18,z,.177,.072,.079).rotation.z=.64*k
    blossom(land,x,r+.22,z,r,[ivory,0xff5079,0xff912f][i%3])
  }

  const bee=group(root,0,1.56,-1.83)
  const body=group(bee)
  for(const i of [-1,0,1])oval(body,i?gold:cocoa,0,-.47+.204*i,0,.493-.045*i*i,.29,.456)
  oval(body,0xffcf28,0,.363,0,.823,.723,.67)
  for(const side of [-1,1]) {
    oval(body,cocoa,side*.288,-.908,.063,.16,.15,.17)
    oval(body,cocoa,side*.472,-.286,.202,.147,.261,.145).rotation.z=-side*.85
    tube(body,cocoa,[[side*.246,.89,0],[side*.343,1.214,0],[side*.529,1.349,0]],.038)
    oval(body,cocoa,side*.548,1.361,0,.121)
  }
  blossom(body,-.543,.818,.353,.229,ivory)
  bake(body)
  const wings=[-1,1].map(k=>{
    const wing=group(bee,k*.32,-.26,-.21)
    oval(wing,0xaff4ff,k*.559,.36,0,.703,.317,.103).rotation.z=k*.64
    oval(wing,ivory,k*.605,.396,.034,.59,.258,.095).rotation.z=k*.64
    oval(wing,0xb8f8ff,k*.435,-.13,0,.451,.214,.087).rotation.z=-k*.19
    return bake(wing)
  })
  const blink=smile(group(bee,0,.363,0),.67)
  return t=>{
    bee.position.y=1.56+.106*sin(2.61*t)
    bee.rotation.set(-.27,.121*sin(1.72*t),.069*sin(2.27*t))
    wings[0].rotation.y=.65*sin(19*t)
    wings[1].rotation.y=-wings[0].rotation.y
    blink(t)
  }
}

function palm(p,x,z,s,angle) {
  const tree=group(p,x,0,z)
  tree.scale.setScalar(s)
  tree.rotation.z=angle
  for(let i=0;i<9;i++)cyl(tree,i%2?0xb55328:0xde7837,0,.16+.3*i,0,.17,.226,.34,12)
  for(let i=0;i<8;i++){
    const leaf=group(tree,0,2.7,0)
    leaf.rotation.y=i*PI/4
    const tint=[0x0dbe7a,0x159249,0x67d541][i%3]
    const h=i%2?.42:.13
    oval(leaf,tint,.58,h,0,.85,.177,.381).rotation.z=h*.84
    oval(leaf,tint,1.252,h-.183,0,.62,.118,.266).rotation.z=-.704
  }
  for(const k of [-1,0,1])oval(tree,0x88422b,k*.303,2.44+.161*k*k,.29,.239,.268,.229)
}

function coral(p,x,z,r,tint) {
  const branch=group(p,x,0,z)
  branch.scale.setScalar(r)
  branch.rotation.x=-.23
  function arm(path) {
    tube(branch,tint,path,.134)
    oval(branch,tint,...path[path.length-1],.139)
  }
  arm([[0,0,0],[.09,.78,0],[.03,1.49,0]])
  arm([[.05,.57,0],[-.5,.76,-.06],[-.549,1.22,.05]])
  arm([[.04,.39,0],[.568,.536,.03],[.621,.973,-.03]])
  arm([[.036,.943,0],[.332,1.144,0],[.37,1.478,.046]])
  arm([[-.516,.926,0],[-.819,1.113,0],[-.839,1.277,0]])
  for(const k of [-1,1])oval(branch,0x0cc0a5,k*.379,.241,.13,.166,.532,.136).rotation.z=-k*.821
}

function treasure(p) {
  const chest=group(p,3.65,.1,-1.63)
  chest.rotation.y=-.371
  const lid=group(chest,0,1.11,-.767)
  lid.rotation.x=-1.02
  for(const [base,y,h] of [[chest,.545,1.12],[lid,.28,.56]]){
    box(base,0x904122,0,y,0,2.55,h,1.56,.153)
    box(base,0xc45c1e,0,y,0,2.46,h*.78,1.63,.076)
    for(const k of [-1,1])box(base,gold,.884*k,y,0,.157,h+.038,1.686,.072)
  }
  box(lid,0x784431,0,-.027,0,2.16,.097,1.218)
  box(chest,gold,0,1.04,0,2.68,.158,1.775)
  box(chest,gold,0,.82,.906,.5,.58,.124)
  oval(chest,cocoa,0,.901,.978,.087)
  cyl(chest,cocoa,0,.796,.986,.033,.069,.169)
  oval(chest,0xffad03,0,1.156,0,1.235,.416,.789)
  for(let i=0;i<11;i++) {
    const a=i*2*PI/11
    cyl(chest,i%2?0xffe65f:gold,.97*cos(a),1.366,.59*sin(a),.219,.219,.102,14).rotation.x=sin(i*5)*.621
  }
  for(const [x,z,c] of [[-.53,.12,0x2efbda],[.052,.424,0xfe3360],[.51,-.18,0x4ccbff]]) {
    shape(chest,new T.OctahedronGeometry(.34),c,x,1.632,z).rotation.set(.388,.115,x)
  }
  for(let i=0;i<9;i++)oval(chest,ivory,.467+.099*i,1.52-.015*i*i,.492+.102*i,.09)
}

function bay(land,root) {
  palm(land,-4.01,-1.89,1.129,.15)
  palm(land,-3.61,-2.26,.776,-.414)
  treasure(land)
  for(const [x,z,s,c] of [[-5.175,-.5,1.049,0xff5067],[-3.13,-.631,.718,0xa855df],[2.54,-2.93,.87,0xff5067],[4.974,-2.47,1.512,0xff566e],[5.14,-.38,.72,0xea39a6]]){
    coral(land,x,z,s,c)
    oval(land,0xc185a0,x,.102,z+.218,.407,.252,.28)
  }
  for(const k of [-1,1]) {
    const shell=group(land,k*3.784,.1,-.074)
    shell.rotation.set(-.673,k*.38,-k*.111)
    for(let i=-3;i<=3;i++) {
      const a=i*.312
      oval(shell,i%2?ivory:0xffc9c2,.31*sin(a),.31*cos(a),0,.153,.37,.1).rotation.z=-a
    }
    star(land,4.72*k,.096,.4,.277,0xfc6e28).rotation.x=-1.397
    for(let i=0;i<10;i++)oval(land,i%2?ivory:0xec9963,k*(2.18+.413*i),.012,.457+.26*sin(i*12.08),.073,.031,.056)
  }

  const crab=group(root,0,0,-2.094)
  crab.scale.setScalar(1.117)
  const orange=0xff5026,red=0xe43215
  const body=group(crab)
  oval(body,orange,0,.929,0,1.063,.797,.762)
  oval(body,0xffc17a,0,.71,.311,.861,.52,.473)
  for(const k of [-1,1])for(let i=-1;i<=1;i++) {
    const leg=group(body,k*.543,.62,.163)
    leg.rotation.y=i*k*.914
    stick(leg,red,[0,0,0],[k*.464,-.117,0],.11,.16)
    oval(leg,orange,k*.607,-.304,0,.156,.347,.154).rotation.z=k*.623
  }
  bake(body)
  const eyes=group(crab,0,1.646,.294)
  for(const k of [-1,1]) {
    oval(eyes,ivory,k*.401,0,0,.295,.336,.254)
    oval(eyes,cocoa,k*.401,.047,.239,.149,.167,.108)
    oval(eyes,ivory,k*.401-.037,.119,.319,.053)
    oval(eyes,rose,k*.531,-.426,.339,.173,.089,.09)
  }
  tube(eyes,cocoa,[[-.18,-.309,.394],[0,-.404,.422],[.18,-.309,.394]],.033)
  bake(eyes)
  const arms=[-1,1].map(k=>{
    const arm=group(crab,k*.817,.942,0)
    stick(arm,orange,[0,0,0],[k*.564,.481,0],.11,.161)
    const claw=group(arm,k*.659,.548,.073)
    claw.rotation.z=k*.12
    oval(claw,red,0,0,0,.383,.389,.334)
    for(const side of [-1,1])oval(claw,orange,side*.209,.26,0,.179,.343,.228).rotation.z=-side*.426
    return bake(arm)
  })
  return t=>{
    crab.rotation.y=.115*sin(1.959*t)
    eyes.position.y=1.646+.038*sin(2.78*t)
    arms[0].rotation.z=-.171-.145*sin(3.1*t)
    arms[1].rotation.z=.171+.173*cos(3.1*t)
  }
}

function cloud(p,x,y,z,s) {
  const mist=group(p,x,y,z)
  mist.scale.setScalar(s)
  oval(mist,0xc1d9ff,0,.098,0,1.25,.33,.67)
  for(const k of [-1,0,1])oval(mist,0xeef7ff,k*.577,.249,0,.588,.728-.28*k*k,.612)
}

function moon(p) {
  const crescent=new T.Shape()
  crescent.moveTo(.51,1.035)
  crescent.bezierCurveTo(-.279,.684,-.221,-.661,1.021,-.557)
  crescent.bezierCurveTo(.365,-1.635,-1.222,-1.071,-1.205,.025)
  crescent.bezierCurveTo(-1.178,.911,-.371,1.46,.51,1.035)
  const geo=new T.ExtrudeGeometry(crescent,{depth:.176,bevelSize:.096,bevelThickness:.1,bevelSegments:3})
  const lunar=group(p,-3.836,2.803,-1.806)
  lunar.rotation.x=-.387
  shape(lunar,geo,0xffdb50,0,0,0)
  star(lunar,.651,.443,.101,.297,0xffed87)
  cloud(p,-4.696,.763,-1.372,1.319)
  cloud(p,-3.01,.367,-1.121,.858)
}

function castle(p) {
  const walls=group(p,3.71,0,-1.978)
  walls.rotation.y=-.229
  for(const i of [-1,0,1]) {
    const high=i===0
    const turret=group(walls,i*1.131,0,high?-.198:0)
    const r=high?.81:.515, h=high?2.64:1.728
    cyl(turret,high?0xeee2ff:0xc2c9ff,0,h/2,0,r,r+.096,h)
    cyl(turret,0x935ed5,0,.178,0,r+.151,r+.173,.374)
    cyl(turret,0xb082ff,0,h-.121,0,r+.094,r,.218)
    cyl(turret,gold,0,h+.024,0,r+.128,r+.112,.134)
    cyl(turret,high?0x9647ee:0x4945d6,0,h+r*.863,0,.053,r+.177,r*1.562)
    oval(turret,gold,0,h+r*1.637,0,.129)
    if(high)star(turret,0,h+r*1.637+.13,.046,.256)
    for(const [c,w,z] of [[0x6445af,.181,r],[0xffe276,.116,r+.053]]) {
      oval(turret,c,0,h-.644,z,w,w*1.632,.065)
    }
  }
  for(const [c,w,z] of [[0xac6bc3,.66,.738],[0x6a36b6,.515,.841],[0xffbd30,.373,.945]]) {
    oval(walls,c,0,.708,z,w,w,.11)
    box(walls,c,0,.359,z,w*2,.739,.196)
  }
  for(let i=0;i<3;i++)box(walls,0xf8d5ff,0,.29-i*.104,1.047+i*.202,1.27+i*.235,.165,.338)
  star(walls,0,.741,1.053,.156,ivory)
  for(const k of [-1,1])cloud(walls,1.659*k,.032,.806,.619)
}

function city(land,root) {
  moon(land)
  castle(land)
  for(const side of [-1,1]) {
    for(const [d,y,z] of [[5.44,2.752,-1.73],[2.186,2.957,-2.17],[5.879,1.49,-1.12]]) {
      const shine=group(land,side*d,y,z)
      shine.rotation.x=-.43
      for(const k of [0,1])oval(shine,0xffedaa,0,0,0,.055,.255,.063).rotation.z=k*PI/2
    }
    for(let i=0;i<3;i++) {
      const shard=shape(land,new T.OctahedronGeometry(.304),[0x49c6fa,0xfb80c9,0xa7b2ff][i],side*(4.6+i*.355),.348,.194)
      shard.scale.y=i===1?2.381:1.576
      shard.rotation.z=(1-i)*.329
    }
  }
  for(let i=0;i<19;i++) {
    const a=i*2*PI/19
    if(sin(a)>.2&&sin(a)<.79)continue
    cloud(land,6.26*cos(a),-.289,4.923*sin(a),.54+.186*cos(a*6))
  }

  const friend=group(root,0,1.547,-1.563)
  const body=group(friend)
  const starfish=star(body,0,0,0,1.121,0xffb21a)
  starfish.scale.z=1.466
  oval(body,0xffdb39,0,0,.235,.748,.706,.395)
  for(const k of [-1,1]) {
    oval(body,0xff9903,k*.359,-.817,.021,.222,.149,.185)
    for(let i=0;i<3;i++)oval(body,ivory,k*(1.04+.093*i),.063-i*.151,-.054,.458-.024*i,.128,.125).rotation.z=k*(.64-.191*i)
  }
  bake(body)
  const face=group(friend)
  face.scale.setScalar(.933)
  const blink=smile(face,.662)
  return t=>{
    friend.position.y=1.547+.17*sin(t*1.97)
    friend.rotation.set(-.332,.121*sin(t*1.443),.107*cos(t*2))
    blink(t)
  }
}

export function createExpeditionWorld(stage) {
  if(![2,3,4].includes(stage))throw new RangeError('未知的小岛阶段 '+stage)
  const root=new T.Group()
  const land=group(root)
  ground(land,stage)
  const update=[valley,bay,city][stage-2](land,root)
  // 地面、建筑和装饰合并渲染。角色只有活动部位保留独立网格。
  bake(land)
  update(0)
  return {root,update}
}
