import { Pos } from './chess.js';
import { bestMove } from './chess-engine.js';
self.onmessage = e => {
  const { id, moves, depth, timeMs } = e.data, pos = new Pos(), hist = [pos.key()];
  for (const mv of moves) {
    const m = pos.legal().find(x => x.from === mv.from && x.to === mv.to && (x.promo || '') === (mv.promo || ''));
    if (!m) break; pos.make(m); hist.push(pos.key());
  }
  self.postMessage({ id, move: bestMove(pos, { depth, timeMs, history: hist }) });
};
