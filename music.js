// Background "thinking" music, made in the browser (original tune, no audio files).
// Plays softly while a question is open; a short sting on reveals and score pages.
// Browsers only allow sound after a tap or key press, so it starts on the first one.
const Music = (() => {
  let ctx = null, master = null, playing = false, timer = null, nextT = 0, step = 0, wantOn = false;
  let muted = localStorage.getItem("trivia_music") === "off";
  const BPM = 132, EIGHTH = 60 / BPM / 2;
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);   // MIDI note number to frequency
  // Four chords, two times through (second time the tune climbs higher): C, A minor, F, G
  const ROOTS = [48, 45, 41, 43];
  const TUNE = [
    [67, 72, 76, 72, 67, 72, 76, 79], [69, 72, 76, 72, 69, 72, 76, 81],
    [65, 69, 72, 69, 65, 69, 72, 77], [67, 71, 74, 71, 74, 79, 77, 74],
    [72, 76, 79, 76, 72, 79, 76, 72], [72, 76, 81, 76, 72, 81, 76, 69],
    [69, 72, 77, 72, 69, 77, 72, 69], [71, 74, 79, 74, 79, 74, 71, 67]
  ];
  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    sync();
  }
  function tone(freq, t, len, type, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.02);
  }
  function tick(t, vol) {
    const n = Math.floor(ctx.sampleRate * 0.03), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = "highpass"; f.frequency.value = 6000; g.gain.value = vol;
    s.buffer = b; s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  function schedule() {
    while (nextT < ctx.currentTime + 0.15) {
      const bar = Math.floor(step / 8) % 8, e = step % 8, root = ROOTS[bar % 4];
      tone(hz(TUNE[bar][e]), nextT, 0.22, "triangle", 0.22);                       // plucky tune
      if (e % 2 === 0) tone(hz(root + (e % 4 === 0 ? 0 : 7)), nextT, 0.34, "sine", 0.5);   // oom-pah bass
      tick(nextT + EIGHTH / 2, e % 2 ? 0.12 : 0.06);                               // light shaker
      nextT += EIGHTH; step++;
    }
  }
  function startLoop() {
    if (playing || !ctx) return; playing = true;
    step = 0; nextT = ctx.currentTime + 0.05;
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0.16, ctx.currentTime, 0.2);
    timer = setInterval(schedule, 25); schedule();
  }
  function stopLoop() {
    if (!playing || !ctx) return; playing = false;
    master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    const t = timer; setTimeout(() => { if (!playing) clearInterval(t); }, 1200);
  }
  function sync() {
    if (!ctx || ctx.state !== "running") return;
    if (wantOn && !muted) startLoop(); else stopLoop();
    paint();
  }
  // A short bright "ta-da" for reveals and score pages
  function sting() {
    if (!ctx || muted || ctx.state !== "running") return;
    const g0 = master.gain, t = ctx.currentTime + 0.3;
    g0.cancelScheduledValues(ctx.currentTime); g0.setTargetAtTime(0.16, ctx.currentTime, 0.05);
    [72, 76, 79].forEach((n, k) => tone(hz(n), t + k * 0.09, 0.25, "square", 0.08));
    [72, 76, 79, 84].forEach(n => tone(hz(n), t + 0.3, 0.9, "triangle", 0.12));
    if (!playing) g0.setTargetAtTime(0, t + 1.3, 0.3);
  }
  // Keep the speakers up for a one-off sound even when the loop is off
  function boost(until) {
    const g0 = master.gain;
    g0.cancelScheduledValues(ctx.currentTime); g0.setTargetAtTime(0.16, ctx.currentTime, 0.05);
    if (!playing) g0.setTargetAtTime(0, ctx.currentTime + until, 0.3);
  }
  // A snare drum roll that speeds up, for a big reveal
  function drumroll(secs) {
    if (!ctx || muted || ctx.state !== "running") return;
    boost(secs + 0.4);
    let t = ctx.currentTime + 0.05; const end = t + secs;
    while (t < end) {
      const k = (t - ctx.currentTime) / secs;
      const n = Math.floor(ctx.sampleRate * 0.06), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (let j = 0; j < n; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / n, 3);
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.7; g.gain.value = 0.35 + 0.5 * k;
      src.buffer = b; src.connect(f); f.connect(g); g.connect(master); src.start(t);
      t += 0.09 - 0.055 * k;
    }
    tone(hz(36), end, 0.6, "sine", 0.9);   // boom at the end
  }
  // A goofy "wah wah wah waaah" for last place, then a little ta-da
  function wahwah() {
    if (!ctx || muted || ctx.state !== "running") return;
    boost(4.2);
    const t0 = ctx.currentTime + 0.1;
    [[67, 0, 0.42], [66, 0.48, 0.42], [65, 0.96, 0.42], [64, 1.44, 1.4]].forEach(([n, at, len], k) => {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = t0 + at;
      o.type = "sawtooth"; o.frequency.setValueAtTime(hz(n - 12), t);
      if (k === 3) {   // wobble on the last note
        const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 6; lg.gain.value = 6;
        l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + len);
        o.frequency.linearRampToValueAtTime(hz(n - 13), t + len);
      }
      f.type = "lowpass"; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1400, t + 0.12); f.frequency.linearRampToValueAtTime(700, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.05); g.gain.setValueAtTime(0.35, t + len - 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.05);
    });
    const t = t0 + 3.1;
    [72, 76, 79].forEach((n, k) => tone(hz(n), t + k * 0.09, 0.25, "square", 0.08));
    [72, 76, 79, 84].forEach(n => tone(hz(n), t + 0.3, 0.9, "triangle", 0.12));
  }
  function want(on) { if (wantOn !== on) { wantOn = on; sync(); } }
  function toggle() { muted = !muted; localStorage.setItem("trivia_music", muted ? "off" : "on"); unlock(); sync(); paint(); }
  function paint() { const b = document.getElementById("musicBtn"); if (b) b.textContent = muted ? "Music off" : "Music on"; }
  function addButton() {
    if (document.getElementById("musicBtn")) return;
    const b = document.createElement("button"); b.id = "musicBtn"; b.type = "button";
    b.style.cssText = "position:fixed;top:10px;right:12px;z-index:60;font:600 14px system-ui,sans-serif;padding:7px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(17,30,58,.55);color:#fff;cursor:pointer";
    b.onclick = e => { e.stopPropagation(); toggle(); b.blur(); };
    document.body.appendChild(b); paint();
  }
  ["pointerdown", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, unlock, { passive: true }));
  if (document.body) addButton(); else document.addEventListener("DOMContentLoaded", addButton);
  return { want, sting, drumroll, wahwah, toggle, unlock };
})();
