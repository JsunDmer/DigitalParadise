import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadProgress, award, applyRound, route, challenges, destinations} from './tasks.js'

const levels = progress => route(progress).filter(place => place.open).map(place => place.level)
const reload = progress => loadProgress(JSON.parse(JSON.stringify(progress)))

test('高星数不能跳站，旧档保留原有星星、装扮和第一阶段进度', () => {
  for (let stamps = 0; stamps <= 31; stamps++) {
    const old = {stars:52, stamps, decor:23, turns:{math:7}}
    const p = loadProgress(old)
    assert.deepEqual(levels(p), stamps === 31 ? [1,2] : [1])
    assert.equal(p.turns.math, (stamps & 1) ? 7 : 0)
    assert.equal(p.decor, 23)
    assert.equal(p.stars, 52)
    assert.equal(p.stamps, stamps)
    assert.deepEqual(reload(p),p)
    for (const kind of ['bay','castle']) assert.equal(applyRound(p,{kind,turn:0}),p)
  }
  assert.deepEqual(levels(loadProgress(null, 900)), [1])
})

test('五章与三次通关条件之外，仍需达到 5、8、11 星才开启对应的岛', () => {
  for (const [i,place] of destinations.entries()) {
    const progress = loadProgress({stars:place.stars-1, stamps:31, turns:{valley:3,bay:3,castle:3}})
    assert.equal(levels(progress).length,place.level-1)
    assert.equal(progress.turns[place.kind],undefined)
    assert.equal(award(progress,place.kind),progress)
    const next = award(progress,'math')
    assert.equal(levels(next).length,place.level)
    assert.equal(route(next)[i+1].done,0)
  }
})

test('从新手到王冠共 14 星，重发消息、重玩与刷新不丢进度', () => {
  let p = challenges.reduce(award,loadProgress())
  for (const place of destinations) {
    for (let turn=0; turn<3; turn++) {
      const here = route(p)[place.level-1]
      assert.equal(here.open,true)
      assert.equal(here.lesson,turn)
      assert.equal(here.done,turn)
      assert.equal(p.stars,place.stars+turn)
      const message={kind:place.kind,turn}
      for (const bad of [undefined,{},null,{...message,turn:turn+1},{...message,turn:String(turn)}]) {
        assert.equal(applyRound(p,bad),p)
      }
      const next=applyRound(p,message)
      assert.equal(applyRound(next,message),next)
      assert.equal(next.stars,p.stars+1)
      assert.equal(next.stamps,31)
      assert.deepEqual(reload(next),next)
      p=next
    }
  }
  assert.equal(p.stars,14)
  const replay = award(p,'valley')
  assert.equal(replay.stars,15)
  assert.equal(route(replay)[1].lesson,1)
  assert.ok(route(reload(replay)).every(place=>place.complete))
})

test('错误轮次和跳关存档不会打开后续岛屿，星星到上限还能拿到王冠', () => {
  for (const valley of [null, -1, '3', 2.5, 0, Number.MAX_SAFE_INTEGER+1]) {
    const p=loadProgress({stars:9999,stamps:31,turns:{valley,bay:9,castle:4}})
    assert.deepEqual(levels(p),[1,2])
    assert.equal(p.turns.bay,undefined)
    assert.equal(award(p,'castle'),p)
  }
  let p=loadProgress({stars:9999,stamps:31,turns:{valley:3,bay:3,castle:2}})
  p=award(p,'castle')
  assert.ok(route(reload(p)).every(place=>place.complete))
  assert.equal(p.stars,9999)
})
