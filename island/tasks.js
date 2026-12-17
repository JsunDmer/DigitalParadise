// 印章位属于旧存档，调整推荐顺序时不能跟着改变。
export const companions = ['math', 'hanzi', 'letters']
export const challenges = [...companions, 'boat', 'ducks']
export const journey = [
  { kind:'math', symbol:'apple', title:'摘苹果', goal:'和小熊一起数到 3' },
  { kind:'hanzi', symbol:'fish', title:'看图认字', goal:'和小猫看图找汉字' },
  { kind:'letters', symbol:'abc', title:'字母配对', goal:'和小狐狸配对大小写字母' },
  { kind:'boat', symbol:'sailboat', title:'找图形', goal:'开小船找爱心、星星和圆圈' },
  { kind:'ducks', symbol:'duck', title:'小鸭排队', goal:'帮小鸭从大到小排队' }
]
export const captions = ['花丛', '彩旗', '气球', '风车', '蝴蝶']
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

export function loadProgress(input, oldStars = 0) {
  const stars = validStars(input?.stars) ? input.stars : validStars(oldStars) ? oldStars : 0
  return {
    stars,
    stamps: validMask(input?.stamps) ? input.stamps : (stars ? 1 : 0),
    decor: validMask(input?.decor) ? input.decor & maskFor(stars) : 0
  }
}

export function award(progress, subject) {
  const index = challenges.indexOf(subject)
  if (index < 0) return progress
  return {
    ...progress,
    stars: Math.min(9999, progress.stars + 1),
    stamps: progress.stamps | (1 << index)
  }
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
  ['水','水滴','water'], ['木','木头','log'], ['山','大山','mountain'],
  ['月','月亮','moon'], ['鱼','小鱼','fish'], ['鸟','小鸟','bird']
]
const letters = ['A', 'B', 'C', 'M', 'O', 'T'].map(letter => [letter.toLowerCase(), letter])

function shuffle(list) {
  const result = [...list]
  for (let i=result.length-1; i>0; i--) {
    const j = Math.floor(Math.random() * (i+1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function quiz(subject) {
  const pool = subject === 'hanzi' ? pictures : letters
  const items = shuffle(pool).slice(0,3).map(([answer, label, icon]) => {
    const other = shuffle(pool.filter(([value]) => value !== answer))[0][0]
    return { answer, label, icon, options:shuffle([answer, other]) }
  })
  return { items, count:0 }
}

export function choose(round, step, value) {
  const item = round.items[step]
  if (!item || round.count !== step || value !== item.answer) return false
  round.count++
  return true
}
