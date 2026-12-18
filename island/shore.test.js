import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {createShore} from './shore.js'
import lines from './voice/lines.json' with {type:'json'}

const shapes = ['heart','star','circle','triangle','square','oval']

function setup() {
  const scene = new Group(), boat = new Group()
  const ducks = Array.from({length:3}, () => new Group())
  scene.add(boat, ...ducks)
  const prompts = [], chimes = [], rewards = []
  const shore = createShore({boat, ducks}, {
    guide(line, symbol, sizes, step) {
      return new Promise(resolve => prompts.push({line, symbol, sizes, step, resolve}))
    },
    chime: note => chimes.push(note),
    finish: kind => rewards.push(kind)
  })
  const buoys = Object.fromEntries(shapes.map((key,i) => [key, shore.objects[i]]))
  async function advance(target) {
    const last = prompts.at(-1)
    const count = chimes.length
    shore.tap(target)
    shore.tap(target)
    assert.equal(chimes.length, count + 1)
    shore.update(2, 2)
    assert.equal(prompts.at(-1), last)
    last.resolve()
    await Promise.resolve()
    shore.update(2.1, .1)
  }
  return {shore, ducks, buoys, prompts, chimes, rewards, advance}
}

test('六轮小船轮换图形，语音与浮标一致，每轮只结算一次', async () => {
  const {shore, buoys, prompts, chimes, rewards, advance} = setup()
  const sets = [
    ['heart','star','circle'], ['triangle','square','oval'],
    ['heart','star','triangle'], ['circle','square','oval'],
    ['star','circle','square'], ['heart','triangle','oval']
  ]
  for (let turn = 0; turn <= sets.length; turn++) {
    shore.start('boat', turn)
    const remaining = new Set(sets[turn % sets.length])
    for (let step = 0; step < 3; step++) {
      assert.deepEqual(shapes.filter(key => buoys[key].visible), [...remaining])
      const cue = prompts.at(-1)
      assert.ok(remaining.delete(cue.symbol))
      assert.ok(cue.line && cue.line === lines[cue.symbol])
      if (step === 0) {
        const [wrong] = remaining
        shore.tap(buoys[wrong])
        shore.update(2, 2)
        assert.equal(chimes.length, turn * 3)
      }
      await advance(buoys[cue.symbol])
      assert.equal(buoys[cue.symbol].visible, false)
    }
    shore.tap(buoys[prompts.at(-1).symbol])
    shore.update(4, 2)
    assert.deepEqual(rewards, Array(turn + 1).fill('boat'))
  }
})

test('小鸭三种队列的图示、配音和实际大小相符，点错不推进', async () => {
  const {shore, ducks, prompts, chimes, rewards, advance} = setup()
  const orders = [
    [[0,1,2], ['duck1','duck-middle','duck3']],
    [[2,1,0], ['duck-small','duck-middle','duck-large']],
    [[1,0,2], ['duck-middle-first','duck-big-next','duck3']]
  ]
  for (let turn = 0; turn <= orders.length; turn++) {
    const [order, keys] = orders[turn % orders.length]
    shore.start('ducks', turn)
    assert.ok(ducks[0].scale.x > ducks[1].scale.x && ducks[1].scale.x > ducks[2].scale.x)
    for (const [step, index] of order.entries()) {
      const cue = prompts.at(-1)
      assert.equal(cue.symbol, 'duck')
      assert.deepEqual(cue.sizes, order)
      assert.equal(cue.step, step)
      assert.ok(cue.line && cue.line === lines[keys[step]])
      shore.tap(ducks[(index + 1) % 3])
      shore.update(2, 2)
      assert.equal(chimes.length, turn * 3 + step)
      await advance(ducks[index])
    }
    assert.deepEqual(rewards, Array(turn + 1).fill('ducks'))
    assert.ok(ducks.every(duck => !duck.userData.inLine))
  }
})

test('最后一步离开后不发奖，迟到的语音结束通知不影响下一轮', async () => {
  const {shore, ducks, prompts, rewards, advance} = setup()
  shore.start('ducks', 0)
  await advance(ducks[0])
  await advance(ducks[1])
  shore.tap(ducks[2])
  shore.update(2, 2)
  assert.equal(rewards.length, 0)
  const last = prompts.at(-1)
  shore.leave()
  shore.start('ducks', 1)
  shore.tap(ducks[2])
  last.resolve()
  await Promise.resolve()
  shore.update(4, 2)
  assert.equal(rewards.length, 0)
  assert.equal(prompts.at(-1).step, 0)
})
