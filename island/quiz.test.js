import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { quiz, choose } from './tasks.js'

const subjects = ['hanzi', 'letters']
const targets = round => round.items.map(item => item.target)

test('第一次是两选一，做完后切换题型，相邻轮没有重复的学习目标', () => {
  for (const kind of subjects) {
    const rounds = Array.from({ length:12 }, (_, turn) => quiz(kind, turn))
    assert.equal(rounds[0].items[0].mode, kind === 'hanzi' ? 'picture-to-character' : 'uppercase-to-lowercase')
    assert.equal(new Set(rounds.slice(0, 4).flatMap(targets)).size, 12)
    const firstCycle = rounds.slice(0, 8).flatMap(round => round.items)
    for (const target of new Set(firstCycle.map(item => item.target))) {
      const modes = firstCycle.filter(item => item.target === target).map(item => item.mode)
      assert.equal(modes.length, 2)
      assert.notEqual(modes[0], modes[1])
    }
    for (const [index, round] of rounds.entries()) {
      assert.equal(round.items.length, 3)
      assert.equal(new Set(targets(round)).size, 3)
      assert.equal(new Set(round.items.map(item => item.mode)).size, 1)
      if (index > 0) {
        assert.notEqual(round.items[0].mode, rounds[index-1].items[0].mode)
        assert.ok(targets(round).every(target => !targets(rounds[index-1]).includes(target)))
      }
      for (const [step, item] of round.items.entries()) {
        assert.equal(item.options.length, 2)
        assert.equal(new Set(item.options).size, 2)
        assert.ok(item.options.includes(item.answer))
        assert.equal(choose(round, step, item.options.find(value => value !== item.answer)), false)
        assert.equal(choose(round, step, item.answer), true)
        assert.equal(choose(round, step, item.answer), false)
      }
    }
  }
})

test('所有题目的提示、反馈和图片都具备离线资源', () => {
  const voiceDir = new URL('./voice/', import.meta.url)
  const lines = JSON.parse(readFileSync(new URL('lines.json', voiceDir), 'utf8'))
  const shell = readFileSync(new URL('./shell.html', import.meta.url), 'utf8')
  const symbols = new Set([...shell.matchAll(/<symbol id="([^"]+)"/g)].map(match => match[1]))
  for (const kind of subjects) {
    for (let turn = 0; turn < 8; turn++) {
      for (const item of quiz(kind, turn).items) {
        for (const key of [item.prompt, item.feedback]) {
          assert.ok(lines[key]?.trim(), '缺少台词 ' + key)
          assert.ok(statSync(new URL(key+'.mp3', voiceDir)).size > 0)
        }
        if (item.icon) assert.ok(symbols.has(item.icon))
        if (item.mode === 'character-to-picture') {
          assert.ok(item.options.every(value => symbols.has(value) && item.optionLabels[value]))
        }
      }
    }
  }
})
