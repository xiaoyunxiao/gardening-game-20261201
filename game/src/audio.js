// Moonlight Garden — tiny synthesized sounds (WebAudio, no audio files).
// Each effect is a short oscillator blip so the game needs no assets.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, vol, when = 0) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ac.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur + 0.02);
}

export function playSound(name, muted) {
  if (muted) return;
  try {
    if (name === 'plant') {
      tone(520, 0.12, 'sine', 0.12);
      tone(780, 0.14, 'sine', 0.08, 0.06);
    } else if (name === 'water') {
      tone(880, 0.1, 'sine', 0.06);
      tone(660, 0.12, 'sine', 0.06, 0.08);
      tone(440, 0.14, 'sine', 0.05, 0.16);
    } else if (name === 'harvest') {
      tone(660, 0.1, 'triangle', 0.12);
      tone(880, 0.1, 'triangle', 0.12, 0.07);
      tone(1174, 0.18, 'triangle', 0.12, 0.14);
    } else if (name === 'coin') {
      tone(1320, 0.1, 'sine', 0.1);
      tone(1760, 0.16, 'sine', 0.1, 0.07);
    } else if (name === 'day') {
      tone(392, 0.2, 'sine', 0.09);
      tone(523, 0.25, 'sine', 0.09, 0.14);
    } else if (name === 'moth') {
      tone(220, 0.16, 'square', 0.04);
      tone(180, 0.2, 'square', 0.04, 0.1);
    } else if (name === 'error') {
      tone(160, 0.14, 'square', 0.05);
    }
  } catch {
    // Sound is garnish; a failure must never break the game.
  }
}
