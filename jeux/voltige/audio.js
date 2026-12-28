/* VOLTIGE — musique et bruitages synthétisés (aucun fichier son). */
(function (G) {
  let ac, mus, fx, comp, noise, song = null, timer = null;
  const opt = { music: true, sfx: true };
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C();
    comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = 0.5; mus.connect(comp);
    fx = ac.createGain(); fx.gain.value = 0.5; fx.connect(comp);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (ac.state !== 'running') ac.resume();
  }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function tone(out, type, f, t, dur, vol, slide, cut) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let n = o;
    if (cut) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(cut / 4, t + dur); o.connect(l); n = l; }
    n.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  function hiss(out, t, dur, vol, freq, type) {
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = noise; f.type = type || 'highpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  const SCALE = [0, 3, 5, 7, 10, 12, 15, 17], DARK = [0, 1, 3, 7, 8, 12, 13, 15];
  function makeSong(def) {
    let s = def.root * 131 + def.bpm;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647, sc = def.boss ? DARK : SCALE;
    /* une phrase de deux mesures : la seconde répond à la première avec une fin différente */
    const motif = () => {
      const a = Array.from({ length: 16 }, (_, i) => (r() < (i % 4 === 0 ? 0.9 : 0.4) ? sc[Math.floor(r() * sc.length)] : null));
      return a.concat(a.slice(0, 10), [sc[4], null, sc[3], null, sc[1], null]);
    };
    return { bpm: def.bpm, root: def.root, prog: def.prog, boss: !!def.boss, bells: !!def.noel, a: motif(), b: motif() };
  }
  /* structure en blocs de 8 mesures : intro, thème, montée, explosion */
  function playStep(S, n, t, bus) {
    const i = n % 16, bar = Math.floor(n / 16), sec = Math.floor(bar / 8) % 4, inBar = bar % 8;
    const chord = S.root + S.prog[bar % 4], len = 60 / S.bpm / 4;
    if (S.bells && i % 2 === 0) { hiss(mus, t, 0.05, i % 4 ? 0.05 : 0.1, 8800, 'bandpass'); if (i % 8 === 0) tone(bus, 'sine', hz(chord + 36), t, len * 5, 0.05); }
    const build = sec === 2 && inBar >= 4, drop = sec === 3 || (S.boss && sec === 1);
    const kick = i % 4 === 0 && !build;
    if (kick) {
      tone(mus, 'sine', 160, t, 0.18, 0.95, 40);
      /* le reste de la musique « respire » à chaque coup de grosse caisse */
      bus.gain.setValueAtTime(0.35, t); bus.gain.linearRampToValueAtTime(1, t + len * 3);
    }
    if ((i === 4 || i === 12) && bar > 1) { hiss(mus, t, 0.14, 0.3, 1500); hiss(mus, t + 0.012, 0.09, 0.2, 2600, 'bandpass'); }
    if (i % 2 === 0) hiss(mus, t, i % 4 === 2 ? 0.08 : 0.025, i % 4 === 2 ? 0.16 : 0.09, 7500);
    else if (drop) hiss(mus, t, 0.02, 0.06, 9000);
    if (build && (inBar >= 6 || i % 2 === 0)) hiss(mus, t, 0.05, 0.08 + (inBar - 4) * 0.04 + i * 0.004, 2200);
    if (sec === 2 && inBar === 7 && i === 0) tone(mus, 'sawtooth', 200, t, len * 15.5, 0.07, 1800);
    if (sec === 3 && inBar === 0 && i === 0) hiss(mus, t, 1.3, 0.3, 4000);
    if (i % 4 !== 0 || build) {
      const note = hz(chord - 12 + (i % 8 === 6 ? 12 : 0));
      tone(bus, 'sawtooth', note, t, len * 0.9, 0.2, null, S.boss ? 1500 : 900);
      if (S.boss) tone(bus, 'sawtooth', note * 1.012, t, len * 0.9, 0.12, null, 1500);
    }
    if (i === 0) for (const k of [12, 15, 19]) tone(bus, 'triangle', hz(chord + k), t, len * 15, 0.065);
    if (sec === 0 && bar < 4) { if (i % 2 === 0) tone(bus, 'triangle', hz(chord + 24 + [0, 7, 12, 7][(i / 2) % 4]), t, len * 1.6, 0.1); return; }
    const m = (sec % 2 ? S.b : S.a)[i + (bar % 2) * 16];
    if (m != null && !build) {
      const f = hz(S.root + 24 + m);
      tone(bus, drop ? 'sawtooth' : 'square', f, t, len * 1.7, 0.08, null, 4200);
      if (drop) tone(bus, 'sawtooth', f * 1.008, t, len * 1.7, 0.05, null, 4200);
      tone(bus, 'square', f, t + len * 3, len * 1.2, 0.024, null, 2500);
    }
    if (drop) tone(bus, 'square', hz(chord + 24 + [0, 3, 7, 12][i % 4]), t, len * 0.7, 0.03);
  }
  function start(def, offset) {
    stop(); init(); if (!ac || !opt.music) return;
    const S = makeSong(def), len = 60 / (S.bpm * (def.rate || 1)) / 4, t0 = ac.currentTime + 0.04 - (offset || 0);
    let n = Math.ceil((offset || 0) / len);
    mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setValueAtTime(0.5, ac.currentTime);
    const bus = ac.createGain(); bus.connect(mus);
    song = { S, bus };
    const tick = () => { while (t0 + n * len < ac.currentTime + 0.3) { if (t0 + n * len >= ac.currentTime - 0.01) playStep(S, n, t0 + n * len, bus); n++; } };
    tick(); timer = setInterval(tick, 40);
  }
  function stop() {
    if (timer) clearInterval(timer); timer = null;
    if (mus && song) { const old = mus; old.gain.setTargetAtTime(0.0001, ac.currentTime, 0.02); setTimeout(() => old.disconnect(), 300);
      mus = ac.createGain(); mus.gain.value = 0.5; mus.connect(comp); }
    song = null;
  }
  function sfx(k) {
    if (!ac || !opt.sfx) return; const t = ac.currentTime;
    if (k === 'die') { hiss(fx, t, 0.35, 0.6, 900, 'lowpass'); tone(fx, 'sawtooth', 220, t, 0.3, 0.3, 40); }
    if (k === 'coin') [88, 95, 100].forEach((m, i) => tone(fx, 'square', hz(m), t + i * 0.06, 0.14, 0.18));
    if (k === 'orb') tone(fx, 'triangle', 620, t, 0.12, 0.3, 1240);
    if (k === 'portal') tone(fx, 'sine', 240, t, 0.25, 0.3, 960);
    if (k === 'win') [69, 73, 76, 81, 85, 88].forEach((m, i) => tone(fx, 'square', hz(m), t + i * 0.09, 0.4, 0.2));
    if (k === 'click') tone(fx, 'triangle', 520, t, 0.07, 0.25, 780);
    if (k === 'check') tone(fx, 'sine', 880, t, 0.1, 0.25, 1320);
  }
  const menu = () => start({ bpm: 108, root: 45, prog: [0, -4, 3, -2] }, 0);
  G.VT.audio = { init, start, menu, stop, sfx, opt };
})(window);
