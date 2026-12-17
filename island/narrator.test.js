import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createNarrator} from './narrator.js'

function setup(t) {
  t.mock.timers.enable({apis:['setTimeout']})
  const sources=[]
  const context=()=>({
    state:'running',
    decodeAudioData:async()=>({}),
    createBufferSource(){
      const source={connect(){},start(){sources.push(source)},stop(){this.stopped=true}}
      return source
    }
  })
  const voice=createNarrator({native:false,context,enabled:()=>true,clips:{a:'YQ==',b:'Yg=='}})
  return {...voice,sources,tick:async ms=>{t.mock.timers.tick(ms); await new Promise(setImmediate)}}
}

test('提前答对不打断题干，真实结束 1.2 秒后才允许换题',async t=>{
  const {say,sources,tick}=setup(t)
  let advanced=false
  say('a')
  say('b').then(()=>advanced=true)
  await tick(3000)
  assert.equal(sources.length,1)
  assert.equal(advanced,false)
  sources[0].onended()
  await tick(0)
  await tick(1199)
  assert.equal(advanced,false)
  await tick(1)
  assert.equal(advanced,true)
})
test('退出后迟到的结束通知不影响其他场景的配音',async t=>{
  const {say,sources,tick,stop}=setup(t)
  let advanced=false
  say('a')
  await tick(0)
  stop()
  assert.ok(sources[0].stopped)
  say('b').then(()=>advanced=true)
  await tick(0)
  sources[0].onended()
  await tick(0)
  await tick(1500)
  assert.equal(advanced,false)
  sources[1].onended()
  await tick(0)
  await tick(1200)
  assert.equal(advanced,true)
})
