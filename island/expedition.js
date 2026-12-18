import * as T from 'three'
import {createExpeditionWorld} from './expeditionWorld.js'
import {makeToy} from './toys.js'
import {lessonRound, checkPick, hues} from './lessons.js'
import {destination} from './tasks.js'
import lines from './voice/lines.json'

const $ = id => document.getElementById(id)
const layouts = [
  [], [[0,0]], [[-.54,0],[.54,0]],
  [[0,.49],[-.58,-.42],[.58,-.42]],
  [[-.55,.5],[.55,.5],[-.55,-.5],[.55,-.5]],
  [[-.75,.59],[.75,.59],[0,0],[-.75,-.59],[.75,-.59]]
]
const icons = {
  star:'M25 2 32 17 48 19 36 31 39 47 25 39 11 47 14 31 2 19 18 17Z',
  moon:'M32 4A22 22 0 1 0 46 34Q16 34 32 4',
  heart:'M25 45C-25 9 18 -6 25 13C32 -6 75 9 25 45',
  shell:'M16 43 4 23Q-1 14 10 13Q10 4 18 8Q25 -1 32 8Q40 4 40 13Q51 14 46 23L34 43Z',
  pearl:'M46 25A21 21 0 1 1 4 25A21 21 0 1 1 46 25',
  flower:'M17 14C13 1 37 1 33 14C48 5 53 29 38 28C51 41 29 52 25 38C21 52 -1 41 12 28C-3 29 2 5 17 14'
}
function icon(value) {
  if (typeof value !== 'object') return '<b>'+value+'</b>'
  const tint = hues[value.color].tint.toString(16).padStart(6,'0')
  const accent = value.kind === 'shell' ? '<path d="M13 16L21 37M25 12V37M37 16L29 37" stroke="#ffffffab" stroke-width="3"/>' :
    value.kind === 'flower' ? '<circle cx="25" cy="25" r="7" fill="#fff5b3"/>' :
    '<ellipse cx="17" cy="18" rx="3" ry="4" fill="#ffffffbd"/>'
  return '<svg viewBox="0 0 50 50" aria-hidden="true"><path d="'+icons[value.kind]+'" fill="#'+tint+'" stroke="#0002" stroke-width="2" stroke-linejoin="round"/>'+accent+'</svg>'
}

// 面向镜头的玩具盘和触控区共用同一中心，旋转屏幕时无需替换题目。
function trayTemplate() {
  const root = new T.Group()
  const plate = new T.Mesh(new T.CylinderGeometry(.96,1,.2,48),new T.MeshStandardMaterial({color:0x1ba6c5}))
  plate.rotation.x = Math.PI/2
  plate.position.z = -.1
  plate.castShadow = true
  const face = new T.Mesh(new T.CylinderGeometry(.975,.997,.11,48),new T.MeshStandardMaterial({color:0xfff7df}))
  face.rotation.x = Math.PI/2
  const edge = new T.Mesh(new T.TorusGeometry(.951,.049,8,48),new T.MeshStandardMaterial({color:0xffffff}))
  edge.position.z = .054
  root.add(plate, face, edge)
  return root
}

export function createExpedition({scene, screen, say, chime, reduced, finish}) {
  const worlds = new Map()
  const template = trayTemplate()
  const pieces = new T.Group()
  scene.add(pieces)
  let session
  function clear() {
    if (session) {
      session.world.root.visible = false
      clearTimeout(session.hide)
    }
    session = undefined
    pieces.clear()
    $('playToys').replaceChildren()
  }
  function updateCue() {
    const {item,picked,covered} = session
    const sequence = item.solution.length > 1
    // 静音时也能看出是选更多还是更少。示例点数与答案的实际左右位置无关。
    if (item.prompt === 'flowers-more' || item.prompt === 'flowers-less') {
      const more = item.prompt === 'flowers-more'
      const sample = (many,active) => '<span class="compareCue'+(active?' highlighted':'')+'"><svg viewBox="0 0 44 44">'+
        (many ? '<circle cx="22" cy="12" r="6"/><circle cx="13" cy="28" r="6"/><circle cx="31" cy="28" r="6"/>' :
          '<circle cx="22" cy="22" r="6"/>')+'</svg></span>'
      $('visualCue').innerHTML = sample(false,!more)+sample(true,more)
      $('visualCue').hidden = false
      return
    }
    $('visualCue').innerHTML = item.cue.map((value,i) => {
      const taken = sequence && i < picked.length
      const hide = covered && !taken
      const mark = value.removed ? 'removed' : taken ? 'taken' : ''
      return '<span class="'+mark+'">'+icon(hide?'?':value)+'</span>'
    }).join('')
    $('visualCue').hidden = !item.cue.length
  }
  function repeat() {
    const run = session
    if (!run || run.busy) return
    const {item} = run
    if (item.memory) {
      $('promptText').textContent = '先记住图案，等问号出现再点哦！'
      clearTimeout(run.hide)
      run.covered = false
      run.preview = true
      updateCue()
      const wait = say(lines[item.prompt])
      run.wait = wait
      wait.then(() => {
        if (session !== run || run.wait !== wait || item !== run.item) return
        clearTimeout(run.hide)
        run.hide = setTimeout(() => {
          run.covered = true
          run.preview = false
          $('promptText').textContent = '轮到你啦！点这里再看一次'
          updateCue()
        }, 550 + item.solution.length*240)
      })
    } else say(lines[item.prompt])
  }
  function pick(i) {
    const run = session
    if (!run || run.busy || run.preview) return
    const {item, picked, targets, step} = run
    const result = checkPick(item,picked,i)
    if (result === 'ignore') return
    if (result === 'retry') {
      const correct = item.collect ? item.solution.find(index=>!picked.includes(index)) : item.solution[picked.length]
      targets[correct].button.classList.add('help')
      $('promptText').textContent = '再试一次吧！'
      say(lines.retry)
      return
    }
    $('promptText').textContent = item.memory ? '轮到你啦！点这里再看一次' : lines[item.prompt]
    for (const target of targets) target.button.classList.remove('help')
    const choice = targets[i]
    choice.pulse = .36
    if (item.collect) {
      choice.button.disabled = true
      choice.button.classList.add('picked')
      choice.collected = true
    }
    updateCue()
    chime([523,659,784,880][picked.length-1])
    if (result !== 'complete') return
    run.busy = true
    choice.button.classList.add('right')
    $('promptText').textContent = '找对啦！'
    $('stageDots').children[step].classList.add('filled')
    const celebrate = step === run.round.items.length - 1 ? finish(run.kind,run.turn) : null
    say(lines[['together','pretty','well-done'][step]]).then(() => {
      if (session !== run) return
      if (++run.step < run.round.items.length) showQuestion()
      else celebrate?.()
    })
  }
  function showQuestion() {
    const run = session
    const {round,step} = run
    const item = round.items[step]
    Object.assign(run, {item, picked:[], busy:false, covered:false, preview:false})
    pieces.clear()
    $('playToys').replaceChildren()
    $('promptText').textContent = lines[item.prompt]
    $('stageDots').setAttribute('aria-label','第 '+(step+1)+' 题，共 3 题')
    const n = item.choices.length
    const grouped = !item.collect && item.choices.some(value => value.count > 1)
    const spacing = Math.min(10.1/n,4.65)
    const radius = Math.min(grouped?1.24:1.02,spacing*.43)
    run.targets = item.choices.map((value,i) => {
      const plate = template.clone()
      plate.rotation.x = -.43
      const height = grouped ? 1.29 : 1.1
      plate.position.set((i-(n-1)/2)*spacing,height,grouped?3.04:2.6)
      plate.scale.setScalar(radius)
      const spread = value.count === 5 ? .7 : .8
      const size = !grouped ? .96 : value.count === 5 ? .36 : .43
      for (const [x,y] of layouts[value.count]) {
        const model = makeToy(value.kind,hues[value.color].tint)
        model.scale.setScalar(size)
        model.position.set(x*spread,y*spread,.05+.3*size)
        plate.add(model)
      }
      pieces.add(plate)
      const button = document.createElement('button')
      button.className = 'toy'
      button.setAttribute('aria-label',grouped ? value.count+(value.kind==='flower'?' 朵花':' 颗星星') : value.label)
      button.onclick = () => { if (session === run && run.item === item) pick(i) }
      if (item.numbers) button.innerHTML = '<span>'+value.count+'</span>'
      $('playToys').append(button)
      return {plate,button,radius,height,pulse:0}
    })
    updateCue()
    repeat()
  }
  function start(kind,turn) {
    clear()
    const round = lessonRound(kind,turn)
    if (!worlds.has(kind)) {
      const world = createExpeditionWorld(round.level)
      worlds.set(kind,world)
      scene.add(world.root)
    }
    const world = worlds.get(kind)
    world.root.visible = true
    session = {kind,turn,round,step:0,world}
    $('stageTitle').textContent = destination(kind).name+' · '+round.title
    $('stageDots').innerHTML = '<svg><use href="#medal"/></svg>'.repeat(round.items.length)
    showQuestion()
  }
  function update(t,dt,scale) {
    if (!session) return
    session.world.update(t,dt)
    for (const [i,target] of session.targets.entries()) {
      const {plate,button,radius,collected} = target
      const bounce = reduced ? 0 : .19*Math.sin(Math.PI*target.pulse/.36)
      target.pulse = Math.max(0,target.pulse-dt)
      plate.position.y = target.height + (reduced ? 0 : .036*Math.sin(t*2+i)) + bounce
      plate.scale.setScalar(radius*(collected ? .56 : 1))
      const [x,y] = screen(plate.position.clone())
      const diameter = Math.max(44,2.06*radius*scale)
      Object.assign(button.style,{left:x+'px', top:y+'px', width:diameter+'px', height:diameter+'px'})
    }
  }
  $('stagePrompt').onclick = repeat
  return {start,clear,update,repeat}
}
