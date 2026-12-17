import * as T from 'three'
import {makeBuoy} from './scene.js'
import lines from './voice/lines.json'

const anchors={
  boat:{x:6.55,y:.79,z:6.91,width:7.45},
  ducks:{x:-6.8,y:.55,z:6.54,width:7.45}
}

function shuffle(items) {
  const result=items.slice()
  for(let i=result.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1))
    ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
}

export function createShore({boat,ducks},api) {
  const scene=boat.parent
  const shapes=['heart','star','circle']
  const objects=shapes.map(shape=>makeBuoy(scene,shape))
  const homes=[boat,...ducks].map(o=>[o,o.position.clone(),o.scale.clone()])
  const ring=new T.Mesh(new T.TorusGeometry(.71,.044,8,36),new T.MeshBasicMaterial({color:0xffffce}))
  ring.rotation.x=-Math.PI/2
  scene.add(ring)
  // A child's tap can land just outside the shape, or in the centre of the blue ring.
  const hit=new T.MeshBasicMaterial({visible:false})
  for(const target of [...objects,...ducks]){
    const buoy=objects.includes(target)
    const area=new T.Mesh(new T.SphereGeometry(buoy?.77:.54,10,8),hit)
    area.position.set(buoy?0:.08,buoy?.85:.32,0)
    target.add(area)
  }
  let round
  function leave() {
    round=undefined
    ring.visible=false
    for(const obj of objects) {
      obj.visible=false
      // Three.js also raycasts invisible objects.
      obj.position.y=-100
    }
    for(const [o,position,scale] of homes) {
      o.position.copy(position)
      o.scale.copy(scale)
      o.userData.inLine=false
    }
  }
  leave()

  function prompt() {
    const {kind,order,step}=round
    const key=kind==='boat'?shapes[objects.indexOf(order[step])]:'duck'+(step+1)
    round.cue={target:order[step],line:lines[key],hint:0}
    repeat()
  }

  function repeat() {
    if(!round)return
    const {cue}=round
    // The narrator includes a pause after playback. A replay restarts that wait.
    const ready=Promise.resolve(api.guide(cue.line,cue.line))
    cue.pending=ready
    ready.then(()=>{if(cue.pending===ready)cue.pending=null})
  }

  function start(kind) {
    leave()
    if(kind==='boat'){
      boat.position.z=4.7
      shuffle(objects).forEach((obj,i)=>{
        obj.position.set(4.26+i*2.29,0,8.9)
        obj.scale.setScalar(1)
        obj.visible=true
      })
      round={kind,order:shuffle(objects),step:0}
    }else if(kind==='ducks'){
      shuffle(ducks).forEach((duck,i)=>{
        duck.userData.inLine=true
        duck.position.set(-9.1+i*2.26,0,8.22)
        duck.scale.setScalar([2.16,1.56,1.09][ducks.indexOf(duck)])
      })
      round={kind,order:ducks,step:0}
    }else return
    prompt()
  }

  function tap(obj) {
    if(!round||round.move||!round.order.includes(obj))return
    const {cue,kind,step}=round
    if(obj!==cue.target){
      cue.hint=1.25
      return
    }
    cue.hint=0
    const mover=kind==='boat'?boat:obj
    round.move={
      mover,elapsed:0,from:mover.position.clone(),
      x:kind==='boat'?obj.position.x:-4.68-2.21*step,
      z:kind==='boat'?5.36:4.4
    }
    api.chime([523,659,784][step])
  }

  function update(t,dt) {
    if(!round)return
    const {cue,kind,move}=round
    if(kind==='boat')objects.forEach((o,i)=>{
      if(o.visible)o.position.y=.038*Math.sin(t*2.1+i)
    })
    ring.visible=cue.hint>0
    if(ring.visible){
      cue.hint-=dt
      const target=cue.target
      ring.position.set(target.position.x,.012,target.position.z)
      const radius=kind==='boat'?1:target.scale.x*.83
      ring.scale.setScalar(radius*(api.reduced?1:1+.09*Math.sin(10*t)))
    }
    if(!move)return
    move.elapsed+=dt
    const {mover,from,x,z}=move
    const u=api.reduced?1:Math.min(1,move.elapsed/1.05)
    const f=u*u*(3-2*u)
    mover.position.x=from.x+(x-from.x)*f
    mover.position.z=from.z+(z-from.z)*f
    if(kind==='boat'){
      cue.target.scale.setScalar(1-f)
      if(u===1){
        cue.target.visible=false
        cue.target.position.y=-100
      }
    }
    // Both the journey and the breathing space after the voice must be complete.
    if(move.elapsed<1.35||cue.pending)return
    round.move=null
    if(++round.step<round.order.length)prompt()
    else {
      leave()
      api.finish(kind)
    }
  }
  return {objects,start,leave,tap,repeat,update,getAnchor:kind=>anchors[kind]}
}
