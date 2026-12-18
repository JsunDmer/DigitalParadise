import test from 'node:test'
import assert from 'node:assert/strict'
import { applyRound, orchardRound, loadProgress, award, toggleDecor, quiz, choose, journey, challenges, journeyProgress, roundReward } from './tasks.js'

const turns = (math=0, hanzi=0, letters=0, boat=0, ducks=0) => ({ math, hanzi, letters, boat, ducks })

test('已盖章的旧档换任务，单站重玩和刷新不影响别站或已解锁的装扮', () => {
  const previous = loadProgress({stars:9999, stamps:29, decor:31, turns:{math:'3', ducks:-2, letters:3, hanzi:6}})
  assert.deepEqual(previous.turns, turns(1,0,3,1,1))
  const message = {kind:'letters', turn:3}
  const next = applyRound(previous, message)
  assert.deepEqual(next, {...previous, turns:turns(1,0,4,1,1)})
  assert.deepEqual(loadProgress(JSON.parse(JSON.stringify(next))), next)
  for (const invalid of [message, null, {kind:'math',turn:4}, {kind:'toString'}, {kind:'boat',turn:'1'}]) {
    assert.equal(applyRound(next, invalid), next)
  }
})

test('果园目标数量和颜色与树上的可选苹果一致，每次重玩都换目标', () => {
  const targets = new Set()
  for (let turn=0; turn<12; turn++) {
    const task = orchardRound(turn)
    assert.equal(task.colors.length, 3)
    assert.equal(task.colors.filter(value => value === task.yellow).length, task.amount)
    assert.notEqual(task.amount, orchardRound(turn+1).amount)
    targets.add(task.amount + ':' + task.yellow)
  }
  assert.equal(targets.size, 6)
})

test('preserve old stars, reject bad saves and impossible decorations', () => {
  assert.deepEqual(loadProgress(null, 4), { stars:4, stamps:1, decor:0, turns:turns(1) })
  assert.equal(journeyProgress(loadProgress(null, 4).stamps).nextIndex, 1)
  assert.deepEqual(loadProgress({ stars:1, stamps:3, decor:7 }), { stars:1, stamps:3, decor:1, turns:turns(1,1) })
  assert.deepEqual(loadProgress({ stars:-1, stamps:32, decor:'3' }), { stars:0, stamps:0, decor:0, turns:turns() })
})

test('the journey keeps the original five stamp bits and follows the intended order', () => {
  assert.deepEqual(challenges, ['math', 'hanzi', 'letters', 'boat', 'ducks'])
  assert.deepEqual(journey.map(({ kind }) => kind), challenges)
  assert.deepEqual(journeyProgress(0), {
    completed:[false,false,false,false,false],
    completedCount:0,
    nextIndex:0,
  })
  assert.deepEqual(journeyProgress(31), {
    completed:[true,true,true,true,true],
    completedCount:5,
    nextIndex:-1,
  })
})

test('out-of-order stamps remain complete while the next missing journey step is recommended', () => {
  let progress = award(award(loadProgress(), 'math'), 'letters')
  assert.equal(progress.stamps, 5)
  assert.deepEqual(journeyProgress(progress.stamps), {
    completed:[true,false,true,false,false],
    completedCount:2,
    nextIndex:1,
  })

  progress = award(progress, 'hanzi')
  assert.equal(journeyProgress(progress.stamps).nextIndex, 3)
})

test('replaying an activity grants another star without changing other journey stamps', () => {
  let progress = loadProgress()
  progress = award(progress, 'math')
  progress = award(progress, 'math')

  assert.equal(progress.stars, 2)
  assert.equal(progress.stamps, 1)
  assert.equal(journeyProgress(progress.stamps).nextIndex, 1)
})

test('all journey activities can be collected and invalid stamp values reset safely', () => {
  let progress = loadProgress()
  for (const { kind } of journey) progress = award(progress, kind)
  assert.equal(progress.stamps, 31)
  assert.equal(journeyProgress(progress.stamps).completedCount, journey.length)
  assert.equal(journeyProgress(progress.stamps).nextIndex, -1)

  for (const invalid of [-1, 32, '3', null, NaN]) {
    assert.deepEqual(journeyProgress(invalid), {
      completed:[false,false,false,false,false],
      completedCount:0,
      nextIndex:0,
    })
  }
})

test('星星解锁装扮，最后一枚新印章单独触发彩虹桥', () => {
  const fresh = loadProgress()
  const first = award(fresh, 'boat')
  assert.deepEqual(roundReward(fresh, first), {
    earnedStar:true, decoration:'花丛', rainbow:false, guide:'math'
  })
  assert.deepEqual(roundReward(first, award(first, 'boat')), {
    earnedStar:true, decoration:'彩旗', rainbow:false, guide:undefined
  })
  const four = loadProgress({ stars:7, stamps:29, decor:16 })
  const all = award(four, 'hanzi')
  assert.equal(roundReward(four, all).rainbow, true)
  assert.equal(roundReward(all, award(all, 'hanzi')).rainbow, false)
  assert.equal(all.decor, 16)
  const capped = { ...four, stars:9999 }
  assert.deepEqual(roundReward(capped, award(capped, 'hanzi')), {
    earnedStar:false, decoration:undefined, rainbow:true, guide:undefined
  })
})

test('从乐园带星回岛可以解锁装扮，不改变路线', () => {
  const old = loadProgress({ stars:4, stamps:15, decor:7 })
  assert.deepEqual(roundReward(old, { ...old, stars:5 }), {
    earnedStar:true, decoration:'蝴蝶', rainbow:false, guide:undefined
  })
})

test('each three-step round awards one star, stamps are unique and decorations do not cost stars', () => {
  let p=loadProgress()
  assert.equal(toggleDecor(p,0),p)
  p=award(p,'math')
  assert.deepEqual(p,{stars:1,stamps:1,decor:0,turns:turns(1)})
  p=toggleDecor(p,0)
  assert.equal(toggleDecor(p,1),p)
  p=award(p,'hanzi')
  p=award(p,'letters')
  p=award(p,'letters')
  assert.deepEqual(p,{stars:4,stamps:7,decor:1,turns:turns(1,1,2)})
  p=toggleDecor(p,2)
  assert.deepEqual(toggleDecor(p,0),{stars:4,stamps:7,decor:4,turns:turns(1,1,2)})
  assert.equal(award(p,'invalid'),p)
  assert.equal(award({...p,stars:9999},'math').stars,9999)
})

test('a wrong answer or repeated tap does not advance a round', () => {
  for(const subject of ['hanzi','letters']){
    const round=quiz(subject)
    assert.equal(new Set(round.items.map(q=>q.answer)).size,3)
    for(let i=0;i<3;i++){
      const q=round.items[i]
      assert.equal(q.options.length,2)
      assert.equal(new Set(q.options).size,2)
      assert.ok(q.options.includes(q.answer))
      assert.equal(choose(round,i,q.options.find(v=>v!==q.answer)),false)
      assert.equal(round.count,i)
      assert.ok(choose(round,i,q.answer))
      assert.equal(choose(round,i,q.answer),false)
    }
    assert.equal(round.count,3)
    assert.equal(choose(round,3,undefined),false)
  }
})

test('sea games have independent stamps, while existing houses and stamps are preserved', () => {
  let p = loadProgress({stars:3, stamps:7, decor:7})
  assert.deepEqual(p, {stars:3, stamps:7, decor:7, turns:turns(1,1,1)})
  assert.equal(toggleDecor(p,3),p)
  p = toggleDecor(award(p,'boat'),3)
  assert.deepEqual(p, {stars:4, stamps:15, decor:15, turns:turns(1,1,1,1)})
  p = toggleDecor(award(p,'ducks'),4)
  assert.deepEqual(loadProgress(p), {stars:5, stamps:31, decor:31, turns:turns(1,1,1,1,1)})
  assert.equal(award(p,'boat').stamps,31)
  assert.equal(toggleDecor(p,5),p)
})
