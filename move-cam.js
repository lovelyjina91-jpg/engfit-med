// 카메라가 전자칠판 위에 달려 있을 때: 위에서 내려다본 몸을 '앞에서 본 몸'으로 바로잡아요.
// 가까이 설수록 카메라는 아이를 비스듬히 내려다보고, 그러면 팔·몸통이 세로로 짧게 보여서 만세·앉기·무릎이 약하게 잡혀요.
// 얼굴이 어깨 위로 얼마나 올라와 보이는지(내려다볼수록 낮아짐)와 어깨너비(가까울수록 넓음)로 내려다보는 각도를 짐작해서 되돌려요.
export function makeCam(C) { // C = {AR, now, up:카메라가 칠판 위에 있나(), narrow:좁은 교실인가(), nP}
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), F = 1, SW = .28, HEAD = .8, TURN = .464, SLOPE = .98; // SW 어깨너비(m) · HEAD·TURN 얼굴 자리 · SLOPE 카메라가 어깨보다 높은 만큼(m)
  const S = [0, 1, 2, 3].map(() => ({ a: null, n: 0 })), P = l => ({ x: l.x * C.AR(), y: l.y });
  function shoulders(p) { if (!p || !p[11] || !p[12] || Math.max(p[11].v, p[12].v) <= .4 || Math.min(p[11].v, p[12].v) <= .12) return null; const l = P(p[11]), r = P(p[12]); return { x: (l.x + r.x) / 2, y: (l.y + r.y) / 2, sw: Math.max(.02, Math.hypot(l.x - r.x, l.y - r.y)) }; }
  const off = y => Math.cos(Math.atan((y - .5) / F)); // 화면 가운데에서 벗어난 만큼 늘어나 보이는 것
  // 이 아이를 내려다보는 각도(라디안). 천천히 따라가서 고개를 숙이거나 몸을 돌려도 덜 흔들려요
  function look(j, p, still) { const s = shoulders(p), Q = S[j]; if (!s) return Q.a || 0; if (!C.up()) { Q.a = 0; return 0; }
    if (p[0] && p[0].v > .5 && (still || Q.a == null)) { const k = off(s.y), u = cl((s.y - p[0].y) / s.sw * k, 0, HEAD), n = Math.acos(u / HEAD) - TURN, g = Math.asin(cl(SLOPE * s.sw * k / (SW * F), 0, .82)); const a = cl(n < .1 ? Math.max(0, n) : n * .6 + g * .4, 0, .95), t = C.now(), dt = cl(t - (Q.t || t), 0, .2); Q.t = t; Q.n += dt; Q.a = Q.a == null ? a : Q.a + (a - Q.a) * Math.min(1, dt / (Q.n < 2 ? .35 : 2.5)); }
    return Q.a || 0; }
  // 세로로 눌린 만큼 펴 주기 (e = 어깨에서 위로 얼마나, 어깨너비 기준)
  const lift = (e, a, sw, k) => { const q = e * k / Math.max(.3, Math.cos(a) + e * k * sw * k / F * Math.sin(a)); return cl(q, -6, 4); };
  // 손은 보통 몸보다 앞에 있어서 위에서 보면 실제보다 낮아 보여요 → 그만큼 올려 줘요 (머리 위로 든 손·축 내린 손은 조금만)
  const front = h => { const u = h - .3; return u > 0 ? .12 + .5 * cl(1 - u / 1.1, 0, 1) : u < -1.1 ? .2 + .42 * cl(1 - (-u - 1.1) / .5, 0, 1) : .62; };
  function rect(j, p) { const s = shoulders(p); if (!s) return p; const a = look(j, p, !S[j].down); if (a < .06) return p; const k = off(s.y), ar = C.AR();
    return p.map((l, i) => { if (i === 11 || i === 12) return l; const e = (s.y - l.y) / s.sw; let h = lift(e, a, s.sw, k); const z = 1 - h * s.sw * k / F * Math.sin(a); if (i >= 13 && i <= 22) h += front(h) * (i < 15 ? .4 : 1) * Math.tan(a); let X = l.x * ar; if (i >= 13 && i <= 22) X = ar / 2 + (X - ar / 2) * (1 - cl(front(h) * (i < 15 ? .4 : 1) * Math.cos(a) * s.sw * k / F, 0, .3)); // 앞으로 내민 손은 가장자리 아이일수록 바깥으로 밀려 보여요
      return { x: (s.x + (X - s.x) * cl(z, .7, 1.4)) / ar, y: s.y - h * s.sw, v: l.v }; }); }
  // 앉기: 눌려 보이는 높이를 되돌리고, 칠판 쪽으로 한 발 다가온 것(어깨가 커지면서 내려감)은 앉은 걸로 치지 않아요
  function drop(j, dy, sw, tr, dt, y) { const Q = S[j], a = Q.a || 0; Q.down = tr.down; if (a < .06) return dy; const k = off(y); Q.f = Q.f ? Q.f + (sw - Q.f) * Math.min(1, dt / .12) : sw; if (!Q.b) Q.b = sw; if (dy < .15 * Math.cos(a)) Q.b += (sw - Q.b) * Math.min(1, dt / .7);
    const near = Math.log(Q.f / Q.b); let d = dy; if (near > .025 && dy > 0) d = Math.max(0, dy - near * F / (Q.b * k) * Math.tan(a) * .9 / k); return -lift(-d, a, sw, k); }
  // 손을 내리면 화면 아래로 살짝 나가요. 몸 인식이 '아마 여기'라고 짐작한 팔꿈치·손목 자리를 버리지 않고 써요
  function trust(p) { if (!C.up() || !shoulders(p)) return p; return p.map((l, i) => i >= 13 && i <= 22 && l.v < .4 && l.y > .96 && l.y < 1.45 ? { x: l.x, y: l.y, v: .45 } : l); }
  // 가까이 서서 앉으면 어깨가 카메라 화면 아래로 나가요 → 얼굴이 보이면 '얼굴에서 어깨까지' 거리를 기억해 뒀다가 어깨를 채워 넣어요
  function fill(j, p) { const Q = S[j], t = C.now(), s = shoulders(p), n = p && p[0] && p[0].v > .5 ? P(p[0]) : null; if (!C.up()) return p;
    if (s) { if (n) { const w = Q.o ? .15 : 1; Q.o = Q.o || { dx: 0, dy: 0, h: 0 }; Q.o.h += ((P(p[11]).x - P(p[12]).x) / 2 - Q.o.h) * w; Q.o.dy += (s.y - n.y - Q.o.dy) * w; } Q.vy = Q.ly == null ? 0 : (Q.vy || 0) * .6 + (s.y - Q.ly) * .4; Q.ly = s.y; Q.lw = s.sw; Q.lt = t; return p; }
    if (n && Q.o && t - Q.lt < 20) { Q.lt2 = t; Q.ly = n.y + Q.o.dy; const ar = C.AR(), q = p.slice(); q[11] = { x: (n.x + Q.o.h) / ar, y: Q.ly, v: .5 }; q[12] = { x: (n.x - Q.o.h) / ar, y: Q.ly, v: .5 }; return q; } return p; }
  // 앉으면서 얼굴까지 화면 아래로 사라졌으면 잠깐(2.5초) 앉아 있는 걸로 봐요
  function sunk(j) { const Q = S[j], g = C.now() - Math.max(Q.lt || -9, Q.lt2 || -9); return C.up() && Q.ly != null && Q.ly + Q.lw * .8 > .92 && (Q.vy > .004 || Q.down || g > .25) && g < 2.5; }
  // 어깨가 화면 맨 아래에 걸릴 만큼 너무 가까이 섰나?
  function tooLow(p) { const s = shoulders(p); return !!s && C.up() && s.y + s.sw * .2 > .97; }
  // 손이 화면 끝까지 가는 데 필요한 팔 길이(어깨너비 기준): 여럿이 설수록 작게 → 옆 친구와 안 부딪히게
  const reach = () => C.narrow() ? [2, 1.75, 1.5, 1.25, 1.1][cl(C.nP(), 1, 4)] : 2.1;
  // 팔을 다 펴지 않은 '작은 비행기 날개': 팔꿈치만 어깨 높이로 옆으로 들어도 인정
  function wing(p) { const s = shoulders(p); if (!s || !p[13] || !p[14] || Math.min(p[13].v, p[14].v) < .3) return false; const l = P(p[13]), r = P(p[14]); return Math.max(Math.abs(l.y - s.y), Math.abs(r.y - s.y)) < .55 * s.sw && Math.abs(l.x - r.x) > 1.65 * s.sw; }
  return { trust, fill, sunk, tooLow, low: () => C.up() ? .62 : 1, rect, drop, reach, wing, look, angle: j => S[j].a || 0, reset(j) { if (j == null) S.forEach(q => { q.a = null; q.n = 0; q.b = q.f = null; q.o = null; q.ly = null; }); else { S[j].a = null; S[j].n = 0; S[j].b = S[j].f = null; S[j].o = null; S[j].ly = null; } } };
}
