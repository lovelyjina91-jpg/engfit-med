// 영핏 공포 효과 (무브 게임 · 좀비 게임이 같이 씀)
// 단계: 0 순한맛(깜짝 장면 없음) · 1 보통 · 2 매운맛
// 약속: 피·상처 없음 / 화면을 빠르게 깜빡이지 않음(빛에 민감한 아이 보호) / 소리 크기는 정해진 값을 넘지 않음
export const FEAR_NAMES = ['🙂 순한맛', '😨 보통', '😱 매운맛'];
export function makeFear(c) { // c = {cx, W, H, now, ac(), out(), on(), rr, txt}
  const { cx, W, H, now, rr, txt } = c;
  let L = 1; try { const v = localStorage.getItem('mvFear'); if (v != null) L = Math.max(0, Math.min(2, +v || 0)); } catch (e) {}
  let sc = null, dark = null, peek = null, nextDark = 14, nextPeek = 9, nextAmb = 3, lastScare = -99, eyes = [], dr = null;
  // ---------- 소리 ----------
  function voice(fn) { const A = c.ac(), o = c.out(); if (!A || !o || !c.on()) return; try { fn(A, o, A.currentTime); } catch (e) {} }
  function pan(A, o, v) { if (!A.createStereoPanner) return o; const p = A.createStereoPanner(); p.pan.value = v; p.connect(o); return p; }
  function noise(A, d) { const n = Math.floor(A.sampleRate * d), b = A.createBuffer(1, n, A.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = A.createBufferSource(); s.buffer = b; return s; }
  // 귀 옆에서 속삭이는 소리 (왼쪽 → 오른쪽으로 지나감)
  function whisper(v = .22) { voice((A, o, t) => { const s = noise(A, 2.2), f = A.createBiquadFilter(), g = A.createGain(); f.type = 'bandpass'; f.Q.value = 5; g.gain.value = 0;
    for (let i = 0; i < 9; i++) { const a = t + i * .23; f.frequency.setValueAtTime(1200 + Math.random() * 2400, a); g.gain.setTargetAtTime(v * (.4 + Math.random() * .6), a, .03); g.gain.setTargetAtTime(0, a + .11, .04); }
    s.connect(f).connect(g); if (A.createStereoPanner) { const p = A.createStereoPanner(), d = Math.random() < .5 ? 1 : -1; p.pan.setValueAtTime(-d, t); p.pan.linearRampToValueAtTime(d, t + 2.1); g.connect(p).connect(o); } else g.connect(o); s.start(t); }); }
  function steps(v = .4) { voice((A, o, t) => { const p = pan(A, o, Math.random() < .5 ? -.9 : .9); for (let i = 0; i < 5; i++) { const a = t + i * .52, q = A.createOscillator(), g = A.createGain(); q.frequency.setValueAtTime(92, a); q.frequency.exponentialRampToValueAtTime(38, a + .14); g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(v * (.4 + i * .13), a + .012); g.gain.exponentialRampToValueAtTime(.0001, a + .2); q.connect(g).connect(p); q.start(a); q.stop(a + .22); } }); }
  function creak(v = .1) { voice((A, o, t) => { const q = A.createOscillator(), f = A.createBiquadFilter(), g = A.createGain(), p = pan(A, o, Math.random() * 1.6 - .8); q.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 9;
    q.frequency.setValueAtTime(70, t); for (let i = 1; i < 12; i++) q.frequency.linearRampToValueAtTime(70 + i * 9 + Math.random() * 34, t + i * .11); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * 3, t + .3); g.gain.linearRampToValueAtTime(.0001, t + 1.35); q.connect(f).connect(g).connect(p); q.start(t); q.stop(t + 1.4); }); }
  function shriek(v = .3) { voice((A, o, t) => { [523, 554, 740, 1109].forEach((f, i) => { const q = A.createOscillator(), g = A.createGain(); q.type = 'sawtooth'; q.frequency.setValueAtTime(f, t); q.frequency.linearRampToValueAtTime(f * 1.5, t + .18); q.frequency.linearRampToValueAtTime(f * .7, t + .9); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * .28, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + .95); q.connect(g).connect(o); q.start(t + i * .008); q.stop(t + 1); });
    const s = noise(A, .5), g = A.createGain(); g.gain.setValueAtTime(v * .5, t); g.gain.exponentialRampToValueAtTime(.0001, t + .45); s.connect(g).connect(o); s.start(t); }); }
  // 바닥에 깔리는 불길한 소리 (유령의 집 배경음)
  function drone(on) { const A = c.ac(), o = c.out(); on = !!(on && A && o && c.on()); if (on === !!dr) return; if (!on) { const d = dr; dr = null; try { d.g.gain.setTargetAtTime(0, A.currentTime, .3); d.os.forEach(q => q.stop(A.currentTime + 1.5)); } catch (e) {} return; }
    try { const g = A.createGain(), f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; g.gain.value = 0; g.gain.setTargetAtTime(.2, A.currentTime, 1); f.connect(g).connect(o); const os = [[55, 'sawtooth'], [58.3, 'sawtooth'], [82.4, 'triangle'], [.13, 'sine']].map(([h, t]) => { const q = A.createOscillator(); q.type = t; q.frequency.value = h; if (h < 1) { const m = A.createGain(); m.gain.value = 170; q.connect(m).connect(f.frequency); } else q.connect(f); q.start(); return q; }); dr = { g, os }; } catch (e) { dr = null; } }
  // ---------- 그림 ----------
  // 창백한 유령 얼굴 (긴 머리 · 뻥 뚫린 눈 · 벌어진 입)
  function face(x, y, s, o = {}) { const m = o.mouth == null ? .5 : o.mouth, t = now();
    cx.save(); cx.translate(x, y); cx.rotate(o.tilt || 0);
    cx.fillStyle = '#08070d'; cx.beginPath(); cx.ellipse(0, -s * .02, s * .62, s * .82, 0, 0, 7); cx.fill();
    for (let i = 0; i < 13; i++) { const hx = -s * .6 + i * s * .1; cx.beginPath(); cx.moveTo(hx - s * .07, -s * .1); cx.quadraticCurveTo(hx + Math.sin(t * 1.6 + i) * s * .06, s * .6, hx + Math.sin(t * 1.3 + i * 2) * s * .1, s * (.95 + (i % 3) * .14)); cx.lineTo(hx + s * .08, -s * .1); cx.fill(); }
    const g = cx.createRadialGradient(0, -s * .1, s * .1, 0, 0, s * .7); g.addColorStop(0, '#e9ecdf'); g.addColorStop(.7, '#aeb7a8'); g.addColorStop(1, '#4e5751'); cx.fillStyle = g; cx.beginPath(); cx.ellipse(0, s * .02, s * .43, s * .6, 0, 0, 7); cx.fill();
    [-1, 1].forEach(d => { const e = cx.createRadialGradient(d * s * .17, -s * .1, s * .02, d * s * .17, -s * .1, s * .17); e.addColorStop(0, '#000'); e.addColorStop(.65, '#0b090c'); e.addColorStop(1, 'rgba(20,16,24,0)'); cx.fillStyle = e; cx.beginPath(); cx.ellipse(d * s * .17, -s * .1, s * .17, s * .2, 0, 0, 7); cx.fill();
      cx.fillStyle = o.red ? '#ff3b30' : '#f4f1d0'; cx.beginPath(); cx.arc(d * s * .17 + Math.sin(t * 2) * s * .015, -s * .09, s * .026, 0, 7); cx.fill(); });
    cx.fillStyle = '#050308'; cx.beginPath(); cx.ellipse(0, s * .33, s * (.1 + m * .05), s * (.05 + m * .2), 0, 0, 7); cx.fill();
    cx.strokeStyle = 'rgba(40,46,42,.45)'; cx.lineWidth = Math.max(1, s * .012); [[-.3, .1, -.2, .34], [.3, .08, .22, .36], [-.05, -.45, .03, -.28]].forEach(([a, b, p, q]) => { cx.beginPath(); cx.moveTo(a * s, b * s); cx.lineTo(p * s, q * s); cx.stroke(); });
    // 양옆으로 흘러내린 앞머리 (한쪽 눈을 살짝 가림)
    cx.fillStyle = '#08070d'; [[-1, .5], [1, .36]].forEach(([d, r]) => { cx.beginPath(); cx.moveTo(-d * s * .06, -s * .66); cx.quadraticCurveTo(d * s * (.34 - r * .2), -s * .42, d * s * (.42 - r * .14), s * .12); cx.quadraticCurveTo(d * s * .4, s * .5, d * s * .34, s * .95); cx.lineTo(d * s * .62, s * .9); cx.lineTo(d * s * .5, -s * .5); cx.fill(); });
    cx.lineCap = 'round'; cx.strokeStyle = '#08070d'; [-.13, -.2, .05, .22].forEach((a, i) => { cx.lineWidth = s * (.012 + i % 2 * .008); cx.beginPath(); cx.moveTo(a * s * .4, -s * .6); cx.quadraticCurveTo(a * s * 1.5, -s * .35, a * s * 1.25, s * (.02 + i * .07)); cx.stroke(); });
    cx.restore(); }
  // 둥둥 떠 있는 유령 (몸 전체)
  function ghost(x, y, s, o = {}) { const t = now(); cx.save(); cx.globalAlpha *= o.a == null ? .9 : o.a; const g = cx.createLinearGradient(0, y - s * .3, 0, y + s * 2); g.addColorStop(0, 'rgba(205,214,220,.95)'); g.addColorStop(1, 'rgba(120,130,150,0)'); cx.fillStyle = g;
    cx.beginPath(); cx.moveTo(x - s * .45, y + s * .4); for (let i = 0; i <= 8; i++) cx.lineTo(x - s * .75 + i * s * .19, y + s * (1.9 + Math.sin(t * 3 + i * 1.7) * .14)); cx.lineTo(x + s * .45, y + s * .4); cx.fill();
    cx.strokeStyle = 'rgba(200,208,214,.9)'; cx.lineWidth = s * .12; cx.lineCap = 'round'; [-1, 1].forEach(d => { cx.beginPath(); cx.moveTo(x + d * s * .35, y + s * .7); cx.quadraticCurveTo(x + d * s * .9, y + s * .8, x + d * s * 1.05, y + s * (.35 + Math.sin(t * 2 + d) * .1)); cx.stroke(); }); face(x, y, s, o); cx.restore(); }
  let oc = null, ox = null;
  // 어둠 + 손전등: 손 주변과 가운데만 보여요
  function darkness(a, hands, R = .2) { if (!oc) { oc = document.createElement('canvas'); ox = oc.getContext('2d'); } const w = 320, h = Math.max(120, Math.round(320 * H() / W())), k = w / W(); if (oc.width !== w || oc.height !== h) { oc.width = w; oc.height = h; }
    ox.globalCompositeOperation = 'source-over'; ox.clearRect(0, 0, w, h); ox.fillStyle = `rgba(2,2,8,${a})`; ox.fillRect(0, 0, w, h); ox.globalCompositeOperation = 'destination-out';
    hands.forEach(q => { const r = (q.r || R) * H() * k, g = ox.createRadialGradient(q.x * k, q.y * k, 0, q.x * k, q.y * k, r); g.addColorStop(0, 'rgba(0,0,0,.96)'); g.addColorStop(.55, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ox.fillStyle = g; ox.beginPath(); ox.arc(q.x * k, q.y * k, r, 0, 7); ox.fill(); });
    cx.drawImage(oc, 0, 0, W(), H()); }
  // 깜짝 장면: 보통은 짧고 작게, 매운맛은 화면 가득. 최소 7초 간격
  function scare(force) { if (!L || sc || now() - lastScare < 7) return false; if (L === 1 && !force && Math.random() < .5) return false; lastScare = now(); sc = { t: 0, d: L === 2 ? .95 : .7, tilt: Math.random() * .5 - .25, x: .5 + (Math.random() - .5) * .3 }; shriek(L === 2 ? .42 : .22); return true; }
  // 게임마다 매 순간 부름. danger 0~1
  function update(dt, danger = 0, playing = true) { if (sc) { sc.t += dt; if (sc.t > sc.d) sc = null; } if (dark) { dark.t += dt; if (dark.t > dark.d) dark = null; } if (peek) { peek.t += dt; if (peek.t > peek.d) peek = null; }
    eyes.forEach(e => e.t -= dt); eyes = eyes.filter(e => e.t > 0); if (!L || !playing) return;
    nextAmb -= dt; if (nextAmb <= 0) { nextAmb = (L === 2 ? 4 : 7) + Math.random() * 5; const r = Math.random(); r < .4 ? whisper(L === 2 ? .26 : .16) : r < .75 ? steps(L === 2 ? .45 : .3) : creak(.1); eyes.push({ x: Math.random() < .5 ? .04 + Math.random() * .16 : .8 + Math.random() * .16, y: .3 + Math.random() * .3, t: 2.4 }); }
    nextPeek -= dt; if (nextPeek <= 0 && !peek && !sc) { nextPeek = (L === 2 ? 11 : 20) + Math.random() * 10; peek = { t: 0, d: 1.8, side: Math.random() < .5 ? -1 : 1, y: .35 + Math.random() * .25 }; whisper(.2); }
    nextDark -= dt; if (nextDark <= 0 && !dark) { nextDark = (L === 2 ? 20 : 34) + Math.random() * 10; dark = { t: 0, d: L === 2 ? 4 : 2.6 }; creak(.14); steps(.4); } }
  function drawUnder() { eyes.forEach(e => { const a = Math.min(1, e.t, 2.4 - e.t + .2) * .9, x = e.x * W(), y = e.y * H(), s = H() * .009; cx.fillStyle = `rgba(255,70,50,${a})`; [-1, 1].forEach(d => { cx.beginPath(); cx.ellipse(x + d * s * 1.9, y, s, s * .65, d * .35, 0, 7); cx.fill(); }); }); }
  function draw(hands = []) {
    if (dark) { const e = Math.min(1, dark.t * 2.2, (dark.d - dark.t) * 2.2); darkness((L === 2 ? .95 : .82) * e, hands.length ? hands : [{ x: W() / 2, y: H() / 2, r: .4 }]); if (e > .5) txt('🔦 불이 꺼졌다! 손으로 비춰 봐요', W() / 2, H() * .43, H() * .042, '#ffe066', '#000'); }
    if (peek) { const u = Math.sin(Math.min(1, peek.t / peek.d) * Math.PI), s = H() * .16, x = peek.side < 0 ? -s * .75 + u * s * 1.05 : W() + s * .75 - u * s * 1.05; face(x, peek.y * H(), s, { tilt: -peek.side * .35, mouth: .1, red: L === 2 }); }
    if (sc) { const u = sc.t / sc.d, k = 1 - Math.pow(1 - Math.min(1, u * 3.2), 3), a = u > .72 ? (1 - u) / .28 : 1; cx.save(); cx.globalAlpha = a * (L === 2 ? .88 : .5); cx.fillStyle = '#000'; cx.fillRect(0, 0, W(), H()); cx.globalAlpha = a; const s = H() * (L === 2 ? .15 + k * .6 : .1 + k * .26); face(W() * sc.x + Math.sin(sc.t * 38) * H() * .006, H() * .47, s, { tilt: sc.tilt * (1 - k * .5), mouth: .3 + k * .7, red: L === 2 }); cx.restore(); } }
  function reset() { sc = dark = peek = null; eyes = []; nextDark = 12 + Math.random() * 8; nextPeek = 7 + Math.random() * 6; nextAmb = 3; }
  return { get level() { return L; }, set level(v) { L = Math.max(0, Math.min(2, v)); try { localStorage.setItem('mvFear', String(L)); } catch (e) {} reset(); }, update, draw, drawUnder, scare, reset, face, ghost, darkness, drone, whisper, steps, creak, shriek, get busy() { return !!sc; } };
}
