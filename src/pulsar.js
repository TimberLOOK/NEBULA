/* NEBULA — секрет №8: PULSAR. Состояние: localStorage 'nebula-pulsar' и 'nebula-achievements' (не пересекается с другими ключами). */
import './pulsar.css';
const KEY = 'nebula-pulsar', ACH = 'nebula-achievements', CODE = atob('ZGllcnNvZmZj');
const ls = { g(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } }, s(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const ps = () => ({ discovered: false, solved: false, destroyed: false, ...ls.g(KEY, {}) });
const save = p => ls.s(KEY, { ...ps(), ...p });
const nb = () => window.nebula || {};
const mk = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let el = null, busy = false, win = null, spawnHash = '';

/* ---------- появление ---------- */
const BAD = 'a,button,input,select,textarea,img,svg,video,canvas,label,nav,form,footer,.topbar,.project-card,.category-tile,.mini-card,.marquee,.hero-buttons,.hero-stats,.hero-art,.lang-btn,.secrets-btn,.secret-row,.version-bar,.detail-actions,.detail-stats,.card-grid,.filter-bar,.header-filter-popover';
const hasText = e => [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim());
function free(x, y) {
  for (const [dx, dy] of [[0, 0], [-16, 0], [16, 0], [0, -16], [0, 16], [-12, -12], [12, 12], [-12, 12], [12, -12]]) {
    const px = x + dx, py = y + dy; if (px < 10 || py < 10 || px > innerWidth - 10 || py > innerHeight - 10) return false;
    for (const e of document.elementsFromPoint(px, py)) { if (e === document.documentElement || e === document.body) continue; if (e.closest(BAD) || hasText(e) || /^(H[1-6]|P|SPAN|B|I|SMALL|STRONG|LI)$/.test(e.tagName)) return false; }
  }
  return true;
}
function spot() {
  const cx = innerWidth / 2 + (Math.random() - .5) * 60, cy = innerHeight / 2 + (Math.random() - .5) * 60, max = Math.hypot(innerWidth, innerHeight) / 2;
  let a = Math.random() * 6.28;
  for (let r = 0; r < max; r += 7) { for (let k = 0; k < 4; k++) { a += 2.4; const x = cx + Math.cos(a) * r + (Math.random() - .5) * 24, y = cy + Math.sin(a) * r * .8 + (Math.random() - .5) * 24; if (free(x, y)) return [x, y]; } }
  return null;
}
function spawn() {
  if (el || document.querySelector('.pl-overlay,.ch-overlay')) return;
  const p = spot(); if (!p) return;
  el = mk('div', 'pulsar', '<i class="pl-core"></i><i class="pl-ray r1"></i><i class="pl-ray r2"></i>');
  el.setAttribute('aria-hidden', 'true'); el.style.left = p[0] + scrollX + 'px'; el.style.top = p[1] + scrollY + 'px';
  spawnHash = location.hash; document.body.append(el); el.addEventListener('click', onClick);
}
addEventListener('hashchange', () => { if (el) el.style.display = location.hash === spawnHash ? '' : 'none'; });
function boot() {
  const forced = /[?&]pulsar(=|&|$)/.test(location.search);
  if (forced || (!ps().destroyed && Math.random() < .08)) setTimeout(spawn, 2400);
}
document.readyState === 'complete' ? boot() : addEventListener('load', boot);

/* ---------- эффекты ---------- */
const center = () => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function wash(x, y, strong) { const w = mk('div', 'pl-wash' + (strong ? ' strong' : '')); w.style.cssText = `--x:${x}px;--y:${y}px`; document.body.append(w); setTimeout(() => w.remove(), strong ? 2300 : 1800); }
function rings(x, y, n, strong) {
  const C = ['#7fdcff', '#2f6bff', '#eaf8ff', '#38a8ff', '#1a49d6', '#bfe9ff'], s = Math.hypot(innerWidth, innerHeight) / (strong ? 26 : 40);
  for (let i = 0; i < n; i++) { const r = mk('i', 'pl-ring'); r.style.cssText = `left:${x}px;top:${y}px;--c:${C[i % C.length]};--s:${s};animation-delay:${i * (strong ? 120 : 150)}ms`; document.body.append(r); setTimeout(() => r.remove(), 3600); }
}
function onClick() {
  if (busy) return; busy = true; save({ discovered: true });
  const [x, y] = center(); el.classList.add('flare'); setTimeout(() => el && el.classList.remove('flare'), 900);
  wash(x, y); rings(x, y, 6);
  setTimeout(() => { busy = false; ps().solved ? openFinal() : openDiscovery(); }, 1300);
}

/* ---------- окна ---------- */
function openWin(html) {
  closeNow();
  const ov = mk('div', 'pl-overlay'), card = mk('div', 'pl-card', html); card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); ov.append(card); document.body.append(ov);
  win = { ov, card, esc: null, onDismiss: null };
  win.esc = e => { if (e.key === 'Escape' && !document.querySelector('.pl-confirm-ov')) dismiss(); };
  document.addEventListener('keydown', win.esc);
  ov.addEventListener('mousedown', e => { if (e.target === ov) dismiss(); });
  return win;
}
function closeNow() { if (win) { document.removeEventListener('keydown', win.esc); win.ov.remove(); win = null; } }
function closeWin(cb) { if (!win) return cb && cb(); const w = win; win = null; document.removeEventListener('keydown', w.esc); w.ov.classList.add('out'); setTimeout(() => { w.ov.remove(); cb && cb(); }, 280); }
function dismiss() { if (win && win.onDismiss) win.onDismiss(); }
function note(text) { const n = mk('div', 'pl-note', `<i>◈</i><span>${text}</span>`); document.body.append(n); setTimeout(() => n.classList.add('out'), 4800); setTimeout(() => n.remove(), 5300); }
const X = '<button type="button" class="pl-x" aria-label="Закрыть">×</button>';

function openDiscovery() {
  const w = openWin(`${X}<div class="pl-kicker">NEBULA // DEEP SPACE</div><h2 class="pl-title">PULSAR</h2><p class="pl-sub">An unknown signal has been detected.</p>
    <label class="pl-label" for="plCode">ENTER IDENTIFICATION CODE</label><input id="plCode" class="pl-input" placeholder="Enter code..." autocomplete="off" spellcheck="false" maxlength="40">
    <div class="pl-msg" id="plMsg" role="status"></div><button type="button" class="pl-verify">VERIFY SIGNAL</button>`);
  const input = w.card.querySelector('#plCode'), msg = w.card.querySelector('#plMsg'); let done = false; setTimeout(() => input.focus(), 350);
  w.onDismiss = () => { if (!done) closeWin(() => note('Неизвестный секрет был обнаружен, но остался неразгаданным.')); };
  w.card.querySelector('.pl-x').onclick = dismiss;
  const verify = async () => {
    if (done) return;
    if (input.value.trim().toLowerCase() !== CODE) { msg.textContent = 'SIGNAL REJECTED'; msg.className = 'pl-msg bad'; w.card.classList.remove('nope'); void w.card.offsetWidth; w.card.classList.add('nope'); input.select(); return; }
    done = true; input.classList.add('ok'); input.disabled = true; msg.className = 'pl-msg good'; msg.textContent = 'SIGNAL VERIFIED';
    save({ solved: true }); nb().secretFound && nb().secretFound('pulsar');
    const [x, y] = center(); el.classList.add('flare'); wash(x, y, true); rings(x, y, 9, true);
    await sleep(1800); if (win !== w) return; w.card.classList.add('swap'); await sleep(380); if (win !== w) return; fillFinal(w); w.card.classList.remove('swap');
  };
  w.card.querySelector('.pl-verify').onclick = verify; input.addEventListener('keydown', e => { if (e.key === 'Enter') verify(); });
}
function fillFinal(w) {
  w.card.innerHTML = `${X}<div class="pl-kicker">NEBULA // SIGNAL DECODED</div><h2 class="pl-title">PULSAR</h2><p class="pl-sub">The signal has been decoded.</p>
    <div class="pl-choices"><button type="button" class="pl-big play"><span>СЫГРАТЬ</span></button><button type="button" class="pl-big destroy"><span>УНИЧТОЖИТЬ</span></button></div>`;
  w.onDismiss = () => closeWin(); w.card.querySelector('.pl-x').onclick = dismiss;
  w.card.querySelector('.play').onclick = () => confirmDlg('Вы уверены, что хотите начать партию?', startChess);
  w.card.querySelector('.destroy').onclick = () => confirmDlg('Вы уверены, что хотите уничтожить пульсар?', destroyPulsar);
}
function openFinal() { fillFinal(openWin('')); }
function confirmDlg(text, ok) {
  const ov = mk('div', 'pl-confirm-ov', `<div class="pl-confirm" role="alertdialog" aria-modal="true"><p>${text}</p><div class="pl-confirm-btns"><button type="button" class="pl-yes">Подтвердить</button><button type="button" class="pl-no">Отмена</button></div></div>`);
  document.body.append(ov);
  const close = cb => { document.removeEventListener('keydown', esc, true); ov.classList.add('out'); setTimeout(() => { ov.remove(); cb && cb(); }, 220); };
  const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', esc, true);
  ov.querySelector('.pl-no').onclick = () => close();
  ov.querySelector('.pl-yes').onclick = () => close(ok);
  ov.addEventListener('mousedown', e => { if (e.target === ov) close(); });
}

/* ---------- концовка №2: шахматы ---------- */
function startChess() { closeWin(async () => { try { (await import('./chess-ui.js')).openChess(); } catch (e) { console.error(e); } }); }

/* ---------- концовка №1: уничтожение ---------- */
async function destroyPulsar() {
  closeWin(); save({ destroyed: true });
  await sleep(450); if (!el) return;
  const [x, y] = center(); el.classList.add('unstable'); await sleep(1500);
  el.classList.remove('unstable'); el.classList.add('overload'); await sleep(1000);
  const fl = mk('div', 'pl-flash'); document.body.append(fl); setTimeout(() => fl.remove(), 900);
  for (let i = 0; i < 64; i++) { const p = mk('i', 'pl-part'), a = Math.random() * 6.283, d = 40 + Math.random() * Math.min(innerWidth, 520) * .5; p.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--t:${900 + Math.random() * 1100}ms;--z:${2 + Math.random() * 4}px`; document.body.append(p); setTimeout(() => p.remove(), 2100); }
  rings(x, y, 3, false); el.remove(); el = null;
  await sleep(500); glitch(); await sleep(2300);
  const A = ls.g(ACH, []); if (!A.includes('pulsar_destroyed')) { ls.s(ACH, [...A, 'pulsar_destroyed']); achievement(); }
}
function glitch() {
  const pool = [...document.querySelectorAll('.project-card,.category-tile,.mini-card,.section-heading,.hero-stats>div,.topbar a,.btn,.detail-stats>div,.hero h1')].filter(e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).sort(() => Math.random() - .5).slice(0, 9);
  document.body.classList.add('pl-glitch'); const scan = mk('div', 'pl-scan'); document.body.append(scan);
  const tick = () => pool.forEach(e => { e.style.transition = 'translate .08s,rotate .08s,filter .08s'; e.style.translate = `${(Math.random() - .5) * 18}px ${(Math.random() - .5) * 8}px`; e.style.rotate = `${(Math.random() - .5) * 3}deg`; e.style.filter = Math.random() < .4 ? `hue-rotate(${Math.random() * 90}deg) brightness(1.4)` : ''; });
  const iv = setInterval(tick, 110);
  setTimeout(() => { clearInterval(iv); document.body.classList.remove('pl-glitch'); scan.remove(); pool.forEach(e => { e.style.transition = 'translate .6s ease,rotate .6s ease,filter .6s'; e.style.translate = ''; e.style.rotate = ''; e.style.filter = ''; setTimeout(() => { e.style.transition = ''; }, 700); }); }, 1800);
}
function achievement() {
  const c = mk('div', 'pl-ach', `<div class="pl-ach-ico">✦</div><div class="pl-ach-body"><small>ACHIEVEMENT UNLOCKED</small><b>Пульсар был уничтожен</b><p>Не каждый секрет должен был закончиться именно так.</p><em>SECRET ACHIEVEMENT</em></div><i class="pl-ach-bar"></i>`);
  document.body.append(c); const off = () => { c.classList.add('out'); setTimeout(() => c.remove(), 500); };
  c.onclick = off; setTimeout(off, 9000); nb().fxBurst && nb().fxBurst(innerWidth / 2, 110, ['✦', '★', '✧'], 22, 'fx-gold');
}
