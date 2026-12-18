import * as T from 'three'
import {buildWorld, addFriends, makeCrown} from './scene.js'
import {destination as islandFor, orchardRound} from './tasks.js'
import {createExpedition} from './expedition.js'
import {activities} from './activities.js'
import {createNarrator} from './narrator.js'
import {createShore} from './shore.js'
import {addGarden} from './garden.js'
import {addRainbow} from './rainbow.js'
import lines from './voice/lines.json'

const $=id=>document.getElementById(id)
const canvas=$('world')
const native=window.ReactNativeWebView
const send=(event,value)=>native?.postMessage(JSON.stringify({event,value}))
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let sound=!native, allowed=!native, ctx, speechTimer
function context(){
  if(!window.AudioContext)return
  return ctx??=new AudioContext()
}
const narrator=createNarrator({ native,send,context,enabled:()=>sound,clips:ISLAND_CLIPS })
const {say}=narrator
function stopVoice(){
  clearTimeout(speechTimer)
  narrator.stop()
}
function setSound(value) {
  sound=value
  $('sound').classList.toggle('muted',!value)
  $('sound').setAttribute('aria-pressed',String(value))
  if(!sound){
    stopVoice()
    ctx?.suspend()
  }else ctx?.resume()
}
function chime(hz,delay=0){
  if(!allowed||!sound||!window.AudioContext)return
  context()
  const tone=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay
  tone.frequency.value=hz
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.046,t+.02)
  gain.gain.exponentialRampToValueAtTime(.001,t+.38)
  tone.connect(gain).connect(ctx.destination);tone.start(t);tone.stop(t+.4)
}
function ocean(scene){
  const sea=new T.Mesh(new T.PlaneGeometry(300,300),new T.ShaderMaterial({
    uniforms:{time:{value:0},night:{value:0},resolution:{value:new T.Vector2()}},
    vertexShader:`varying vec3 point;
    void main(){vec4 v=modelMatrix*vec4(position,1.);point=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}`,
    fragmentShader:`varying vec3 point;
    uniform float time;
    uniform float night;
    uniform vec2 resolution;
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00583))));}
    void main(){
      float y=gl_FragCoord.y/resolution.y;
      if(y>.77)discard;
      float surf=length(point.xz/vec2(6.5,4.8));
      vec3 col=mix(vec3(.025,.64,.87),vec3(.08,.79,.91),y);
      col=mix(col,vec3(.17,.91,.87),1.-smoothstep(1.,1.53,surf));
      col=mix(col,vec3(.61,.945,.984),smoothstep(.54,.77,y));
      vec2 uv=point.xz*vec2(.72,2.55);
      uv.x+=sin(time*.53+uv.y*.28)*.27;
      float f=hash(floor(uv));
      vec2 q=(fract(uv)-.5)*vec2(1.,1.8);
      q.y+=.03*cos(12.*q.x);
      float a=.5+.5*sin(f*123.+time*1.67);
      float stroke=length(vec2(max(abs(q.x)-f*.21,0.),q.y));
      float crest=1.-smoothstep(.024,.105,stroke);
      col+=vec3(.73,.35,.18)*crest*(.19+.78*a)*smoothstep(.21,.85,f);
      float halo=1.-smoothstep(.0,.013,abs(surf-1.19-.013*sin(uv.x*3.+uv.y+time)));
      col+=vec3(.38,.18,.16)*halo*smoothstep(.48,.99,.5+.5*cos(uv.x*1.4+uv.y*.33));
      vec3 dusk=mix(vec3(.105,.16,.52),vec3(.406,.49,.90),y)+vec3(.45,.38,.6)*crest*a;
      gl_FragColor=vec4(mix(col,dusk,night),1.);
    }`
  }))
  sea.rotation.x=-Math.PI/2
  sea.position.y=-.19
  scene.add(sea)
  return sea.material.uniforms
}
function start(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-8,8,5,-5,.1,120)
  const uniforms=ocean(scene)
  scene.add(new T.HemisphereLight(0xfffcf4,0xffdfd4,1.82))
  const sun=new T.DirectionalLight(0xfff2dc,2.32)
  sun.position.set(-6,12,5)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-8,right:8,bottom:-8,top:8,near:.5,far:32})
  sun.shadow.normalBias=.03
  sun.shadow.bias=-.00035
  sun.shadow.radius=3
  const rim=new T.DirectionalLight(0xfffee6,1.49)
  rim.position.set(3,5,-6)
  scene.add(sun,rim)
  const base=new T.Group()
  scene.add(base)
  const w=buildWorld(base)
  const expedition=createExpedition({scene,screen,say,chime,reduced,
    finish:(kind,turn)=>game.finishLesson(kind,turn)})
  const {apples,bin,bear,boat,house,tree}=w
  let crown
  const friends=addFriends(w)
  const garden=addGarden(w)
  const rainbow=addRainbow(w)
  let rainbowUnlocked=false, revealRainbow=false
  const props=[...friends.decorations,...garden.decorations]
  const actors={math:bear,hanzi:friends.cat,letters:friends.fox,boat,ducks:w.ducks[0]}
  const atSea=name=>name==='boat'||name==='ducks'
  const shore=createShore(w,{
    reduced,chime,
    guide(line,symbol,sizes,step){
      const message=$('message')
      message.hidden=false
      $('seaLine').textContent=line
      $('seaSymbol').setAttribute('href','#'+(symbol==='star'?'medal':symbol))
      $('seaSymbol').parentElement.style.display=sizes?'none':''
      $('duckGuide').hidden=!sizes
      if(sizes)for(const [i,icon] of [...$('duckGuide').children].entries()){
        icon.style.width=[2.35,1.8,1.3][sizes[i]]+'em'
        icon.classList.toggle('current',i===step)
      }
      message.onclick=()=>shore.repeat()
      return say(line)
    },
    finish:kind=>game.complete(kind)
  })
  const labels=[...document.querySelectorAll('.pin')]
  const slots=[...document.querySelectorAll('.slot')]
  const home=new T.Vector3(-.35,0,1.42)
  const destination=home.clone()
  const cameraCenter=new T.Vector3(0,1.48,.07)
  const ray=new T.Raycaster()
  const ground=new T.Plane(new T.Vector3(0,1,0),-.73)
  let count=0,theta=0,goal=0,time=0,wave=1.7,done=false,appleVoice,settling
  let orchardTurn=0,orchard=orchardRound(orchardTurn)
  let width,height,scale,tip=true,paused=false,mode='map',replay='',active='',greeting=0
  let zoom=1,elevation=.495,press=null
  function resize(){
    width=innerWidth;height=innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2150000/(width*height))))
    renderer.setSize(width,height,false)
    renderer.getDrawingBufferSize(uniforms.resolution.value)
  }
  function positionCamera(speed){
    const portrait=width<=height
    const span=Math.max(14.7*height/width,height<500?12.25:10.9)
    let size=span,angle=portrait?.61:.495
    const center=new T.Vector3(0,1.48,.07)
    if(islandFor(mode)){
      size=Math.max(13.8*height/width,9.8)
      center.set(0,1.4,0)
      angle=.43
    }else if(atSea(mode)){
      const anchor=shore.getAnchor(mode)
      size=Math.max(anchor.width*height/width,6.6)
      center.set(anchor.x,anchor.y,anchor.z)
      angle=.49
    }else if(mode==='math'){
      size=Math.max(7.45*height/width,7.85)
      center.set(-2.79,2.44,.74)
      angle=.432
    }else if(mode==='decor'){
      size=Math.max(8.5*height/width,8.3)
      center.set(2.53,1.55-size*.046,0)
      angle=.366
    }else if(mode==='letters'||mode==='hanzi'){
      const actor=actors[mode]
      size=portrait?Math.max(5.55*height/width,8.1):6.35
      const offset=portrait?0:width/height*size*.25
      center.set(actor.position.x+offset,1.82-(portrait?size*.195:.18),actor.position.z)
      angle=.292
    }
    elevation+=(angle-elevation)*speed
    cameraCenter.lerp(center,speed)
    zoom+=(size/span-zoom)*speed
    size=span*zoom
    scale=height/size
    camera.left=-width/(2*scale);camera.right=-camera.left
    camera.top=size/2;camera.bottom=-size/2
    camera.updateProjectionMatrix()
    camera.position.setFromSphericalCoords(35,Math.PI/2-elevation,theta).add(cameraCenter)
    camera.lookAt(cameraCenter)
    camera.updateMatrixWorld()
  }
  function screen(v){
    const a=v.project(camera)
    return [(1+a.x)*width/2,(1-a.y)*height/2]
  }
  function updateTask(){
    const target=orchard.amount
    $('slots').setAttribute('aria-label','已摘 '+count+' 个，共 '+target+' 个')
    slots.forEach((el,i)=>{
      el.toggleAttribute('hidden',i>=target)
      el.classList.toggle('filled',i<count)
    })
    const color=orchard.yellow?'黄':'红'
    $('task').classList.toggle('golden',mode==='math'&&orchard.yellow)
    $('line').textContent=count===target?'摘齐啦！':(count?'还差 ':'摘 ')+(target-count)+' 个'+color+'苹果'
    $('hint').hidden=mode!=='math'
    $('slots').hidden=mode!=='math'
    $('again').hidden=mode!=='map'||!replay
  }
  function showRainbow(){
    // 离开活动回到地图时才升起彩虹，读取旧进度时直接展示。
    const visible=rainbowUnlocked && (mode==='map'||mode==='album')
    document.body.classList.toggle('rainbow',visible)
    rainbow.setVisible(visible,revealRainbow && !reduced)
    if(visible)revealRainbow=false
  }
  function greet(kind){
    if(kind==='math')wave=time+1.5
    else {
      active=kind==='hanzi'?'cat':'fox'
      greeting=time+1.2
    }
  }
  function resetApples(turn){
    orchardTurn=turn
    orchard=orchardRound(turn)
    count=0;done=false
    for(const [index,f] of fruit.entries()){
      f.yellow=orchard.colors[index]
      f.mesh.userData.setYellow(f.yellow)
      f.button.setAttribute('aria-label',f.position+(f.yellow?'黄':'红')+'苹果')
      f.picked=0;f.button.hidden=false
      f.mesh.position.copy(f.origin);f.mesh.scale.setScalar(1);f.mesh.rotation.set(0,0,0)
    }
  }
  function guideApples(){
    const needed=orchard.amount-count
    if(!needed)return
    if(!count)say(lines[orchard.prompt])
    else if(orchard.amount===2)say(lines[orchard.yellow?'orchard-gold-one':'orchard-one'])
    else say(lines['last'+needed])
  }
  function display(name,guide=true){
    // If a child leaves during the last apple's flight, keep their completed round.
    if(mode==='math' && name!=='math' && count===orchard.amount && !done){
      done=true
      game.saveRound('math')
      replay='math'
    }
    if(atSea(mode))shore.leave()
    if(islandFor(mode))expedition.clear()
    mode=name;goal=0;press=null;tip=false
    base.visible=!islandFor(mode)
    uniforms.night.value=mode==='castle'?1:0
    showRainbow()
    $('prize').hidden=true
    stopVoice()
    if(islandFor(name)){
      theta=0
      positionCamera(1)
      expedition.start(name,game.turn(name))
      expedition.update(time,0,scale)
    }else if(name==='math'){
      // 重听提示或中途回岛时，保持同一轮苹果的颜色和位置。
      const turn=game.turn('math')
      if(orchardTurn!==turn)resetApples(turn)
      replay=''
      tip=orchard.amount===3
      destination.set(-.63,0,1.1)
      chime(659)
      if(guide)guideApples()
    }else if(atSea(name)){
      destination.copy(home)
      shore.start(name,game.turn(name))
    }else if(name==='decor')destination.set(.55,0,1.15)
    else if(name==='hanzi')destination.set(.41,0,1.66)
    else if(name==='letters')destination.set(-.68,0,1.33)
    else destination.copy(home)
    if(name==='map'){
      // 镜头回岛时先固定入口，避免手指按下后按钮继续滑走。
      theta=0
      positionCamera(1)
      placePins()
    }
    const interactive=name==='map'||name==='math'
    $('targets').hidden=!interactive
    updateTask()
  }
  const game=activities({
    native,send,say,chime,display,greet,celebrate,
    sound(enabled){
      allowed=enabled
      setSound(enabled)
      $('sound').hidden=!allowed
    },
    pause(value){
      if(paused===value)return
      paused=value
      if(paused)stopVoice()
      else {last=performance.now();requestAnimationFrame(frame)}
    },
    decorations({stars,decor},{complete,reveal,nextKind,crowned}){
      if(crowned && !crown)crown=makeCrown(bear)
      if(crown)crown.visible=crowned
      rainbowUnlocked=complete
      revealRainbow=reveal
      if(mode==='map')tip=nextKind==='math'
      showRainbow()
      w.reward.visible=stars>0
      props.forEach((o,i)=>o.visible=!!(decor & (1<<i)))
    }
  })
  $('hint').onclick=guideApples
  $('again').onclick=()=>game.play(replay)
  $('sound').onclick=()=>{
    setSound(!sound)
    if(sound){
      chime(659)
      if(!$('quiz').hidden)$('question').click()
      else if(islandFor(mode))expedition.repeat()
      else if(atSea(mode))$('message').click()
      else if(mode==='math')guideApples()
      else say(lines.sound)
    }
  }
  if(native){
    document.body.classList.add('mobile-app')
    $('back').hidden=false
    $('back').onclick=()=>send('back')
  }
  let prizeTimer
  function celebrate(kind,{rainbow:finished,valleyOpen,guide,decoration,earnedStar}){
    replay=kind
    updateTask()
    wave=time+2.8
    ;[523,659,784,1046].forEach((hz,i)=>chime(hz,i*.12))
    const prize=$('prize')
    const caption=decoration ? '解锁'+decoration+'，去装扮' : earnedStar ? '得到小星星！' : '完成啦！'
    $('prizeIcon').setAttribute('href',finished?'#rainbow':'#medal')
    $('prizeText').textContent=finished?(valleyOpen?'彩虹桥升起，花蜜谷开放啦！':'彩虹桥升起来啦！'):caption
    prize.hidden=false
    clearTimeout(prizeTimer)
    prizeTimer=setTimeout(()=>prize.hidden=true,3200)
    const feedback=finished ? (valleyOpen?lines['open-valley']:lines.rainbow) : guide ? lines['next-'+guide] : earnedStar ? lines.reward : null
    if(feedback)speechTimer=setTimeout(()=>say(feedback),510)
    if(!reduced)for(let i=0;i<40;i++){
      const confetti=document.createElement('div')
      confetti.style.cssText='position:fixed;left:50%;top:55%;width:11px;height:17px;pointer-events:none;border-radius:4px;background:'+['#ffbe00','#ff497c','#fff','#2ce5a1','#ff8444'][i%5]
      document.body.append(confetti)
      const x=Math.random()*96-48, y=-20-Math.random()*31
      confetti.animate([{transform:'scale(.2)'},{transform:'translate('+x*.67+'vw,'+y+'vh) rotate(220deg)',offset:.4},{transform:'translate('+x+'vw,58vh) rotate(680deg)'}],{duration:1250+Math.random()*750,easing:'ease-out'}).onfinish=()=>confetti.remove()
    }
  }
  function pick(f){
    if(f.picked||done||count>=orchard.amount||!['map','math'].includes(mode))return
    if(mode==='map'){
      // 重玩要先看到本轮的颜色和数量，点地图上的苹果只带孩子进果园。
      if(game.turn('math')>0){game.play('math');return}
      game.play('math', false)
    }
    if(f.yellow!==orchard.yellow){
      tip=true
      say(lines[orchard.yellow?'gold-again':'red-again'])
      return
    }
    replay=''
    $('message').hidden=true
    tip=false;f.button.hidden=true
    f.picked=++count
    f.start=time
    f.from=f.mesh.position.clone()
    f.to=bin.position.clone().add(new T.Vector3([-.225,.188,.014][count-1],[.55,.56,.86][count-1],[.096,.097,-.03][count-1]))
    const [x,y]=screen(f.mesh.getWorldPosition(new T.Vector3()))
    const pop=$('pop')
    pop.style.left=x+'px';pop.style.top=y+'px'
    pop.hidden=false;pop.textContent=count
    pop.getAnimations().forEach(a=>a.cancel())
    pop.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -48px'}],{duration:830,fill:'forwards'})
    updateTask()
    wave=time+.81
    appleVoice=say([lines.one,lines.two,lines.three][count-1],{immediate:true});chime([523,659,784][count-1])
  }
  const fruit=apples.map((mesh,i)=>{
    const button=document.createElement('button')
    button.className='fruit'
    const position=['左边的','上面的','右边的'][i]
    button.setAttribute('aria-label',position+'红苹果')
    $('targets').append(button)
    const f={button,mesh,position,yellow:false,origin:mesh.position.clone(),picked:0}
    button.onclick=()=>pick(f)
    return f
  })
  const objects=[bear,friends.cat,friends.fox,tree,...apples,bin,boat,...w.ducks,house,...shore.objects]
  function target(e){
    ray.setFromCamera(new T.Vector2(e.clientX/width*2-1,1-e.clientY/height*2),camera)
    const hit=ray.intersectObjects(objects,true)[0]?.object
    if(!hit)return null
    for(let obj=hit;obj;obj=obj.parent)if(objects.includes(obj))return obj
    return null
  }
  function walkToPoint(){
    const p=ray.ray.intersectPlane(ground,new T.Vector3())
    if(!p||((p.x/5.85)**2+(p.z/4.14)**2)>1)return false
    // Keep the route in the clearing, outside the trunks, house and other companions.
    const x=T.MathUtils.clamp(p.x,-.81,1.13)
    destination.set(x,0,T.MathUtils.clamp(p.z,x>.52?.95:-.52,3.22))
    tip=false
    chime(493)
    return true
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return
    press={x:e.clientX,y:e.clientY,start:goal,moved:false}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointercancel=()=>press=null
  canvas.onpointermove=e=>{
    if(!press){canvas.style.cursor='pointer';return}
    if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>6)press.moved=true
    if(press.moved&&mode==='map'){
      goal=T.MathUtils.clamp(press.start+(press.x-e.clientX)*2/width,-.55,.55)
      tip=false
    }
  }
  canvas.onpointerup=e=>{
    if(!press||!e.isPrimary)return
    const moved=press.moved;press=null
    if(moved)return
    if(mode==='atlas'||islandFor(mode))return
    if(mode==='album'){game.map();return}
    if(mode==='hanzi'||mode==='letters'){$('question').click();return}
    if(mode==='decor'){greet('letters');return}
    if(mode==='math'&&count===orchard.amount)return
    const a=target(e)
    if(atSea(mode)){shore.tap(a);return}
    if(a===tree||a===bear||a===bin||apples.includes(a)){
      if(mode==='math')guideApples()
      else game.play('math')
    }
    else if(a===friends.cat)game.play('hanzi')
    else if(a===friends.fox)game.play('letters')
    else if(a===house)game.showDecor()
    else if(a===boat||shore.objects.includes(a))game.play('boat')
    else if(w.ducks.includes(a))game.play('ducks')
    else if(mode!=='map'||!walkToPoint())game.map()
  }
  function moveBear(dt,t,speed){
    const p=bear.position
    const dx=destination.x-p.x,dz=destination.z-p.z,distance=Math.hypot(dx,dz)
    const k=distance<.001||reduced?1:Math.min(1,dt*3.4/distance)
    p.x+=dx*k;p.z+=dz*k
    const walking=distance>.04&&!reduced
    const step=walking?Math.sin(t*15):0
    bear.rotation.y+=((walking?Math.atan2(dx,dz):theta*.6)-bear.rotation.y)*speed
    bear.rotation.z=step*.051
    w.animate(t,Math.min(1,Math.max(0,wave-time)),0,step)
    bear.position.y+=Math.abs(step)*.078
    friends.animate(t,greeting>time?active:'')
    garden.animate(t)
    rainbow.update(dt)
  }
  function placePins(){
    if(mode!=='map')return
    const gap=Math.min(width*.235,89)
    const points=labels.map(label=>{
      const p=actors[label.dataset.kind].getWorldPosition(new T.Vector3())
      if(label.dataset.kind==='ducks')p.x=-5.8
      p.y=atSea(label.dataset.kind)?-.12:.718
      return screen(p)
    })
    const middle=T.MathUtils.clamp(points[1][0],gap+39,width-gap-39)
    points[1][0]=middle
    points[0][0]=Math.min(middle-gap,points[0][0])
    points[2][0]=Math.max(middle+gap,points[2][0])
    labels.forEach((label,i)=>{
      const [x,y]=points[i]
      const sea=atSea(label.dataset.kind)
      let xPos=T.MathUtils.clamp(x,40,width-40)
      let yPos=Math.min(height-(height<500?115:147),y-3)
      if(sea){
        const isLeft=label.dataset.kind==='ducks'
        const friend=isLeft?0:2
        if(height<500 && width>height){
          // 横屏为底部的摘苹果任务和重玩按钮留出空间。
          const inset=Math.max(40,width/2-205)
          xPos=isLeft?Math.min(xPos,inset):Math.max(xPos,width-inset)
        }
        const adjacent=Math.abs(xPos-points[friend][0])<90
        const bottom=height-(height<500?55:65)
        yPos=Math.min(bottom,Math.max(y,adjacent?points[friend][1]+47:0))
      }
      label.style.left=xPos+'px'
      label.style.top=yPos+'px'
    })
  }
  resize()
  window.addEventListener('resize',resize)
  let last=performance.now(),nextFrame=0
  function frame(now){
    if(paused)return
    if(now<nextFrame){requestAnimationFrame(frame);return}
    nextFrame=now+1000/36
    const elapsed=Math.min(.1,Math.max(0,(now-last)/1000));last=now;time+=elapsed
    const speed=reduced||time===0?1:1-Math.exp(-elapsed*7.6)
    theta+=(goal-theta)*speed
    positionCamera(speed)
    const t=reduced?1.1:time
    uniforms.time.value=t
    if(islandFor(mode)){
      expedition.update(t,elapsed,scale)
      renderer.render(scene,camera)
      requestAnimationFrame(frame)
      return
    }
    moveBear(elapsed,t,speed)
    shore.update(t,elapsed)
    placePins()
    const showFruit=mode==='map'||mode==='math'
    // 小屏远景的苹果挤在一起，先点整棵树进入果园，放大后再逐个摘。
    const orchardView=mode==='map' && scale<41
    let guide=null,landed=0
    for(const [i,f] of fruit.entries()){
      const m=f.mesh
      if(f.picked){
        const u=Math.min(1,(time-f.start)/(reduced?.07:.63))
        m.position.lerpVectors(f.from,f.to,u)
        m.position.y+=Math.sin(u*Math.PI)*1.1
        m.scale.setScalar(1-.56*u)
        m.rotation.z=-u*6.46
        if(u===1)landed++
      }else if(showFruit){
        m.rotation.z=.125*Math.sin(t*2+i*5)
        m.scale.setScalar(1+.044*Math.cos(t*3+i*4))
        const [x,y]=screen(m.getWorldPosition(new T.Vector3()))
        f.button.hidden=orchardView || done || count>=orchard.amount
        const size=Math.max(48,scale*1.18)
        Object.assign(f.button.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px'})
        if((mode==='map'||f.yellow===orchard.yellow)&&(!guide||i===1))guide=[x,y]
      }
    }
    const hand=$('hand')
    hand.style.display=tip&&guide?'block':'none'
    if(tip&&guide){
      hand.style.left=guide[0]+scale*.21+'px'
      hand.style.top=guide[1]+scale*.28+'px'
    }
    if(mode==='math'&&landed===orchard.amount&&!done&&appleVoice!==settling){
      settling=appleVoice
      const lastApple=appleVoice
      lastApple.then(()=>{
        if(mode==='math'&&lastApple===appleVoice&&count===orchard.amount&&!done){
          done=true
          game.complete('math')
        }
      })
    }
    renderer.render(scene,camera)
    requestAnimationFrame(frame)
  }
  frame(last)
  if(!native)$('boot').hidden=true
  send('ready')
}
try{start()}catch(e){
  console.error('无法启动彩虹小岛',e)
  $('boot').textContent='小岛需要支持 WebGL 2 的浏览器，请用新版 Chrome 或 Safari 打开。'
  if(native)send('failed')
}
