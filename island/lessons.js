import { destination, shuffle } from './tasks.js'

export const hues = {
  red:   { tint:0xff3457, name:'红色' },
  blue:  { tint:0x2289ff, name:'蓝色' },
  gold:  { tint:0xffc211, name:'黄色' },
  violet:{ tint:0xab5bef, name:'紫色' }
}
const labels = {flower:'花', shell:'贝壳', star:'星星', pearl:'珍珠', moon:'月亮', heart:'爱心'}
const colors = ['red','blue','gold']
function toy(kind, color, count = 1) {
  return { kind, color, count, label:(count === 1 ? '' : count + '个') + hues[color].name + labels[kind] }
}
function single(prompt, cue, options, target) {
  const choices = shuffle(options)
  return { prompt, cue, choices, solution:[choices.indexOf(target)] }
}
function quantities(prompt, cue, target, make) {
  const others = shuffle([1,2,3,4,5].filter(n => n !== target.count)).slice(0,2)
  return single(prompt, cue, [target, ...others.map(make)], target)
}

function valley(lesson, step, cycle) {
  const color = colors[(step+cycle)%3]
  const flower = n => toy('flower', color, n)
  if (lesson === 0) {
    const count = step+2
    const others = colors.filter(c => c !== color)
    const choices = shuffle([...Array.from({length:count}, () => flower(1)),
      ...others.slice(0, step === 1 ? 2 : 1).map(c => toy('flower',c))])
    const solution = choices.flatMap((value,i) => value.color === color ? [i] : [])
    return { prompt:'pick-'+color+'-'+count, cue:Array(count).fill(flower(1)), choices, solution, collect:true }
  }
  if (lesson === 1) {
    const pairs = [[[1,3],[2,4],[4,5]],[[1,4],[2,3],[3,5]],[[2,5],[1,2],[3,4]]]
    const groups = pairs[cycle%3][step].map(flower)
    const more = (step+cycle)%2 === 0
    return single(more?'flowers-more':'flowers-less', [], groups, groups[more?1:0])
  }
  const count = [[2,4,5],[1,3,4],[3,5,2]][cycle%3][step]
  return quantities('flowers-'+count, [count,flower(1)], flower(count),flower)
}

function sequence(prompt, options, indexes, memory = false) {
  const choices = shuffle(options)
  const cue = indexes.map(i => options[i])
  return { prompt, choices, cue, solution:cue.map(value => choices.indexOf(value)), memory }
}

function bay(lesson, step, cycle) {
  const kinds = ['shell','star','pearl']
  const offset = (step+cycle)%3
  if (lesson === 0) {
    const kind = kinds[offset], other = kinds[(offset+1)%3]
    const color = colors[(step+2*cycle)%3], alternate = colors[(step+2*cycle+1)%3]
    const target = toy(kind,color)
    const choices = [target,toy(kind,alternate),toy(other,color)]
    if (step) choices.push(toy(other,alternate))
    return single('seek-'+kind+'-'+color, [target], choices, target)
  }
  const pieces = kinds.map((kind,i) => toy(kind,colors[(i+cycle)%3]))
  const [a,b,c] = [0,1,2].map(n => pieces[(n+offset)%3])
  if (lesson === 1) {
    // 先展示两个重复单元，再让孩子补出下一颗。
    const unit = [[a,b],[a,a,b],[a,b,c]][step]
    const visible = [...unit,...unit,...unit.slice(0, (step+cycle)%unit.length)]
    return single('shell-pattern',[...visible,'?'],pieces,unit[visible.length%unit.length])
  }
  return sequence('shell-string',[a,b,c],[[0,1],[1,0,2],[2,0,1,0]][step])
}

function castle(lesson, step, cycle) {
  if (lesson === 2) {
    const icons = [toy('star','gold'),toy('moon','blue'),toy('heart','red'),toy('flower','violet')]
    const pool = icons.map((_,i) => icons[(i+cycle+step)%4]).slice(0,step+2)
    return sequence('remember-sky',pool,[[0,1],[1,0,2],[2,0,3,1]][step],true)
  }
  const sums = [[[1,1],[2,1],[2,3]],[[1,2],[2,2],[4,1]],[[2,1],[3,1],[1,4]]]
  const differences = [[[2,1],[4,2],[5,2]],[[3,1],[4,1],[5,1]],[[3,2],[4,3],[5,3]]]
  const [a,b] = (lesson ? differences : sums)[cycle%3][step]
  const answer = lesson ? a-b : a+b
  const star = n => toy('star','gold',n)
  const stars = n => Array(n).fill(star(1))
  // 减法只画原有的星星，划掉要拿走的部分。
  const cue = lesson ? stars(a).map((value,i) => ({...value,removed:i>=answer})) : [...stars(a),'+',...stars(b)]
  return { ...quantities((lesson?'minus-':'plus-')+a+'-'+b, [...cue,'=','?'],star(answer),star), numbers:true }
}

export function lessonRound(kind, turn) {
  const place = destination(kind)
  if (!place || !Number.isSafeInteger(turn) || turn < 0) throw new RangeError('无效的小岛或轮次')
  const lesson = turn % place.lessons.length
  const cycle = Math.floor(turn / place.lessons.length)
  const make = {valley,bay,castle}[kind]
  return {
    title:place.lessons[lesson], lesson, level:place.level,
    items:[0,1,2].map(step => make(lesson,step,cycle))
  }
}

export function checkPick(item, picked, index) {
  if (picked.length >= item.solution.length || !Number.isInteger(index) || !item.choices[index]) return 'ignore'
  if (item.collect && picked.includes(index)) return 'ignore'
  const correct = item.collect ? item.solution.includes(index) : item.solution[picked.length] === index
  if (!correct) return 'retry'
  picked.push(index)
  return picked.length === item.solution.length ? 'complete' : 'continue'
}
