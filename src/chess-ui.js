/* NEBULA chess UI: партия двух ботов (diersoffc — белые, TimberLOOK — чёрные) */
import { Pos, sqName } from './chess.js';
const GL = { K: '♚\uFE0E', Q: '♛\uFE0E', R: '♜\uFE0E', B: '♝\uFE0E', N: '♞\uFE0E', P: '♟\uFE0E' };
const TC = [['5 MIN', 300000], ['10 MIN', 600000], ['30 MIN', 1800000], ['INFINITE', Infinity]];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const fmt = ms => { if (!isFinite(ms)) return '∞'; ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function openChess() {
  if (document.querySelector('.ch-overlay')) return;
  const ov = document.createElement('div'); ov.className = 'ch-overlay';
  ov.innerHTML = `<div class="ch-wrap" role="dialog" aria-modal="true"><button class="ch-close" aria-label="Закрыть">×</button>
  <div class="ch-left">
    <div class="ch-card" data-side="b"><div class="ch-av b">T</div><div class="ch-who"><b>TimberLOOK</b><small>BLACK · BOT</small></div>
      <div class="ch-right"><div class="ch-tc" id="chTc">${TC.map((t, i) => `<button type="button" data-i="${i}">${t[0]}</button>`).join('')}</div><div class="ch-clock" id="chClockb">10:00</div></div></div>
    <div class="ch-boardwrap"><div class="ch-board" id="chBoard"><div class="ch-pieces" id="chPieces"></div></div>
      <div class="ch-result" id="chResult" hidden><div class="ch-res-card"><b id="chResTitle"></b><small id="chResWhy"></small><div class="ch-res-btns"><button type="button" id="chResNew">Новая партия</button><button type="button" id="chResClose">Закрыть</button></div></div></div></div>
    <div class="ch-card" data-side="w"><div class="ch-av w">D</div><div class="ch-who"><b>diersoffc</b><small>WHITE · BOT</small></div>
      <div class="ch-right"><div class="ch-clock" id="chClockw">10:00</div></div></div>
  </div>
  <aside class="ch-side"><div class="ch-side-head">NEBULA // CHESS</div><div class="ch-status" id="chStatus"></div><div class="ch-moves" id="chMoves"></div>
    <div class="ch-actions"><button type="button" id="chNew">Новая партия</button></div></aside></div>`;
  document.body.append(ov);
  const $ = s => ov.querySelector(s), board = $('#chBoard'), layer = $('#chPieces');
  const S = { pos: null, hist: [], sans: [], over: false, clock: { w: 0, b: 0 }, t0: 0, last: null, sel: -1, dests: [], tc: 1, pcs: [], gid: 0 };
  // доска
  let sq = ''; for (let s = 0; s < 64; s++) { const r = s >> 3, c = s & 7; sq += `<div class="ch-sq ${(r + c) & 1 ? 'd' : 'l'}" data-s="${s}">${c === 0 ? `<i class="rk">${8 - r}</i>` : ''}${r === 7 ? `<i class="fl">${'abcdefgh'[c]}</i>` : ''}</div>`; }
  board.insertAdjacentHTML('afterbegin', sq);
  const sqEls = [...board.querySelectorAll('.ch-sq')];
  const ro = new ResizeObserver(() => board.style.setProperty('--sq', board.clientWidth / 8 + 'px')); ro.observe(board);
  // движок (воркер, при недоступности — основной поток)
  let worker = null, jobs = new Map(), jid = 0, engine = null;
  try { worker = new Worker(new URL('./chess-worker.js', import.meta.url), { type: 'module' }); worker.onmessage = e => { const j = jobs.get(e.data.id); if (j) { jobs.delete(e.data.id); j(e.data.move); } }; worker.onerror = () => { worker = null; }; } catch { worker = null; }
  async function think() {
    const moves = S.hist.slice(), depth = 5, timeMs = 1400;
    if (worker) return new Promise(res => { const id = ++jid; jobs.set(id, res); worker.postMessage({ id, moves, depth, timeMs }); setTimeout(() => { if (jobs.has(id)) { jobs.delete(id); res(null); } }, 9000); });
    engine = engine || await import('./chess-engine.js');
    const p = new Pos(), h = [p.key()];
    for (const mv of moves) { const m = p.legal().find(x => x.from === mv.from && x.to === mv.to && (x.promo || '') === (mv.promo || '')); p.make(m); h.push(p.key()); }
    await sleep(30); return engine.bestMove(p, { depth: 3, timeMs: 900, history: h });
  }
  // фигуры
  const place = (el, s) => { el.style.transform = `translate(${(s & 7) * 100}%,${(s >> 3) * 100}%)`; };
  function buildPieces() {
    layer.innerHTML = ''; S.pcs = Array(64).fill(null);
    S.pos.b.forEach((p, s) => { if (!p) return; const el = document.createElement('div'); el.className = 'ch-piece ' + (p < 'a' ? 'w' : 'b'); el.textContent = GL[p.toUpperCase()]; place(el, s); layer.append(el); S.pcs[s] = { el, t: p.toUpperCase() }; });
  }
  function movePieces(m, w) {
    const P = S.pcs, mover = P[m.from], capSq = m.flag === 'ep' ? m.to + (w ? 8 : -8) : m.to, cap = P[capSq];
    if (cap) { cap.el.classList.add('gone'); setTimeout(() => cap.el.remove(), 280); P[capSq] = null; }
    P[m.from] = null; P[m.to] = mover; mover.el.style.zIndex = 3; place(mover.el, m.to); setTimeout(() => { mover.el.style.zIndex = ''; }, 350);
    if (m.flag === 'K' || m.flag === 'Q') { const f = m.flag === 'K' ? (w ? 63 : 7) : (w ? 56 : 0), t = m.flag === 'K' ? (w ? 61 : 5) : (w ? 59 : 3); P[t] = P[f]; P[f] = null; place(P[t].el, t); }
    if (m.promo) { mover.t = m.promo; mover.el.textContent = GL[m.promo]; mover.el.classList.add('promo'); }
  }
  function marks() {
    sqEls.forEach(e => { e.classList.remove('last', 'sel', 'dot', 'capt', 'chk'); });
    if (S.last) S.last.forEach(s => sqEls[s].classList.add('last'));
    if (S.sel >= 0) { sqEls[S.sel].classList.add('sel'); S.dests.forEach(m => sqEls[m.to].classList.add(S.pos.b[m.to] || m.flag === 'ep' ? 'capt' : 'dot')); }
    if (!S.over && S.pos.inCheck(S.pos.turn)) sqEls[S.pos.b.indexOf(S.pos.turn === 'w' ? 'K' : 'k')].classList.add('chk');
  }
  board.addEventListener('click', e => {
    if (S.over) return; const r = board.getBoundingClientRect();
    const s = Math.floor((e.clientY - r.top) / (r.height / 8)) * 8 + Math.floor((e.clientX - r.left) / (r.width / 8));
    const p = S.pos.b[s]; if (p && (p < 'a') === (S.pos.turn === 'w') && S.sel !== s) { S.sel = s; S.dests = S.pos.legal().filter(m => m.from === s); } else { S.sel = -1; S.dests = []; }
    marks();
  });
  function renderMoves() {
    const rows = []; for (let i = 0; i < S.sans.length; i += 2) rows.push(`<span class="n">${i / 2 + 1}.</span><span>${S.sans[i]}</span><span>${S.sans[i + 1] || ''}</span>`);
    $('#chMoves').innerHTML = rows.join(''); $('#chMoves').scrollTop = 1e6;
  }
  function clocks() {
    for (const c of ['w', 'b']) {
      let ms = S.clock[c]; if (!S.over && S.pos.turn === c && isFinite(ms)) ms -= performance.now() - S.t0;
      const el = $('#chClock' + c); el.textContent = fmt(ms); el.classList.toggle('low', isFinite(ms) && ms < 10000);
      el.closest('.ch-card').classList.toggle('active', !S.over && S.pos.turn === c);
    }
  }
  function status(t) { $('#chStatus').textContent = t; }
  function end(res, why) {
    S.over = true; S.gid++; S.sel = -1; S.dests = []; marks(); clocks();
    $('#chResTitle').textContent = res === 'w' ? 'WHITE WINS' : res === 'b' ? 'BLACK WINS' : 'DRAW'; $('#chResWhy').textContent = why;
    $('#chResult').hidden = false; status(res === 'draw' ? 'GAME DRAWN' : (res === 'w' ? 'diersoffc' : 'TimberLOOK') + ' WINS');
  }
  const flagWin = loser => { const w = loser === 'w' ? 'b' : 'w'; if (S.pos.cannotMate(w)) end('draw', 'TIMEOUT VS INSUFFICIENT MATERIAL'); else end(w, 'ON TIME'); };
  async function turn() {
    const my = S.gid, side = S.pos.turn; status((side === 'w' ? 'diersoffc' : 'TimberLOOK') + ' is thinking…');
    const t = performance.now(), mv = await think(); if (my !== S.gid || S.over) return;
    const L = S.pos.legal(); let m = mv && L.find(x => x.from === mv.from && x.to === mv.to && (x.promo || '') === (mv.promo || '')); if (!m) m = L[Math.floor(Math.random() * L.length)];
    S.sel = m.from; S.dests = L.filter(x => x.from === m.from); marks();
    await sleep(Math.max(500, 900 - (performance.now() - t))); if (my !== S.gid || S.over) return;
    apply(m, L);
  }
  function apply(m, L) {
    const pos = S.pos, mover = pos.turn, w = mover === 'w', now = performance.now();
    if (isFinite(S.clock[mover])) S.clock[mover] -= now - S.t0; S.t0 = now;
    const san = pos.san(m, L); movePieces(m, w); pos.play(m);
    S.hist.push({ from: m.from, to: m.to, promo: m.promo || '' }); S.sans.push(san); S.last = [m.from, m.to]; S.sel = -1; S.dests = [];
    marks(); renderMoves();
    if (isFinite(S.clock[mover]) && S.clock[mover] <= 0) return flagWin(mover);
    const st = pos.status(); clocks(); if (st.over) return end(st.result, st.reason); turn();
  }
  function newGame() {
    S.gid++; S.pos = new Pos(); S.hist = []; S.sans = []; S.over = false; S.last = null; S.sel = -1; S.dests = [];
    const ms = TC[S.tc][1]; S.clock = { w: ms, b: ms }; S.t0 = performance.now();
    $('#chResult').hidden = true; buildPieces(); renderMoves(); marks(); clocks();
    ov.querySelectorAll('#chTc button').forEach((b, i) => b.classList.toggle('on', i === S.tc)); turn();
  }
  const tick = setInterval(() => { if (S.over || !S.pos) return; clocks(); const c = S.pos.turn; if (isFinite(S.clock[c]) && S.clock[c] - (performance.now() - S.t0) <= 0) { S.clock[c] = 0; flagWin(c); } }, 100);
  $('#chTc').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.tc = +b.dataset.i; newGame(); });
  $('#chNew').onclick = $('#chResNew').onclick = newGame;
  const close = () => { S.gid++; S.over = true; clearInterval(tick); ro.disconnect(); if (worker) worker.terminate(); document.removeEventListener('keydown', esc); ov.classList.add('out'); setTimeout(() => ov.remove(), 260); };
  const esc = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', esc); $('.ch-close').onclick = $('#chResClose').onclick = close;
  newGame();
}
