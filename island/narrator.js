// Each turn includes the quiet time after playback. A cancelled turn must
// settle too, so muting mid-answer never holds the game on the same question.
export const pauseMs = 1200
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

export function createNarrator({ native, send, context, enabled, clips }) {
  let sequence = 0, active
  if (native) window.islandSpoken = id => {
    if (active?.id === id) active.finish()
  }

  function stop() {
    if (!active) return
    const line = active
    line.finish()
    line.cancel?.()
  }

  function fallback(line, text) {
    if (native) {
      line.cancel = () => send('stop')
      send('speak', { id:line.id, text, lang:'zh-CN' })
    } else if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'zh-CN'
      utterance.voice = speechSynthesis.getVoices().find(v =>
        /^zh[-_]CN$/i.test(v.lang) && v.localService && /premium|enhanced|高质量/i.test(v.name)) ?? null
      utterance.pitch = 1
      utterance.rate = .86
      utterance.onend = utterance.onerror = line.finish
      line.cancel = () => speechSynthesis.cancel()
      speechSynthesis.speak(utterance)
    } else line.finish()
  }

  async function play(line, text) {
    try {
      const data = clips[text]
      const ctx = data && context()
      if (ctx) {
        if (ctx.state !== 'running') await ctx.resume()
        const bytes = Uint8Array.from(atob(data), ch => ch.charCodeAt(0))
        const buffer = await ctx.decodeAudioData(bytes.buffer)
        if (active !== line) return
        const source = ctx.createBufferSource()
        source.buffer = buffer
        source.connect(ctx.destination)
        source.onended = line.finish
        line.cancel = () => source.stop()
        source.start()
        return
      }
    } catch (error) {
      console.warn('小岛配音播放失败，改用系统语音', text, error)
    }
    if (active === line) fallback(line, text)
  }

  function say(text, { immediate = false } = {}) {
    if (immediate) stop()
    // 快速作答时保留正在说的题干和画面反馈，不在原话中间插入另一句。
    if (active) return active.ready
    if (!enabled()) return wait(pauseMs)
    const line = { id:++sequence }
    active = line
    line.ready = new Promise(resolve => {
      // Some devices don't signal completion when the speech engine is unavailable.
      const timer = setTimeout(stop, Math.max(8000, 500 * text.length + 2000))
      line.finish = () => {
        if (active !== line) return
        clearTimeout(timer)
        active = undefined
        resolve()
      }
    }).then(() => wait(pauseMs))
    play(line, text).catch(error => {
      console.warn('系统语音播放失败', text, error)
      line.finish()
    })
    return line.ready
  }

  return { say, stop }
}
