import lines from './voice/lines.json'
import { choose, companions, journey, journeyProgress, challenges, captions, loadProgress, maskFor, quiz, toggleDecor, award, roundReward, validStars } from './tasks.js'

const $ = id => document.getElementById(id)
const saveKey = 'rainbow-island-progress-v2'
const decorLines = ['add-flower', 'add-flags', 'add-balloon', 'add-wind', 'add-wing']

function browserProgress() {
  try {
    return loadProgress(JSON.parse(localStorage.getItem(saveKey)), Number(localStorage.getItem('rainbow-island-reward-v1')))
  } catch (error) {
    console.warn('读取小岛存档失败', error)
    return loadProgress()
  }
}

export function activities({ native, send, say, chime, sound, display, pause, celebrate, decorations, greet }) {
  let saved = native ? loadProgress() : browserProgress()
  let completedGames = new Set()
  let round, topic, pending = false
  const stamps = [...document.querySelectorAll('.pin,.sticker')]
  const props = [...document.querySelectorAll('.prop')]
  const dots = [...$('dots').children]

  function persist() {
    if (native) return
    try {
      localStorage.setItem(saveKey, JSON.stringify(saved))
    } catch (error) {
      console.warn('保存小岛进度失败', error)
      $('albumDetail').textContent = '这次的进度只能保留到关闭页面'
    }
  }

  const stops = journey.map(({ kind, symbol }) => {
    const button = document.createElement('button')
    button.className = 'journeyDot'
    button.dataset.kind = kind
    // 所有图案都来自内置的 SVG 图集。
    button.innerHTML = '<svg aria-hidden="true"><use href="#' + symbol + '"/></svg>'
    button.onclick = () => play(kind)
    $('journeyDots').append(button)
    return button
  })
  const markers = [...stamps, ...stops].map(el => {
    const index = journey.findIndex(stop => stop.kind === el.dataset.kind)
    const label = el.getAttribute('aria-label') || journey[index].goal
    return { el, index, label }
  })

  function render(reward) {
    const { completed, completedCount, nextIndex } = journeyProgress(saved.stamps)
    const next = journey[nextIndex]
    const countText = completedCount + ' / ' + journey.length
    $('total').textContent = saved.stars
    decorations(saved, { complete: !next, reveal: !!reward?.rainbow, nextKind: next?.kind })
    $('home').classList.toggle('ready', saved.decor !== maskFor(saved.stars))
    $('journeyCount').textContent = countText
    $('journeyAlbum').setAttribute('aria-label', '打开印章册，已集齐 ' + completedCount + ' 枚，共 ' + journey.length + ' 枚')
    $('journeyTask').textContent = next ? next.title : '装扮小屋'
    $('journeyNext').setAttribute('aria-label', next ? '下一站，' + next.goal + '，完成后获得印章' : '彩虹桥已点亮，装扮小屋')
    $('journeyNext').onclick = next ? () => play(next.kind) : showDecor
    for (const { el, index, label } of markers) {
      const current = index === nextIndex
      el.classList.toggle('current', current)
      el.classList.toggle('stamped', completed[index])
      el.setAttribute('aria-label', label + (completed[index] ? '，已完成' : current ? '，下一站' : ''))
    }
    props.forEach((el, index) => {
      const locked = index >= saved.stars
      el.setAttribute('aria-disabled', String(locked))
      el.setAttribute('aria-pressed', String(!!(saved.decor & (1 << index))))
      el.querySelector('span').textContent = locked ? (index+1) + ' 星解锁' : captions[index]
    })
    $('albumTitle').textContent = '小岛印章  ' + countText
    $('albumDetail').textContent = next ? '集齐五枚印章，彩虹桥就会升起来！' : '五枚印章都收齐啦！'
    if (native) $('albumDetail').textContent += ' · 已玩过 ' + completedGames.size + ' / 18 个乐园游戏'
  }

  function page(name,guide) {
    round = undefined
    if (pending) {
      pending = false
      saveRound(topic)
    }
    $('quiz').hidden = name !== 'hanzi' && name !== 'letters'
    $('album').hidden = name !== 'album'
    $('studio').hidden = name !== 'decor'
    $('task').hidden = name !== 'math' && name !== 'map'
    $('leave').hidden = name === 'map'
    $('left').hidden = name !== 'map'
    $('mapLabels').hidden = name !== 'map'
    $('journey').hidden = name !== 'map'
    $('more').hidden = !native || !companions.includes(name)
    $('message').hidden = true
    $('pop').hidden = true
    document.body.dataset.page = name
    display(name,guide)
  }

  function showDecor() {
    page('decor')
    const info = saved.stars ? lines.home : lines.locked
    $('studioTitle').textContent = info
    say(info)
  }

  props.forEach((el, i) => {
    el.onclick = () => {
      const next = toggleDecor(saved, i)
      if (next === saved) {
        const info = '再得 ' + (i + 1 - saved.stars) + ' 颗星，就有' + captions[i] + '啦！'
        $('studioTitle').textContent = info
        say(lines.locked)
        return
      }
      saved = next
      render()
      send('decor', saved.decor)
      persist()
      const added = !!(saved.decor & (1 << i))
      const info = (added ? '放好' : '收起') + captions[i] + '啦！'
      $('studioTitle').textContent = info
      chime(added ? 784 : 523)
      say(added ? lines[decorLines[i]] : lines.remove, { immediate:true })
    }
  })

  function saveRound(kind) {
    const previous = saved
    saved = award(saved, kind)
    const reward = roundReward(previous, saved)
    send('round', { kind, turn:previous.turns[kind] })
    render(reward)
    persist()
    return reward
  }

  function complete(kind) {
    pending = false
    const reward = saveRound(kind)
    page('map')
    celebrate(kind, reward)
  }

  function showQuestion() {
    const step = round.count
    const item = round.items[step]
    const current = round
    const prompt = lines[item.prompt]
    const feedback = lines[item.feedback]
    $('instruction').textContent = {
      'picture-to-character':'看图找汉字',
      'character-to-picture':'看字找图片',
      'uppercase-to-lowercase':'找小写字母',
      'lowercase-to-uppercase':'找大写字母',
    }[item.mode]
    $('question').setAttribute('aria-label', '听提示，' + item.label)
    $('question').onclick = () => { if (current === round && step === round.count) say(prompt) }
    $('clue').classList.toggle('sky', item.icon === 'cloud')
    $('clue').textContent = item.icon ? '' : item.label
    if (item.icon) {
      // 图标名称来自内置题库中的 SVG。
      $('clue').innerHTML = '<svg aria-hidden="true"><use href="#' + item.icon + '"/></svg>'
    }
    $('options').replaceChildren()
    $('quiz').dataset.kind = topic
    function fillDots() {
      dots.forEach((dot,i) => dot.classList.toggle('filled', i < round.count))
      $('dots').setAttribute('aria-label', '完成 ' + round.count + ' 题，共 3 题')
    }
    fillDots()
    for (const value of item.options) {
      const button = document.createElement('button')
      button.className = 'answer'
      if (item.optionLabels) {
        button.classList.add('picture-answer')
        button.setAttribute('aria-label', item.optionLabels[value])
        button.innerHTML = '<svg aria-hidden="true"><use href="#' + value + '"/></svg>'
      } else button.textContent = value
      $('options').append(button)
      button.onclick = () => {
        if (round !== current || step !== round.count) return
        if (!choose(round, step, value)) {
          button.classList.add('wrong')
          for (const other of $('options').children) {
            if (other !== button) other.classList.add('guide')
          }
          $('instruction').textContent = '再试一次吧！'
          say(lines.retry)
          return
        }
        button.classList.remove('guide')
        button.classList.add('correct')
        $('instruction').textContent = '找到了！'
        greet(topic)
        fillDots()
        chime([523,659,784][step])
        pending = round.count === round.items.length
        say(feedback).then(() => {
          if (round !== current) return
          if (round.count === round.items.length) complete(topic)
          else showQuestion()
        })
      }
    }
    say(prompt)
  }

  function play(kind,guide) {
    if (!challenges.includes(kind)) return
    page(kind,guide)
    topic = kind
    if (!companions.includes(kind)) return
    greet(kind)
    if (kind === 'math') return
    round = quiz(kind, saved.turns[kind])
    showQuestion()
  }

  for (const el of stamps) el.onclick = () => play(el.dataset.kind)
  $('home').onclick = $('dress').onclick = $('prize').onclick = showDecor
  $('journeyAlbum').onclick = $('stars').onclick = () => {
    page('album')
    say(lines.album)
  }
  $('leave').onclick = () => page('map')
  $('more').onclick = () => {
    if (!native || !topic) return
    page('map')
    pause(true)
    send('games', topic)
  }
  window.restoreIsland = (stars, enabled, decor, completedIds, stamps, turns) => {
    if (!native) return
    saved = loadProgress({ stars, stamps, decor, turns })
    completedGames = new Set(Array.isArray(completedIds) ? completedIds : [])
    sound(enabled === true)
    render()
    $('boot').hidden = true
  }
  window.islandResume = () => pause(false)
  window.returnFromGame = (stars, id) => {
    if (!native) return
    pause(false)
    if (!validStars(stars) || stars < saved.stars || typeof id !== 'string') return
    completedGames.add(id)
    const previous = saved
    saved = { ...saved, stars }
    const reward = roundReward(previous, saved)
    render(reward)
    page('map')
    celebrate('', reward)
  }
  render()
  return {
    play,
    turn: kind => saved.turns[kind],
    complete,
    saveRound,
    showDecor,
    map: () => page('map'),
  }
}
