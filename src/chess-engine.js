/* NEBULA chess engine: альфа-бета + тихий поиск + таблицы фигур (без внешних зависимостей) */
const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
const T = {
  P: [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
  N: [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
  B: [-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
  R: [0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
  Q: [-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
  K: [-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
};
function evaluate(pos) {
  let s = 0, mat = 0;
  for (let i = 0; i < 64; i++) { const p = pos.b[i]; if (p) { const t = p.toUpperCase(); if (t !== 'K' && t !== 'P') mat += VAL[t]; } }
  const eg = mat < 2600;
  for (let i = 0; i < 64; i++) {
    const p = pos.b[i]; if (!p) continue;
    const t = p.toUpperCase(), w = p < 'a', idx = w ? i : i ^ 56;
    let v = VAL[t] + T[t][idx];
    if (t === 'K' && eg) { const r = i >> 3, c = i & 7; v = -Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)) * 12 + (w ? 0 : 0); }
    s += w ? v : -v;
  }
  return pos.turn === 'w' ? s : -s;
}
export function bestMove(pos, { depth = 3, timeMs = 1400, history = [] } = {}) {
  const t0 = Date.now(); let nodes = 0, stop = false;
  const score = m => { const v = pos.b[m.to]; let s = 0; if (v) s += 10 * VAL[v.toUpperCase()] - VAL[pos.b[m.from].toUpperCase()] / 10; else if (m.flag === 'ep') s += 1000; if (m.promo) s += 800; return s; };
  const order = ms => ms.map(m => [score(m), m]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  function qs(alpha, beta) {
    nodes++; const stand = evaluate(pos); if (stand >= beta) return beta; if (stand > alpha) alpha = stand;
    const col = pos.turn;
    for (const m of order(pos.pseudo(true))) {
      pos.make(m); if (pos.inCheck(col)) { pos.unmake(); continue; }
      const sc = -qs(-beta, -alpha); pos.unmake();
      if (sc >= beta) return beta; if (sc > alpha) alpha = sc;
    }
    return alpha;
  }
  function ab(d, alpha, beta, ply) {
    if ((++nodes & 1023) === 0 && Date.now() - t0 > timeMs) stop = true;
    if (stop) return 0;
    const chk = pos.inCheck(pos.turn); if (chk && ply < 10) d++;
    if (d <= 0) return qs(alpha, beta);
    const moves = order(pos.legal());
    if (!moves.length) return chk ? -30000 + ply : 0;
    if (pos.half >= 100) return 0;
    for (const m of moves) {
      pos.make(m); const sc = -ab(d - 1, -beta, -alpha, ply + 1); pos.unmake();
      if (stop) return 0;
      if (sc >= beta) return beta; if (sc > alpha) alpha = sc;
    }
    return alpha;
  }
  let root = pos.legal(); if (!root.length) return null; if (root.length === 1) return pick(root[0]);
  let best = root[0], bestScore = -Infinity;
  for (let d = 1; d <= depth; d++) {
    let iterBest = null, iterScore = -Infinity;
    for (const m of root) {
      /* окно на 10 сотых пешки шире лучшей оценки: ходы внутри него оцениваются точно, остальные отсекаются без шума */
      const lo = iterScore === -Infinity ? -Infinity : iterScore - 10;
      pos.make(m); let sc = -ab(d - 1, -Infinity, lo === -Infinity ? Infinity : -lo, 1);
      const k = pos.key(); if (history.filter(x => x === k).length >= 1) sc -= 25;
      pos.unmake();
      if (stop) break;
      if (sc > lo) { sc += Math.random() * 6; if (sc > iterScore) { iterScore = sc; iterBest = m; } }
    }
    if (stop) break;
    best = iterBest; bestScore = iterScore;
    root = [best, ...root.filter(x => x !== best)];
    if (bestScore > 20000) break;
  }
  return pick(best);
  function pick(m) { return { from: m.from, to: m.to, promo: m.promo || '' }; }
}
