let ctx: AudioContext | undefined
let timer: ReturnType<typeof setInterval> | undefined
let step = 0
function note(hz: number, length: number, volume: number) {
  if (!ctx) return
  const tone = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime
  tone.type = 'sine'
  tone.frequency.value = hz
  gain.gain.setValueAtTime(.00001, now)
  gain.gain.exponentialRampToValueAtTime(volume, now + .12)
  gain.gain.exponentialRampToValueAtTime(.00001, now + length)
  tone.connect(gain).connect(ctx.destination)
  tone.start()
  tone.stop(now + length)
}
export async function setMusic(on: boolean) {
  if (timer) clearInterval(timer)
  if (!on) { await ctx?.suspend(); return }
  ctx ??= new AudioContext()
  await ctx.resume()
  const phrase = () => note([220, 329.63, 293.66, 246.94, 196, 293.66][step++ % 6], 2.7, .037)
  phrase()
  timer = setInterval(phrase, 2300)
}
export function chime() { if (ctx?.state === 'running') { note(523.25, 1, .06); note(659.25, 1.6, .035) } }
