import { atlasArt } from './atlasArt.js'
import { islands, route } from './tasks.js'
import lines from './voice/lines.json'

const $ = id => document.getElementById(id)
export function createAtlas({ play, page, say, progress }) {
  const buttons = islands.map((place, i) => {
    const button = document.createElement('button')
    button.className = 'destination'
    button.dataset.island = place.kind
    button.innerHTML = '<span class="rank">'+place.level+' 级</span>'+atlasArt[i]+
      '<strong>'+place.name+'</strong><span class="islandProgress"></span><span class="islandAction"></span>'
    button.onclick = () => {
      const itinerary = route(progress())
      const stop = itinerary[i]
      if (!stop.open) {
        const prev = itinerary[i-1]
        const remaining = Math.max(0,stop.stars-progress().stars)
        const tasks = prev.complete ? [] : ['完成'+prev.name+'的'+(i===1?'五站':'三个任务')]
        if (remaining) tasks.push('再得 '+remaining+' 颗星')
        $('atlasHint').textContent = tasks.join('，')+'，就能去'+stop.name+'啦！'
        say(lines['need-'+prev.kind],{immediate:true})
        return
      }
      if (i === 0) page('map')
      else play(stop.kind)
    }
    $('islands').append(button)
    return button
  })
  function render() {
    const itinerary = route(progress())
    const next = itinerary.find(place => !place.complete)
    const highest = itinerary.filter(place => place.open).length
    $('levelText').textContent = next ? highest+' 级' : '王冠'
    $('levelIcon').setAttribute('href',next?'#atlasMap':'#crown')
    $('explore').setAttribute('aria-label','探险地图，当前 '+highest+' 级'+(next?'':'，已获得星星王冠'))
    $('atlasHint').textContent = !next ? '星星王冠到手啦！选一座小岛再玩吧。' :
      next.open ? '下一站 · '+next.name+' · '+next.lessons[next.lesson] : '再得 '+(next.stars-progress().stars)+' 颗星，就能去'+next.name+'啦！'
    for (const [i,stop] of itinerary.entries()) {
      const button = buttons[i]
      button.classList.toggle('locked', !stop.open)
      button.classList.toggle('recommended', stop.open && next === stop)
      button.setAttribute('aria-disabled',String(!stop.open))
      const action = button.querySelector('.islandAction')
      const status = button.querySelector('.islandProgress')
      status.textContent = stop.open ? (i===0?'印章 ':'任务 ')+stop.done+' / '+stop.total :
        '完成'+itinerary[i-1].name
      if (!stop.open) {
        action.innerHTML = '<svg aria-hidden="true"><use href="#lock"/></svg>累计 '+stop.stars+' 星'
      } else {
        action.textContent = stop.complete ? '✓ 再玩一次' : (stop.done?'继续':'出发')+' ›'
      }
    }
    return next
  }
  function show() {
    page('atlas')
    render()
    say(lines.atlas)
  }
  $('explore').onclick = show
  $('toAtlas').onclick = show
  return {render, show}
}
