/* NEBULA chess: правила (легальные ходы, рокировка, взятие на проходе, превращение, мат/пат/ничьи) */
export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const isW = p => p < 'a';
const N_OFF = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const K_OFF = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const B_DIR = [[-1,-1],[-1,1],[1,-1],[1,1]], R_DIR = [[-1,0],[1,0],[0,-1],[0,1]];
export const sqName = s => 'abcdefgh'[s & 7] + (8 - (s >> 3));
export const sqIdx = n => (8 - +n[1]) * 8 + 'abcdefgh'.indexOf(n[0]);
const mv = (from, to, flag = '', promo = '') => ({ from, to, flag, promo });

export class Pos {
  constructor(fen = START) { this.load(fen); }
  load(fen) {
    const [pl, t, c, e, h, f] = fen.split(' ');
    this.b = Array(64).fill(null); let i = 0;
    for (const ch of pl) { if (ch === '/') continue; if (/\d/.test(ch)) i += +ch; else this.b[i++] = ch; }
    this.turn = t; this.cas = { K: c.includes('K'), Q: c.includes('Q'), k: c.includes('k'), q: c.includes('q') };
    this.ep = e === '-' ? -1 : sqIdx(e); this.half = +h || 0; this.full = +f || 1; this.stack = []; this.keys = [this.key()];
  }
  key() {
    let ep = '-';
    if (this.ep >= 0) {
      const w = this.turn === 'w', pr = w ? 3 : 4, pc = w ? 'P' : 'p';
      if (this.b[pr * 8 + (this.ep & 7) - 1] === pc && (this.ep & 7) > 0 || this.b[pr * 8 + (this.ep & 7) + 1] === pc && (this.ep & 7) < 7) ep = this.ep;
    }
    const c = this.cas;
    return this.b.map(p => p || '1').join('') + this.turn + (c.K ? 'K' : '') + (c.Q ? 'Q' : '') + (c.k ? 'k' : '') + (c.q ? 'q' : '') + ep;
  }
  attacked(s, by) {
    const b = this.b, r = s >> 3, c = s & 7, w = by === 'w', up = w ? 1 : -1;
    const P = w ? 'P' : 'p', Nn = w ? 'N' : 'n', B = w ? 'B' : 'b', R = w ? 'R' : 'r', Q = w ? 'Q' : 'q', K = w ? 'K' : 'k';
    for (const dc of [-1, 1]) { const rr = r + up, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === P) return true; }
    for (const [dr, dc] of N_OFF) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === Nn) return true; }
    for (const [dr, dc] of K_OFF) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === K) return true; }
    for (const [dr, dc] of B_DIR) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const p = b[rr * 8 + cc]; if (p) { if (p === B || p === Q) return true; break; } rr += dr; cc += dc; } }
    for (const [dr, dc] of R_DIR) { let rr = r + dr, cc = c + dc; while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const p = b[rr * 8 + cc]; if (p) { if (p === R || p === Q) return true; break; } rr += dr; cc += dc; } }
    return false;
  }
  inCheck(col) { const s = this.b.indexOf(col === 'w' ? 'K' : 'k'); return s >= 0 && this.attacked(s, col === 'w' ? 'b' : 'w'); }
  pseudo(caps = false) {
    const out = [], b = this.b, w = this.turn === 'w', foe = w ? 'b' : 'w';
    for (let s = 0; s < 64; s++) {
      const p = b[s]; if (!p || isW(p) !== w) continue;
      const t = p.toUpperCase(), r = s >> 3, c = s & 7;
      if (t === 'P') {
        const d = w ? -1 : 1, sr = w ? 6 : 1, pr = w ? 0 : 7, r1 = r + d;
        if (r1 < 0 || r1 > 7) continue;
        const add = (to, flag = '') => { if (r1 === pr) { for (const q of (caps ? ['Q'] : ['Q', 'R', 'B', 'N'])) out.push(mv(s, to, flag, q)); } else out.push(mv(s, to, flag)); };
        if (!b[r1 * 8 + c]) { if (!caps || r1 === pr) add(r1 * 8 + c); if (!caps && r === sr && !b[(r + 2 * d) * 8 + c]) out.push(mv(s, (r + 2 * d) * 8 + c, 'dbl')); }
        for (const dc of [-1, 1]) {
          const cc = c + dc; if (cc < 0 || cc > 7) continue; const to = r1 * 8 + cc, q = b[to];
          if (q && isW(q) !== w) add(to); else if (!q && to === this.ep) out.push(mv(s, to, 'ep'));
        }
      } else if (t === 'N' || t === 'K') {
        for (const [dr, dc] of (t === 'N' ? N_OFF : K_OFF)) {
          const rr = r + dr, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
          const q = b[rr * 8 + cc]; if (!q) { if (!caps) out.push(mv(s, rr * 8 + cc)); } else if (isW(q) !== w) out.push(mv(s, rr * 8 + cc));
        }
        if (t === 'K' && !caps) {
          const home = w ? 60 : 4, ck = w ? this.cas.K : this.cas.k, cq = w ? this.cas.Q : this.cas.q;
          if (s === home && (ck || cq) && !this.attacked(s, foe)) {
            if (ck && b[home + 3] === (w ? 'R' : 'r') && !b[home + 1] && !b[home + 2] && !this.attacked(home + 1, foe) && !this.attacked(home + 2, foe)) out.push(mv(s, home + 2, 'K'));
            if (cq && b[home - 4] === (w ? 'R' : 'r') && !b[home - 1] && !b[home - 2] && !b[home - 3] && !this.attacked(home - 1, foe) && !this.attacked(home - 2, foe)) out.push(mv(s, home - 2, 'Q'));
          }
        }
      } else {
        const dirs = t === 'B' ? B_DIR : t === 'R' ? R_DIR : B_DIR.concat(R_DIR);
        for (const [dr, dc] of dirs) {
          let rr = r + dr, cc = c + dc;
          while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
            const q = b[rr * 8 + cc];
            if (!q) { if (!caps) out.push(mv(s, rr * 8 + cc)); } else { if (isW(q) !== w) out.push(mv(s, rr * 8 + cc)); break; }
            rr += dr; cc += dc;
          }
        }
      }
    }
    return out;
  }
  make(m) {
    const b = this.b, p = b[m.from], w = isW(p), t = p.toUpperCase();
    const u = { m, cas: { ...this.cas }, ep: this.ep, half: this.half, cap: b[m.to], capSq: m.to };
    b[m.from] = null;
    if (m.flag === 'ep') { const cs = m.to + (w ? 8 : -8); u.cap = b[cs]; u.capSq = cs; b[cs] = null; }
    b[m.to] = m.promo ? (w ? m.promo : m.promo.toLowerCase()) : p;
    if (m.flag === 'K') { const f = w ? 63 : 7, to = w ? 61 : 5; b[to] = b[f]; b[f] = null; }
    if (m.flag === 'Q') { const f = w ? 56 : 0, to = w ? 59 : 3; b[to] = b[f]; b[f] = null; }
    const c = this.cas;
    if (t === 'K') { if (w) c.K = c.Q = false; else c.k = c.q = false; }
    for (const s of [m.from, m.to]) { if (s === 56) c.Q = false; else if (s === 63) c.K = false; else if (s === 0) c.q = false; else if (s === 7) c.k = false; }
    this.ep = m.flag === 'dbl' ? (m.from + m.to) / 2 : -1;
    this.half = (t === 'P' || u.cap) ? 0 : this.half + 1;
    if (!w) this.full++;
    this.turn = w ? 'b' : 'w'; this.stack.push(u);
  }
  unmake() {
    const u = this.stack.pop(), m = u.m, b = this.b;
    this.turn = this.turn === 'w' ? 'b' : 'w'; const w = this.turn === 'w';
    const moved = m.promo ? (w ? 'P' : 'p') : b[m.to];
    b[m.to] = null; b[m.from] = moved;
    if (m.flag === 'ep') b[u.capSq] = u.cap; else b[m.to] = u.cap;
    if (m.flag === 'K') { const f = w ? 63 : 7, to = w ? 61 : 5; b[f] = b[to]; b[to] = null; }
    if (m.flag === 'Q') { const f = w ? 56 : 0, to = w ? 59 : 3; b[f] = b[to]; b[to] = null; }
    this.cas = u.cas; this.ep = u.ep; this.half = u.half; if (!w) this.full--;
  }
  legal() {
    const col = this.turn, res = [];
    for (const m of this.pseudo()) { this.make(m); if (!this.inCheck(col)) res.push(m); this.unmake(); }
    return res;
  }
  play(m) { this.make(m); this.keys.push(this.key()); }
  insufficient() {
    const rest = []; for (let s = 0; s < 64; s++) { const p = this.b[s]; if (p && p.toUpperCase() !== 'K') rest.push([p.toUpperCase(), s]); }
    if (!rest.length) return true;
    if (rest.length === 1 && (rest[0][0] === 'B' || rest[0][0] === 'N')) return true;
    if (rest.every(x => x[0] === 'B')) { const col = rest.map(x => ((x[1] >> 3) + (x[1] & 7)) & 1); return col.every(x => x === col[0]); }
    return false;
  }
  /* только король (+ один конь/слон) у стороны: она не может поставить мат */
  cannotMate(col) {
    const rest = []; for (const p of this.b) if (p && (isW(p) === (col === 'w')) && p.toUpperCase() !== 'K') rest.push(p.toUpperCase());
    return rest.length === 0 || (rest.length === 1 && (rest[0] === 'B' || rest[0] === 'N'));
  }
  status() {
    const L = this.legal();
    if (!L.length) return this.inCheck(this.turn) ? { over: true, result: this.turn === 'w' ? 'b' : 'w', reason: 'CHECKMATE' } : { over: true, result: 'draw', reason: 'STALEMATE' };
    const k = this.keys[this.keys.length - 1];
    if (this.keys.filter(x => x === k).length >= 3) return { over: true, result: 'draw', reason: 'THREEFOLD REPETITION' };
    if (this.half >= 100) return { over: true, result: 'draw', reason: '50-MOVE RULE' };
    if (this.insufficient()) return { over: true, result: 'draw', reason: 'INSUFFICIENT MATERIAL' };
    return { over: false };
  }
  san(m, L = this.legal()) {
    const p = this.b[m.from], t = p.toUpperCase(); let s;
    if (m.flag === 'K') s = 'O-O'; else if (m.flag === 'Q') s = 'O-O-O';
    else {
      const cap = !!this.b[m.to] || m.flag === 'ep';
      if (t === 'P') s = (cap ? 'abcdefgh'[m.from & 7] + 'x' : '') + sqName(m.to) + (m.promo ? '=' + m.promo : '');
      else {
        let dis = ''; const o = L.filter(x => x !== m && x.to === m.to && this.b[x.from] === p);
        if (o.length) { const sf = o.some(x => (x.from & 7) === (m.from & 7)), sr = o.some(x => (x.from >> 3) === (m.from >> 3)); dis = !sf ? 'abcdefgh'[m.from & 7] : (!sr ? String(8 - (m.from >> 3)) : sqName(m.from)); }
        s = t + dis + (cap ? 'x' : '') + sqName(m.to);
      }
    }
    this.make(m); let suf = ''; if (this.inCheck(this.turn)) suf = this.legal().length ? '+' : '#'; this.unmake();
    return s + suf;
  }
}
export function perft(pos, d) { if (!d) return 1; let n = 0; for (const m of pos.legal()) { pos.make(m); n += d === 1 ? 1 : perft(pos, d - 1); pos.unmake(); } return n; }
