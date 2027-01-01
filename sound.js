/* Music and sound effects, all made here from notes: no audio files. Needs a tap before iPhones allow any sound.
   Sound.wake()  Sound.music(name)  Sound.fx.name()  Sound.wonder(id)  Sound.on = {music, fx} */
const Sound = (() => {
  const on = { music: true, fx: true }, RATE = 32000;
  let ac = null, musicBus, fxBus, echo, keeper = null, want = null, cur = null, noiseBuf = null, ambT = 0;
  const cache = {};

  /* ---------- iPhone: play through the silent switch ----------
     Safari treats Web Audio as "ambient", which the switch on the side mutes. Newer versions take audioSession;
     on older ones a looping silent <audio> element moves the page to the playback channel. */
  function silentWav() { const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, s) => [...s].forEach((c, i) => b[o + i] = c.charCodeAt(0)); w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); }
  const wanted = () => on.music || on.fx;
  function hold() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
    if (!keeper) { keeper = document.createElement('audio'); keeper.loop = true; keeper.setAttribute('playsinline', ''); keeper.setAttribute('x-webkit-airplay', 'deny'); keeper.src = silentWav(); }
    if (keeper.paused) keeper.play().catch(() => { });
  }
  function wake() {
    if (!wanted() || document.hidden) return;
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { ac = new C(); } catch { return; }
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; lim.connect(ac.destination);
      musicBus = ac.createGain(); musicBus.gain.value = .55; musicBus.connect(lim); fxBus = ac.createGain(); fxBus.gain.value = .9; fxBus.connect(lim);
      echo = ac.createGain(); echo.gain.value = .3; const d = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter(); d.delayTime.value = .19; fb.gain.value = .38; lp.frequency.value = 2600; echo.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(fxBus);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
      ambT = setInterval(ambient, 2600);
    }
    hold(); if (ac.state !== 'running') ac.resume().then(start, () => { }); else start();
  }
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { keeper?.pause(); ac.suspend().catch(() => { }); } else wake(); });

  /* ---------- effects ---------- */
  const live = () => ac && on.fx && ac.state === 'running';
  // f: from pitch, to pitch, length, loudness, wave, delay, vibrato depth and speed
  function v(f0, f1, d, vol = .15, w = 'sine', dly = 0, vd = 0, vs = 6, wet = true) {
    if (!live()) return; const n = ac.currentTime + dly, o = ac.createOscillator(), q = ac.createGain(); o.type = w; o.frequency.setValueAtTime(f0, n); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, n + d);
    if (vd) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vs; lg.gain.value = vd; l.connect(lg).connect(o.frequency); l.start(n); l.stop(n + d + .05); }
    q.gain.setValueAtTime(.0001, n); q.gain.linearRampToValueAtTime(vol, n + Math.min(.02, d * .25)); q.gain.exponentialRampToValueAtTime(.0005, n + d); o.connect(q); q.connect(fxBus); if (wet) q.connect(echo); o.start(n); o.stop(n + d + .05);
  }
  function hiss(d, vol, f0, f1 = f0, dly = 0, Q = 1.2) { if (!live()) return; const n = ac.currentTime + dly, s = ac.createBufferSource(), b = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = 'bandpass'; b.Q.value = Q; b.frequency.setValueAtTime(f0, n); b.frequency.exponentialRampToValueAtTime(f1, n + d); q.gain.setValueAtTime(.0001, n); q.gain.linearRampToValueAtTime(vol, n + d * .25); q.gain.exponentialRampToValueAtTime(.0005, n + d); s.connect(b).connect(q).connect(fxBus); s.start(n, Math.random() * .5); s.stop(n + d + .05); }
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const bell = (m, dly = 0, vol = .13, d = .7) => { v(hz(m), hz(m), d, vol, 'sine', dly); v(hz(m) * 3.01, hz(m) * 3.01, d * .35, vol * .28, 'sine', dly); };
  const run = (ns, gap, vol = .12, d = .6) => ns.forEach((m, i) => bell(m, i * gap, vol, d));
  const R = Math.random, fx = {
    tap: () => { v(620, 880, .07, .13, 'triangle', 0, 0, 0, false); },
    pop: () => { v(300, 900, .09, .2, 'sine'); bell(88, .06, .06, .3); },
    build: () => { v(190, 70, .14, .36, 'triangle', 0, 0, 0, false); hiss(.08, .3, 900, 400); bell(76, .09, .1); bell(83, .16, .1); },
    dress: () => { hiss(.2, .22, 1800, 5200); run([79, 84], .07, .09, .4); },
    colour: () => { v(420, 760, .12, .12, 'sine'); v(560, 1010, .12, .08, 'sine', .05); },
    coin: () => { bell(88, 0, .12, .16); bell(93, .07, .14, .5); },
    treasure: () => run([84, 88, 91, 96], .055, .1, .5),
    buy: () => { hiss(.05, .3, 3200); hiss(.05, .3, 2600, 2600, .09); run([79, 84, 88, 91, 96], .07, .11, .7); bell(100, .42, .08, 1); },
    win: () => { run([72, 76, 79, 84, 88], .085, .13, .8);[72, 79, 84].forEach(m => bell(m, .5, .08, 1.3)); },
    magic: () => { for (let i = 0; i < 18; i++) bell([72, 74, 76, 79, 81][i % 5] + 12 * Math.floor(i / 5) * .8 + (i > 14 ? 5 : 0), i * .045, .07, .7); hiss(.9, .1, 2500, 9000); [72, 76, 79, 84].forEach(m => bell(m, .9, .1, 1.8)); },
    wish: i => { bell([72, 74, 76, 79, 81, 84, 86, 88][i % 8], 0, .16, .9); bell([72, 74, 76, 79, 81, 84, 86, 88][i % 8] + 12, .05, .06, .6); },
    fall: () => { v(2400, 420, 1.7, .09, 'sine', 0, 40, 9); hiss(1.8, .13, 7000, 900); for (let i = 0; i < 9; i++) bell(100 - i * 3, i * .17, .06, .5); },
    baby: () => { [[520, 760], [700, 980], [640, 900]].forEach((p, i) => v(p[0], p[1], .16, .17, 'triangle', .1 + i * .2, 14, 11)); run([84, 88, 91, 96], .09, .1, 1); },
    giggle: (small = 0) => { const b = small ? 760 : 470; for (let i = 0; i < 4; i++) v(b * (1.25 - i * .07) * (.95 + R() * .1), b * (.95 - i * .05), .1, .17, 'triangle', i * .105, 0, 0, false); },
    step: () => { hiss(.06, .11, 500 + R() * 260, 260); },
    munch: () => { for (let i = 0; i < 4; i++) { hiss(.09, .3, 1300, 500, i * .42); v(260, 180, .09, .12, 'triangle', i * .42 + .03); } bell(84, 1.9, .1); bell(88, 2, .1); },
    bubbles: () => { hiss(.9, .24, 900, 2600); for (let i = 0; i < 18; i++) { const f = 400 + R() * 900; v(f, f * 1.9, .08, .11, 'sine', .2 + i * .15 + R() * .08); } },
    cuddle: () => { v(300, 380, .5, .13, 'triangle', 0, 10, 5); v(380, 300, .6, .13, 'triangle', .5, 10, 5); run([76, 79, 84], .2, .08, 1); },
    lullaby: () => [[79, 0], [76, .42], [72, .84], [74, 1.26], [76, 1.68], [72, 2.1], [67, 2.6]].forEach(([m, d]) => bell(m, d, .13, 1.3)),
    door: () => { v(170, 120, .1, .3, 'triangle'); v(300, 420, .3, .05, 'sawtooth', .08, 12, 18); bell(84, .3, .1); },
    page: () => hiss(.22, .3, 1500, 5000), pick: () => v(360, 620, .1, .15, 'triangle'), drop: () => { v(210, 95, .12, .3, 'triangle', 0, 0, 0, false); }, no: () => { v(300, 210, .18, .14, 'triangle'); },
    go: () => run([72, 76, 79], .08, .12, .5), open: () => run([76, 79, 83, 88], .1, .1, .9), bubble: () => { const f = 420 + R() * 800; v(f, f * 1.8, .08, .12); }, water: () => hiss(.16, .14, 2400, 3400), rub: () => hiss(.13, .2, 1500 + R() * 500, 3200), bite: () => { hiss(.1, .34, 1300, 500); v(260, 170, .1, .14, 'triangle', .03); }, pet: id => { ({ kitten: () => { v(700, 950, .2, .15, 'triangle'); v(950, 620, .3, .15, 'triangle', .19); }, puppy: () => { v(420, 260, .1, .24, 'triangle'); v(450, 270, .11, .24, 'triangle', .19); }, duck: () => { v(560, 420, .1, .12, 'sawtooth'); v(560, 420, .1, .12, 'sawtooth', .17); }, dragon: () => W2.dragon(), minidrag: () => W2.dragon(), rhino: () => { v(230, 330, .16, .2, 'triangle'); v(330, 250, .2, .18, 'triangle', .17); }, lamb: () => v(520, 480, .45, .1, 'sawtooth', 0, 34, 12), mini: () => fx.giggle(1), foxcub: () => W2.fox() }[id] || (() => { v(900, 1300, .16, .1, 'triangle'); v(1300, 620, .5, .11, 'triangle', .16, 70, 13); }))(); }, hop: () => v(340, 760, .16, .16, 'sine'), hurt: () => { v(420, 170, .28, .2, 'triangle', 0, 20, 12); }, splash: () => { hiss(.35, .3, 1300, 500); v(500, 200, .2, .1); }, note: i => { const m = [67, 72, 76, 79][i]; v(hz(m), hz(m), .45, .2, 'triangle'); bell(m + 12, 0, .1, .6); }, place: () => { v(240, 120, .12, .3, 'triangle'); bell(84, .04, .09, .4); }, perfect: () => run([84, 88, 91], .06, .12, .6),
  };
  const buzz = (n, f = 1400) => { for (let i = 0; i < n; i++) v(f + R() * 700, f * 1.5 + R() * 700, .07, .07, 'sine', i * .09); };
  const WS = { // a voice for each wonder
    sunflower: () => { fx.giggle(); fx.giggle(1); }, butterflies: () => { for (let i = 0; i < 10; i++) bell(84 + [0, 2, 4, 7, 9, 12][Math.floor(R() * 6)], i * .1, .07, .5); }, snail: () => { v(240, 420, .35, .16, 'triangle', 0, 12, 7); v(420, 260, .45, .16, 'triangle', .38, 12, 7); }, ladybirds: () => [72, 74, 76, 77, 79, 79].forEach((m, i) => v(hz(m), hz(m), .11, .14, 'triangle', i * .13 + (i === 5 ? .25 : 0))), balloon: () => { hiss(1.2, .3, 500, 300); v(500, 900, .9, .08, 'sine', .3); }, unicorn: () => { v(900, 1300, .16, .1, 'triangle'); v(1300, 620, .6, .12, 'triangle', .16, 70, 13); run([84, 88, 91, 96, 100], .08, .08, .9); },
    glowcaps: () => [60, 67, 72, 76, 79].forEach((m, i) => v(hz(m), hz(m), 1.4, .09, 'sine', i * .16, 4, 5)), owl: () => { v(400, 370, .22, .24, 'sine', 0); v(400, 330, .6, .26, 'sine', .34, 8, 6); }, hedgehog: () => { for (let i = 0; i < 6; i++) hiss(.05, .2, 2200 + R() * 900, 1500, i * .08); v(700, 900, .1, .12, 'triangle', .55); v(800, 1050, .12, .12, 'triangle', .7); }, lanterns: () => run([72, 79, 76, 84, 81, 88], .15, .1, 1.3), fox: () => { v(620, 880, .09, .17, 'triangle'); v(700, 980, .1, .17, 'triangle', .15); run([76, 79, 81, 84], .11, .08, .3); }, fairydoor: () => { for (let i = 0; i < 3; i++) { v(260, 170, .07, .3, 'triangle', i * .16); } run([88, 91, 95, 100, 103], .07, .08, .8); },
    whale: () => { v(150, 290, 1.1, .26, 'sine', 0, 7, 4); v(290, 170, 1.4, .24, 'sine', 1.05, 9, 4); hiss(.7, .2, 2200, 900, .2); }, crab: () => { for (let i = 0; i < 6; i++) hiss(.03, .4, 2800, 2200, i * .1 + (i > 2 ? .12 : 0), 5); bell(93, .8, .1); }, fish: () => { for (let i = 0; i < 4; i++) { v(500 + i * 90, 1200 + i * 120, .09, .15, 'sine', i * .17); hiss(.13, .13, 1600, 3200, i * .17 + .05); } }, shellsong: () => { v(130, 220, .5, .14, 'triangle'); run([79, 83, 86, 91], .13, .12, 1.4); }, mermaid: () => [[659, 784, 0], [784, 988, .4], [988, 880, .8], [784, 784, 1.2]].forEach(p => v(p[0], p[1], .55, .13, 'sine', p[2], 11, 5.5)), ship: () => { hiss(1.5, .24, 400, 1100); v(330, 330, .3, .1, 'triangle', .3); v(440, 440, .6, .1, 'triangle', .6); },
    aurora: () => [60, 64, 67, 71, 74, 79].forEach((m, i) => v(hz(m), hz(m) * 1.004, 2.2, .07, 'sine', i * .2, 3, 4)), shooting: () => { for (let i = 0; i < 4; i++) v(2600 - i * 200, 700, .45, .07, 'sine', i * .22); run([96, 100, 103], .1, .07, .8); }, moonbunny: () => { v(420, 820, .14, .16, 'sine'); v(420, 820, .14, .16, 'sine', .3); v(1000, 1250, .09, .1, 'triangle', .52); v(1050, 1300, .09, .1, 'triangle', .65); }, jellies: () => { for (let i = 0; i < 6; i++) v(260 + i * 45, 420 + i * 70, .3, .12, 'sine', i * .19, 14, 6); }, moonflower: () => run([67, 71, 74, 79, 83, 86, 91], .11, .1, 1.5), dragon: () => { v(150, 210, .35, .2, 'triangle', 0, 14, 17); for (let i = 0; i < 8; i++) { const f = 420 + R() * 500; v(f, f * 1.8, .1, .12, 'sine', .35 + i * .12); } },
  };
  const W2 = WS;
  function ambient() { // soft sounds of the place, now and then
    if (!live() || document.hidden || R() < .35) return; const p = want;
    if (p === 'meadow') { const f = 2300 + R() * 900; for (let i = 0; i < 2 + R() * 3; i++) v(f * (1 + R() * .15), f * (.85 + R() * .4), .09, .028, 'sine', i * .13); }
    if (p === 'wood') R() < .5 ? (v(390, 360, .2, .04), v(390, 330, .5, .045, 'sine', .3)) : hiss(1.8, .035, 700, 1300);
    if (p === 'bay') hiss(2.4, .11, 420, 1000, 0, .6);
    if (p === 'hill') for (let i = 0; i < 6; i++) v(3900, 3900, .045, .012, 'sine', i * .075 + (i > 2 ? .2 : 0), 0, 0, false);
  }

  /* ---------- music ----------
     Each tune: bpm, eighths in a bar, semitones up from C, chords, and one bar of melody per chord. c-b is the lower octave, C-B the upper, a dot holds. */
  const CH = { C: [48, 64, 67, 72], Dm: [50, 65, 69, 74], Em: [52, 64, 67, 71], F: [53, 65, 69, 72], G: [43, 62, 67, 71], Am: [45, 64, 69, 72], Fm: [53, 65, 68, 72], E: [52, 64, 68, 71], C7: [48, 64, 70, 72] };
  const TUNES = {
    home: { bpm: 100, n: 8, key: 0, lead: .15, beat: 1, ch: 'C Am F G C Am F G F G Em Am Dm G C C', mel: 'e.g.C.g. a.e.c.e. f.a.C.a. g...b... E.C.g.C. a.C.a.e. f.g.a.f. g....... a.C.F.C. b.D.G.D. E.b.g.b. C...a... d.f.a.f. g.b.D.b. C...E.g. C.......' },
    meadow: { bpm: 132, n: 6, key: 5, lead: .15, beat: 1, ch: 'C G Am Em F C Dm G C G Am Em F G C C F G Em Am Dm G C C', mel: 'E.D.C. D.b.g. C.b.a. b.g.e. a.g.f. g.e.c. f.e.d. g..... E.D.C. D.b.g. C.b.a. b.g.e. a.b.C. D.C.b. C..... C..... F.E.C. D.b.D. E.b.g. a.C.E. D.C.a. b.a.g. C.g.e. c.....' },
    wood: { bpm: 92, n: 8, key: -3, lead: .14, beat: 2, ch: 'Am Am F E Am Am Dm E F C Dm Am F C E Am', mel: 'a..e.a.C b.a.e... f..a.C.a .g#....e. a..e.a.C E.D.C... D..C.a.f e....... C..a.f.a g..e.C.. D.C.a.f. e...a... C..D.C.a g..C.E.. D.C.b... a.......'.replace('g#', 'G').replace('.G....e.', 'b....e..') },
    bay: { bpm: 78, n: 8, key: 2, lead: .14, beat: 0, ch: 'F C F C Dm Am G C F Em Dm Am F G C C', mel: 'a...C... g...e... a..C.D.C E....... D..C.a.. C...e... d.e.g.b. C....... F...E.C. b...g... a..b.C.a E....... D.C.a.f. g...D... C....... ........' },
    hill: { bpm: 66, n: 8, key: 4, lead: .15, beat: 0, ch: 'C Em F Fm C Am Dm G F G Em Am F Fm C C', mel: 'G...E... b...D... C...a.C. C....... E..D.C.. a...e... f.a.D.C. b....... A...F... G...D... E..D.b.. C....... a.C.F.E. C...g... C....... ........' },
    sweet: { bpm: 126, n: 8, key: 5, lead: .14, beat: 2, ch: 'C G Am F C G F C F C Dm G C Am G C', mel: 'e.g.e.C. D.b.g... C.C.b.a. f.a.C... E.C.g.E. D.b.D... C.a.f.a. g.e.c... a.C.a.f. g.C.E... D.C.a.f. g.b.D... E.E.C.g. a.C.E... D.g.b.D. C.......' },
    snow: { bpm: 88, n: 6, key: 7, lead: .15, beat: 1, ch: 'C Am F G C Am F G Em Am Dm G F G C C', mel: 'g..C.g E..C.. a..C.a g..... G..E.C a..C.E D.C.a. b..... E..b.g a..C.. f.a.D. b.g... a.C.F. E.D.b. C..... ......' },
    coral: { bpm: 72, n: 8, key: -2, lead: .14, beat: 0, ch: 'F Am Dm C F G Em Am F C Dm Am F G C C', mel: 'C...a.f. e...a... f.a.D.C. g....... a.C.F.E. D...b... g.b.E.D. C....... F..E.C.a g...E... D.C.a.f. e....... a...C.F. D...G... E....... ........' },
    cloud: { bpm: 108, n: 6, key: 2, lead: .14, beat: 1, ch: 'F G Em Am Dm G C C F G Em Am Dm G C C', mel: 'a.C.F. G...D. E.b.g. a...C. D.F.D. b...g. C.E.G. E..... F.E.C. D.b.D. E...G. C..... D.C.a. b.D.b. C..... ......' },
    play: { bpm: 144, n: 8, key: 2, lead: .13, beat: 1, ch: 'C C F G C Am Dm G F C F C Dm G C C', mel: 'g.C.g.e. g.C.E... F.E.C.a. b.D.G... E.C.g.C. a.C.E... D.F.D.a. b.g.b.D. C.a.f.a. g.e.g.C. a.C.F.a. G.E.C... D.D.F.D. b.D.G... C.E.G.E. C.......' },
  };
  const NM = { c: 60, d: 62, e: 64, f: 65, g: 67, a: 69, b: 71, C: 72, D: 74, E: 76, F: 77, G: 79, A: 81, B: 83 };
  function compose(id) {
    if (cache[id]) return cache[id]; const t = TUNES[id], e = 30 / t.bpm, ch = t.ch.split(' '), mel = t.mel.split(' '), bar = e * t.n, len = Math.round(bar * ch.length * RATE), tail = RATE * 3;
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, oc = new O(1, len + tail, RATE), out = oc.createGain(); out.connect(oc.destination);
    const dl = oc.createDelay(1), df = oc.createGain(), dw = oc.createGain(), dlp = oc.createBiquadFilter(); dl.delayTime.value = e * 1.5; df.gain.value = .32; dw.gain.value = .28; dlp.frequency.value = 2200; dw.connect(dl); dl.connect(dlp); dlp.connect(df); df.connect(dl); dlp.connect(out);
    const note = (m, at, d, vol, w, atk = .006, wet = false) => { const o = oc.createOscillator(), q = oc.createGain(); o.type = w; o.frequency.value = hz(m + t.key); q.gain.setValueAtTime(.0001, at); q.gain.linearRampToValueAtTime(vol, at + atk); q.gain.exponentialRampToValueAtTime(.0004, at + d); o.connect(q); q.connect(out); if (wet) q.connect(dw); o.start(at); o.stop(at + d + .02); };
    const pad = (m, at, d, vol) => { const o = oc.createOscillator(), q = oc.createGain(), f = oc.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = hz(m + t.key); o.detune.value = m % 2 ? 5 : -5; f.frequency.value = 1100; q.gain.setValueAtTime(0, at); q.gain.linearRampToValueAtTime(vol, at + d * .3); q.gain.setValueAtTime(vol, at + d * .75); q.gain.linearRampToValueAtTime(0, at + d + .3); o.connect(f).connect(q).connect(out); o.start(at); o.stop(at + d + .35); };
    const nb = oc.createBuffer(1, 3200, RATE), nd = nb.getChannelData(0); for (let i = 0; i < 3200; i++) nd[i] = (Math.random() * 2 - 1) * Math.exp(-i / 420);
    const tick = (at, vol) => { const s = oc.createBufferSource(), f = oc.createBiquadFilter(), q = oc.createGain(); s.buffer = nb; f.type = 'highpass'; f.frequency.value = 5000; q.gain.value = vol; s.connect(f).connect(q).connect(out); s.start(at); };
    ch.forEach((c, b) => { const N = CH[c], t0 = b * bar;
      N.slice(1).forEach(m => pad(m, t0, bar, .035));
      if (t.n === 6) { note(N[0], t0, e * 3, .2, 'triangle', .01); [2, 4].forEach(k => N.slice(1).forEach(m => note(m, t0 + k * e, .3, .045, 'triangle'))); }
      else { note(N[0], t0, e * 4, .2, 'triangle', .01); if (t.beat) note(N[0] + 7, t0 + e * 4, e * 3, .13, 'triangle', .01); const arp = [0, 1, 2, 3, 2, 1, 2, 1]; for (let k = 0; k < 8; k++) if (t.beat || k % 2 === 0 || k > 4) note(N[arp[k]] + (k ? 0 : 12), t0 + k * e, t.beat === 2 ? .22 : .7, .05, 'sine', .006, !t.beat); }
      if (t.beat) for (let k = 0; k < t.n; k++) if (t.n === 6 ? k % 2 === 0 && k : k % 2) tick(t0 + k * e, .05);
      const m = mel[b]; for (let k = 0; k < t.n; k++) { const n = NM[m[k]]; if (!n) continue; let h = 1; while (k + h < t.n && m[k + h] === '.') h++; const d = Math.max(.8, h * e * 1.5), up = n + 12, w = t0 + k * e; note(up, w, d, t.lead, 'sine', .004, true); note(up + 12, w, d * .5, t.lead * .3, 'sine', .003); note(up + 24, w, .12, t.lead * .16, 'sine', .002); if (!t.beat) note(n, w, d, t.lead * .45, 'triangle', .02); }
    });
    return cache[id] = new Promise((res, rej) => { oc.oncomplete = ev => { const src = ev.renderedBuffer.getChannelData(0), buf = ac.createBuffer(1, len, RATE), o = buf.getChannelData(0); let pk = 0; for (let i = 0; i < len; i++) { o[i] = src[i] + (i < tail ? src[len + i] : 0); pk = Math.max(pk, Math.abs(o[i])); } for (let i = 0; i < len; i++) o[i] *= .85 / pk; res(buf); }; try { oc.startRendering()?.catch?.(rej); } catch (x) { rej(x); } });
  }
  function stop(d = .9) { if (!cur) return; const c = cur, n = ac.currentTime; cur = null; c.q.gain.cancelScheduledValues(n); c.q.gain.setValueAtTime(c.q.gain.value, n); c.q.gain.linearRampToValueAtTime(0, n + d); c.s.stop(n + d + .05); }
  function start() {
    if (!ac) return; if (!on.music || !want) return stop(.3); if (cur?.id === want) return; const id = want;
    compose(id).then(buf => { if (want !== id || !on.music || cur?.id === id) return; stop(); const s = ac.createBufferSource(), q = ac.createGain(), n = ac.currentTime; s.buffer = buf; s.loop = true; q.gain.setValueAtTime(0, n); q.gain.linearRampToValueAtTime(1, n + .7); s.connect(q).connect(musicBus); s.start(); cur = { id, s, q }; }).catch(() => { delete cache[id]; });
  }
  for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
  return { on, fx, v, bell, hiss, tunes: TUNES, wake, wonder: id => WS[id]?.(), voices: WS, music(id) { want = id; if (ac) start(); }, quiet(q) { if (ac) musicBus.gain.setTargetAtTime(q ? .16 : .55, ac.currentTime, .25); }, refresh() { if (!wanted()) { stop(.1); keeper?.pause(); } else { wake(); start(); } }, compose, state: () => ({ ctx: ac?.state, cur: cur?.id, want, keeper: keeper && !keeper.paused, tap: ac && musicBus }), get ac() { return ac; }, get buses() { return [musicBus, fxBus]; } };
})();
