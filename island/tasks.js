// 印章位属于旧存档，调整推荐顺序时不能跟着改变。
export const companions = ['math', 'hanzi', 'letters']
export const challenges = [...companions, 'boat', 'ducks']
export const journey = [
  { kind:'math', symbol:'apple', title:'摘苹果', goal:'帮小熊挑苹果，数一数' },
  { kind:'hanzi', symbol:'fish', title:'看图认字', goal:'和小猫配对图片和汉字' },
  { kind:'letters', symbol:'abc', title:'字母配对', goal:'和小狐狸配对大小写字母' },
  { kind:'boat', symbol:'sailboat', title:'找图形', goal:'开小船找不同的图形' },
  { kind:'ducks', symbol:'duck', title:'小鸭排队', goal:'帮小鸭按大小排队' }
]
export const captions = ['花丛', '彩旗', '气球', '风车', '蝴蝶']
export const islands = [
  { kind:'map', level:1, name:'彩虹小岛', stars:0, lessons:journey.map(stop => stop.title) },
  { kind:'valley', level:2, name:'花蜜谷', stars:5, lessons:['按颜色采花','比比多少','数一数花朵'] },
  { kind:'bay', level:3, name:'珊瑚湾', stars:8, lessons:['海底寻宝','接着排一排','串贝壳项链'] },
  { kind:'castle', level:4, name:'星光城', stars:11, lessons:['合在一起','还剩几个','星光记忆'] }
]
export const destinations = islands.slice(1)
export const destination = kind => destinations.find(place => place.kind === kind)
export const maskFor = stars => (1 << Math.min(stars, captions.length)) - 1
export const validStars = n => Number.isSafeInteger(n) && n >= 0 && n <= 9999
const validMask = n => Number.isInteger(n) && n >= 0 && n < (1 << challenges.length)

export function journeyProgress(stamps) {
  const safeStamps = validMask(stamps) ? stamps : 0
  const completed = journey.map(({ kind }) => !!(safeStamps & (1 << challenges.indexOf(kind))))
  return {
    completed,
    completedCount: completed.filter(Boolean).length,
    nextIndex: completed.indexOf(false)
  }
}

// 上一版只记录印章，已盖章的站从第二轮开始。小游戏也会发星，不能用总星数推算轮次。
export function readTurns(input, stamps, stars) {
  const turns = Object.fromEntries(challenges.map((kind, index) => {
    const value = input?.[kind]
    const completed = !!(stamps & (1 << index))
    return [kind, completed ? (Number.isSafeInteger(value) && value > 0 ? value : 1) : 0]
  }))
  // 旧版只有五站。未开放的岛不采纳存档中预填的轮次。
  for (const place of destinations) {
    const value = input?.[place.kind]
    if (!Number.isSafeInteger(value) || value <= 0 ||
        !route({stars, stamps, turns})[place.level - 1].open) break
    turns[place.kind] = value
  }
  return turns
}

// 等级只从奖励和通关情况推导，避免升级旧存档时另存的等级和实际进度冲突。
export function route({stars, stamps, turns}) {
  const first = journeyProgress(stamps)
  let previousDone = true
  return islands.map(place => {
    const open = previousDone && stars >= place.stars
    const turn = open ? turns[place.kind] ?? 0 : 0
    const total = place.lessons.length
    const done = place.level === 1 ? first.completedCount : Math.min(turn, total)
    const lesson = place.level === 1 ? first.nextIndex : turn % total
    previousDone = open && done === total
    return { ...place, open, done, total, lesson, complete:previousDone }
  })
}

export function loadProgress(input, oldStars = 0) {
  const stars = validStars(input?.stars) ? input.stars : validStars(oldStars) ? oldStars : 0
  const stamps = validMask(input?.stamps) ? input.stamps : (stars ? 1 : 0)
  return {
    stars, stamps,
    turns: readTurns(input?.turns, stamps, stars),
    decor: validMask(input?.decor) ? input.decor & maskFor(stars) : 0
  }
}

export function award(progress, subject) {
  const index = challenges.indexOf(subject)
  const place = destination(subject)
  if (index < 0 && (!place || !route(progress)[place.level-1].open)) return progress
  const turn = progress.turns[subject] ?? 0
  // 计数溢出时仍保留已通关状态和下一道任务的位置。
  let nextTurn = turn + 1
  if (!Number.isSafeInteger(nextTurn)) {
    nextTurn = place ? place.lessons.length + nextTurn % place.lessons.length : 1
  }
  return {
    ...progress,
    turns: { ...progress.turns, [subject]: nextTurn },
    stars: Math.min(9999, progress.stars + 1),
    stamps: place ? progress.stamps : progress.stamps | (1 << index)
  }
}

// 同一轮的消息只结算一次。原生端用本地进度推算奖励，不接收网页指定的星数。
export function applyRound(progress, message) {
  const { kind, turn } = message ?? {}
  if ((!challenges.includes(kind) && !destination(kind)) || (progress.turns[kind] ?? 0) !== turn) return progress
  return award(progress, kind)
}

export const orchardRounds = [
  { amount:3, yellow:false, prompt:'orchard' },
  { amount:2, yellow:true, prompt:'orchard-gold-two' },
  { amount:1, yellow:false, prompt:'orchard-one' },
  { amount:3, yellow:true, prompt:'orchard-gold-three' },
  { amount:2, yellow:false, prompt:'orchard-two' },
  { amount:1, yellow:true, prompt:'orchard-gold-one' }
]

export function orchardRound(turn) {
  const task = orchardRounds[turn % orchardRounds.length]
  const colors = shuffle([0,1,2].map(i => i < task.amount ? task.yellow : !task.yellow))
  return { ...task, colors }
}

// 星星可重复获得，彩虹桥只在补齐最后一枚新印章时升起。
export function roundReward(previous, current) {
  const newStamp = previous.stamps !== current.stamps
  const { nextIndex } = journeyProgress(current.stamps)
  const earnedStar = current.stars > previous.stars
  return {
    earnedStar,
    decoration: earnedStar ? captions[current.stars - 1] : undefined,
    rainbow: newStamp && nextIndex === -1,
    guide: newStamp ? journey[nextIndex]?.kind : undefined
  }
}

export function toggleDecor(progress, index) {
  if (!Number.isInteger(index) || index < 0 || index >= captions.length || progress.stars <= index) return progress
  return { ...progress, decor: progress.decor ^ (1 << index) }
}

const pictures = [
  ['水','水滴','water'], ['山','大山','mountain'], ['鱼','小鱼','fish'],
  ['木','木头','log'], ['月','月亮','moon'], ['鸟','小鸟','bird'],
  ['花','小花','flower'], ['云','白云','cloud'], ['船','小船','sailboat'],
  ['星','星星','medal'], ['日','太阳','sun'], ['车','小汽车','toy-car']
]
const letters = ['A','C','O','B','M','T','D','E','H','F','K','L']

export function shuffle(list) {
  const result = [...list]
  for (let i=result.length-1; i>0; i--) {
    const j = Math.floor(Math.random() * (i+1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function quiz(subject, turn = 0) {
  const isHanzi = subject === 'hanzi'
  const pool = isHanzi ? pictures : letters
  const index = Number.isSafeInteger(turn) && turn >= 0 ? turn % 8 : 0
  const reverse = index % 2 === 1
  // 每四轮覆盖 12 个目标。下一次交换相邻两组，让同一组换题型。
  const group = (index % 4) ^ (index >= 4 ? 1 : 0)
  const peers = pool.slice(group*3, group*3+3)
  const items = shuffle(peers).map(target => {
    // 干扰项从本组取，第一轮不会提前出现后几组的新内容。
    const other = shuffle(peers.filter(entry => entry !== target))[0]
    if (isHanzi) {
      const [char, pictureName, symbol] = target
      const answer = reverse ? symbol : char
      return {
        target:char,
        mode:reverse ? 'character-to-picture' : 'picture-to-character',
        label:reverse ? char : pictureName,
        icon:reverse ? undefined : symbol,
        answer,
        options:shuffle([answer, other[reverse ? 2 : 0]]),
        optionLabels:reverse ? { [symbol]:pictureName, [other[2]]:other[1] } : undefined,
        prompt:reverse ? 'picture-' + symbol : symbol,
        feedback:'yes-' + symbol,
      }
    }
    const key = target.toLowerCase()
    const answer = reverse ? target : key
    return {
      target,
      mode:reverse ? 'lowercase-to-uppercase' : 'uppercase-to-lowercase',
      label:reverse ? key : target,
      answer,
      options:shuffle([answer, reverse ? other : other.toLowerCase()]),
      prompt:(reverse ? 'upper-' : 'letter-') + key,
      feedback:reverse ? 'yes-upper-' + key : 'yes-' + key,
    }
  })
  return { items, count:0 }
}

export function choose(round, step, value) {
  const item = round.items[step]
  if (!item || round.count !== step || value !== item.answer) return false
  round.count++
  return true
}
