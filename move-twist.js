// 영핏 돌발 미션 (무브 게임 · 좀비 게임이 같이 씀) — 게임 중간에 규칙이 잠깐 바뀌어요
// 쉬움: 더블 타임만 · 보통: + 번개 속도, 안개 · 어려움/불꽃: + 거울 손, 흔들 화면 (더 자주)
export function makeTwist(X) { // X = {cx,W,H,now,txt,sfx,DIFF(get)}
  const { cx, W, H, now, txt, sfx } = X;
  const K = { x2: ['✖2 더블 타임!', '점수가 두 배'], fast: ['⚡ 번개 속도!', '모든 게 빨라져요'], fog: ['🌫 안개 주의!', '안개 사이로 잘 봐요'], flip: ['🪞 거울 손!', '손이 반대로 움직여요'], tilt: ['🌊 흔들 화면!', '꽉 잡아요! 엄청 흔들려요'] };
  const SET = [['x2'], ['x2', 'fast', 'fog'], ['x2', 'fast', 'fog', 'flip', 'tilt'], ['x2', 'fast', 'fog', 'flip', 'tilt']];
  const FIRST = [26, 17, 11, 7], GAP = [26, 17, 11, 7], DUR = 9;
  const NONE = ['stretch', 'cool', 'tele', 'haunt', 'zcoaster', 'sneak', 'freeze'], CALM = ['memo', 'frog', 'fish', 'abc', 'ox', 'boss', 'tug', 'zcandle', 'zmirror', 'zwisp', 'zhatch', 'zship'], HAND = ['slice', 'mole', 'balloon', 'rhythm', 'word', 'wipe', 'snake', 'hole', 'keep', 'zpunch'];
  let tw = null, cd = 20, last = '', key = '', snap = null;
  const arr = g => Array.isArray(g.score) ? { n: g.score.length, get: j => g.score[j], set: (j, v) => { g.score[j] = v; } } : Array.isArray(g.pl) && g.pl[0] && 'score' in g.pl[0] ? { n: g.pl.length, get: j => g.pl[j].score, set: (j, v) => { g.pl[j].score = v; } } : null;
  const can = (k, g) => k === 'x2' ? !!arr(g) : k === 'fast' ? true : CALM.includes(key) ? false : k === 'flip' ? HAND.includes(key) : true;
  return {
    get k() { return tw && tw.k; }, get fast() { return tw && tw.k === 'fast' ? 1.3 : 1; }, get flip() { return !!tw && tw.k === 'flip'; },
    reset(k) { tw = null; key = k; cd = FIRST[X.DIFF] || 17; snap = null; last = ''; },
    update(dt, g, on) { if (!on || !g || NONE.includes(key)) { if (tw && !on) tw = null; return; }
      if (!tw) { cd -= dt; if (cd > 0) return; const s = SET[X.DIFF].filter(k => can(k, g)), q = s.filter(k => k !== last), p = q.length ? q : s; if (!p.length || (g.dur && X.left() < 6)) { cd = 5; return; } tw = { k: p[Math.floor(Math.random() * p.length)], t: 0 }; last = tw.k; sfx.go(); if (sfx.combo) sfx.combo(3); const a = arr(g); snap = a ? Array.from({ length: a.n }, (_, j) => a.get(j)) : null; return; }
      tw.t += dt; if (tw.k === 'x2' && snap) { const a = arr(g); if (a) for (let j = 0; j < a.n; j++) { const v = a.get(j); if (v > snap[j]) a.set(j, v + (v - snap[j])); snap[j] = a.get(j); } } if (tw.t > DUR) { tw = null; cd = GAP[X.DIFF] || 17; } },
    // 게임 그림 앞뒤로 부름
    // 흔들 화면: 폭풍 만난 배처럼 크게 기울고(어려움 약 9도 · 불꽃 약 12도), 옆·위아래로 출렁이고, 1.6초마다 쿵! 하고 덜컹. 손과 그림이 같이 기울어서 맞히는 자리는 그대로예요
    pre(noBg) { if (tw && tw.k === 'tilt') { const t = tw.t, e = Math.max(0, Math.min(1, t * 1.6, (DUR - t) * 1.6)), big = X.DIFF >= 3 ? 1.3 : 1, w = W(), h = H(), u = t % 1.6, jolt = Math.max(0, 1 - u / .45) * e * big;
      if (!noBg) { const g = cx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1b2a5c'); g.addColorStop(.6, '#1c5d99'); g.addColorStop(1, '#0b2545'); cx.fillStyle = g; cx.fillRect(-w * .05, -h * .05, w * 1.1, h * 1.1); if (t > 1.6 && Math.floor(t / 1.6) !== tw.b) { tw.b = Math.floor(t / 1.6); if (sfx.bonk) sfx.bonk(); } }
      cx.save(); cx.translate(w / 2 + Math.sin(t * 2.3) * w * .03 * e * big + Math.sin(t * 61) * h * .016 * jolt, h * .5 + Math.sin(t * 3.7) * h * .025 * e * big + Math.cos(t * 53) * h * .022 * jolt); cx.rotate((Math.sin(t * 2.9) * .13 + Math.sin(t * 6.1) * .03) * e * big); const z = 1 + (.05 + .04 * Math.sin(t * 4.3)) * e; cx.scale(z, z); cx.translate(-w / 2, -h * .5); tw.in = 1; } },
    end() { if (tw && tw.in) { cx.restore(); tw.in = 0; } },
    post() { if (!tw) return; this.end(); const e = Math.max(0, Math.min(1, tw.t * 1.5, (DUR - tw.t) * 1.5));
      if (tw.k === 'fog') for (let i = 0; i < 7; i++) { const x = ((i * .19 + tw.t * .035 * (i % 2 ? 1 : -1.3) + 2) % 1.2 - .1) * W(), y = H() * (.42 + (i * .37 % 1) * .45), r = H() * (.17 + (i % 3) * .05), g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(225,230,240,${(.92 * e).toFixed(2)})`); g.addColorStop(.6, `rgba(225,230,240,${(.7 * e).toFixed(2)})`); g.addColorStop(1, 'rgba(225,230,240,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); }
      if (tw.k === 'fast' || tw.k === 'x2') { cx.strokeStyle = tw.k === 'x2' ? `rgba(255,212,59,${.75 * e})` : `rgba(116,192,252,${.75 * e})`; cx.lineWidth = H() * .016 * (1 + .3 * Math.sin(tw.t * 6)); cx.strokeRect(0, 0, W(), H()); }
      if (tw.t < 1.4) { txt(K[tw.k][0], W() / 2, H() * .57, H() * .078 * (1 + Math.max(0, .3 - tw.t)), '#ffe066', '#862e9c'); txt(K[tw.k][1], W() / 2, H() * .64, H() * .038); } else txt(`${K[tw.k][0]} ${Math.ceil(DUR - tw.t)}`, W() / 2, H() * .965, H() * .034, '#ffe066', '#862e9c'); },
  };
}
