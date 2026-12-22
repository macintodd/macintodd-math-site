// Read-aloud for the game room. Uses the nicest English voice the device already has.
// iPads sound much better with an "Enhanced" or "Premium" voice (Settings → Accessibility → Spoken Content → Voices → English).
let chosen: SpeechSynthesisVoice | null = null

/** Higher score = more natural sounding. Names are the voices Apple, Google and Microsoft ship. */
export function voiceScore(v: {name: string; lang: string; localService?: boolean}) {
  const name = v.name.toLowerCase(), lang = v.lang.toLowerCase().replace('_', '-')
  if (!lang.startsWith('en')) return -1
  // Novelty voices on Apple devices sound robotic or silly.
  if (/(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|fred|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley)/.test(name)) return 0
  let score = 1
  if (lang === 'en-us') score += 3
  else if (lang === 'en-gb' || lang === 'en-au') score += 2
  if (/(premium|enhanced|natural|neural|siri)/.test(name)) score += 10
  if (/(samantha|ava|allison|susan|zoe|evan|nicky|joelle|aria|jenny|google us english|serena|karen|moira)/.test(name)) score += 4
  return score
}

function pickVoice() {
  if (chosen || typeof window === 'undefined' || !('speechSynthesis' in window)) return chosen
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null
  chosen = [...voices].sort((a, b) => voiceScore(b) - voiceScore(a))[0] ?? null
  return chosen
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {chosen = null; pickVoice()})
}

/** Speak like a friendly grown-up: a little slower, natural pitch, short pauses between sentences. */
export function say(text: string, on = true) {
  if (!on || typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    const synth = window.speechSynthesis
    synth.cancel()
    const voice = pickVoice()
    // Speaking sentence by sentence gives natural pauses instead of one rushed line.
    for (const part of text.split(/(?<=[.!?])\s+/).filter(Boolean)) {
      const u = new SpeechSynthesisUtterance(part.replace(/!/g, '.'))
      if (voice) {u.voice = voice; u.lang = voice.lang}
      u.rate = 0.9
      u.pitch = 1.05
      synth.speak(u)
    }
  } catch {}
}
