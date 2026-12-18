import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {destinations} from './tasks.js'
import {lessonRound, checkPick} from './lessons.js'
import lines from './voice/lines.json' with {type:'json'}

test('每个任务三题，玩法、画面、离线语音和可选答案一致', () => {
  const prompts = new Set()
  for (const {kind,lessons} of destinations) {
    for(let turn=0;turn<36;turn++) {
      const round = lessonRound(kind,turn)
      assert.equal(round.title,lessons[turn%3])
      assert.equal(round.items.length,3)
      for (const item of round.items) {
        prompts.add(item.prompt)
        assert.ok(lines[item.prompt],item.prompt)
        assert.ok(item.choices.length>=2 && item.choices.length<=5)
        assert.ok(item.choices.every(value=>value.count>=1 && value.count<=5 && value.label))
        const answers = item.solution.map(index=>item.choices[index])
        if (item.collect) {
          assert.deepEqual(answers,item.cue)
          assert.equal(answers.length,item.choices.filter(option=>option.color===item.cue[0].color).length)
        } else if (item.prompt.startsWith('flowers-')) {
          const counts = item.choices.map(option => option.count)
          const key = item.prompt.split('-')[1]
          const goal = key==='more' ? Math.max(...counts) : key==='less' ? Math.min(...counts) : Number(key)
          assert.equal(answers[0].count,goal)
          assert.equal(counts.filter(n=>n===goal).length,1)
        } else if (item.prompt==='shell-pattern') {
          const parts = item.cue.slice(0,-1)
          const period = [2,3].find(n=>parts.slice(n).every((value,i)=>value===parts[i]))
          assert.ok(period)
          assert.equal(answers[0],parts[parts.length%period])
        } else if (item.numbers) {
          const [op,a,b] = item.prompt.split('-')
          const total = op==='minus'?a-b:Number(a)+Number(b)
          assert.equal(answers[0].count,total)
          assert.equal(item.cue.filter(value=>value.kind==='star'&&!value.removed).length,total)
          assert.equal(new Set(item.choices.map(option=>option.count)).size,3)
        } else {
          assert.deepEqual(answers,item.cue)
        }
      }
    }
  }
  for (const prompt of prompts) {
    assert.ok(readFileSync(new URL('./voice/'+prompt+'.mp3',import.meta.url)).length>500,prompt)
  }
})

test('点错不丢已完成的步骤，采花不计重复，串珠和记忆按图示顺序', () => {
  for(const {kind} of destinations) {
    for(let turn=0;turn<9;turn++) {
      for(const item of lessonRound(kind,turn).items) {
        const picked = []
        for (const invalid of [NaN,null,-1,99,'0']) assert.equal(checkPick(item,picked,invalid),'ignore')
        const solution = item.collect ? [...item.solution].reverse() : item.solution
        for(const [i,index] of solution.entries()){
          const wrong = item.choices.findIndex((_,j)=> item.collect ? !solution.includes(j) : j!==index)
          assert.equal(checkPick(item,picked,wrong),'retry')
          assert.deepEqual(picked,solution.slice(0,i))
          assert.equal(checkPick(item,picked,index),i===solution.length-1?'complete':'continue')
          if(item.collect) assert.equal(checkPick(item,picked,index),'ignore')
        }
        assert.equal(checkPick(item,picked,solution[0]),'ignore')
      }
    }
  }
})

test('难度从颜色到组合特征，再到两至四步记忆，重玩会改变目标', () => {
  assert.deepEqual(lessonRound('valley',0).items.map(i=>i.solution.length),[2,3,4])
  assert.deepEqual(lessonRound('bay',0).items.map(i=>i.choices.length),[3,4,4])
  assert.deepEqual(lessonRound('castle',2).items.map(i=>i.memory && i.solution.length),[2,3,4])
  for(const {kind} of destinations) {
    for(let i=0;i<3;i++){
      const goals = turn=>lessonRound(kind,turn).items.map(({prompt,cue})=>[prompt,cue])
      assert.notDeepEqual(goals(i),goals(i+3))
    }
  }
  assert.throws(()=>lessonRound('boat',0),RangeError)
  assert.throws(()=>lessonRound('valley',-1),RangeError)
})
