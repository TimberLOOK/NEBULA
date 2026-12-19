import './style.css';
import './v16.css';
import './i18n.js';
import './pulsar.js';

const API = 'https://api.modrinth.com/v2';
const state = {
  page: 'home', type: 'mod', query: '', loader: '', gameVersion: '', category: '',
  sort: 'relevance', offset: 0, limit: 24, results: [], loading: false,
  current: null, versions: [], modal: null, toastTimer: null, packReturn: null
};

const $ = (s, root=document) => root.querySelector(s);
const escapeHTML = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pretty = n => Intl.NumberFormat(nbLocale(), { notation: n > 9999 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(n || 0);
const loaders = ['fabric','forge','neoforge','quilt'];
const versions = ['1.21.1','1.21.4','1.20.1','1.20.4','1.19.2','1.18.2','1.16.5'];
const iconFallback = `<span class="fallback-icon">✦</span>`;

function projectUrl(p) { return `#/project/${p.project_id || p.id || p.slug}`; }
function card(p) {
  const img = p.icon_url ? `<img src="${escapeHTML(p.icon_url)}" alt="" loading="lazy" onerror="this.style.display='none'">` : iconFallback;
  const typeLabel = p.project_type === 'modpack' ? 'МОДПАК' : 'МОД';
  const tags = (p.categories || []).slice(0,3).map(x => `<span class="tag">${escapeHTML(x)}</span>`).join('');
  return `<article class="project-card" data-id="${escapeHTML(p.project_id || p.id || p.slug)}" tabindex="0" role="link" aria-label="Открыть ${escapeHTML(p.title)}">
    <div class="card-top"><div class="project-icon">${img}</div><span class="type-pill">${typeLabel}</span><button class="quick-open" aria-label="Открыть проект">↗</button></div>
    <div class="card-copy"><h3>${escapeHTML(p.title || 'Без названия')}</h3><p>${escapeHTML(p.description || 'Описание проекта пока не указано.')}</p></div>
    <div class="tag-row">${tags}</div>
    <div class="card-bottom"><span>⇩ ${pretty(p.downloads)}</span><span class="open-label">Открыть проект <b>→</b></span></div>
  </article>`;
}

function shell() {
  $('#app').innerHTML = `
    <div class="ambient ambient-one"></div><div class="ambient ambient-two"></div>
    <header class="topbar">
      <a class="brand" href="#/" aria-label="NEBULA — главная"><span class="brand-mark"><img src="/nebula-mark.svg" alt="" width="25" height="25"></span><span>NEBULA<span class="brand-dot">.</span></span></a>
      <nav class="main-nav">
        <a href="#/" data-nav="home">Главная</a><a href="#/mods" data-nav="mods">Моды</a><a href="#/modpacks" data-nav="modpacks">Модпаки</a>
      </nav>
      <div class="header-tools">
        <button class="header-tool random-header" id="headerRandom" title="Случайный проект"><span class="tool-icon">✧</span><span>Случайная подборка</span></button>
        <form class="header-search" id="headerSearchForm"><span class="header-search-icon">⌕</span><input id="headerSearchInput" type="search" placeholder="Поиск проектов…" autocomplete="off"><button class="header-search-submit" type="submit" aria-label="Искать">↗</button></form>
        <div class="header-filter-wrap"><button class="header-tool" id="headerFilterToggle" aria-expanded="false"><span class="tool-icon">☷</span><span>Фильтры</span><span class="tool-chevron">⌄</span></button>
          <div class="header-filter-popover" id="headerFilterPopover" hidden>
            <div class="filter-title"><span>ФИЛЬТРЫ КАТАЛОГА</span><button id="headerResetFilters" type="button">Сбросить</button></div>
            <label class="filter-label">Загрузчик</label><div class="loader-options">${loaders.map(x=>`<button class="filter-chip" type="button" data-header-loader="${x}">${x}</button>`).join('')}</div>
            <label class="filter-label">Тематика</label><div class="loader-options">${[['adventure','Приключения'],['technology','Технологии'],['magic','Магия']].map(([k,t])=>`<button class="filter-chip" type="button" data-header-theme="${k}">${t}</button>`).join('')}</div>
            <label class="filter-label" for="headerSortSelect">Сортировка</label><select id="headerSortSelect"><option value="relevance">По релевантности</option><option value="downloads">По популярности</option><option value="updated">Недавно обновлённые</option><option value="newest">Сначала новые</option></select>
            <p class="header-filter-note">Фильтры применятся к выбранному каталогу.</p>
          </div>
        </div>
      </div>
      <div class="top-actions"><button class="theme-toggle" id="themeToggle" type="button" aria-label="Переключить тему" title="Переключить тему"><span class="theme-toggle-track"><span class="theme-toggle-thumb">☾</span></span><span class="theme-toggle-label">ТЕМА</span></button><span class="live-dot"></span><span class="api-label">MODRINTH CATALOG</span><button class="icon-btn mobile-menu" id="mobileMenu" aria-label="Открыть меню">☰</button></div>
    </header>
    <main id="view"></main>
    <footer><a class="brand footer-brand" href="#/"><span class="brand-mark"><img src="/nebula-mark.svg" alt="" width="25" height="25"></span><span>NEBULA<span class="brand-dot">.</span></span></a><span>Неофициальный каталог Minecraft-проектов</span><span>Данные: Modrinth API</span></footer>
    <div id="modal-root"></div><div id="toast" class="toast"></div>`;
  $('#mobileMenu').addEventListener('click', () => $('.main-nav').classList.toggle('nav-open'));
  const themeToggle = $('#themeToggle');
  const savedTheme = localStorage.getItem('nebula-theme');
  setTheme(savedTheme === 'light' ? 'light' : 'dark');
  themeToggle.addEventListener('click', () => window.nebulaToggleTheme(themeToggle));
  window.__setTheme = setTheme;
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('.hero-art').forEach(a => { a.dataset.front = theme === 'light' ? 'day' : 'night'; });
    localStorage.setItem('nebula-theme', theme);
    themeToggle?.classList.toggle('is-light', theme === 'light');
    const thumb = themeToggle?.querySelector('.theme-toggle-thumb');
    if (thumb) thumb.textContent = theme === 'light' ? '☀' : '☾';
    themeToggle?.setAttribute('aria-label', theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему');
  }
  $('#headerSearchForm').addEventListener('submit', e => {
    e.preventDefault(); state.query=$('#headerSearchInput').value.trim(); state.offset=0;
    const target=state.page==='modpacks'?'#/modpacks':'#/mods'; navigate(target);
  });
  $('#headerRandom').onclick=()=>randomProject(state.page==='modpacks'?'modpack':(state.page==='mods'?'mod':(Math.random()>.5?'mod':'modpack')));
  const filterToggle=$('#headerFilterToggle'), filterPopover=$('#headerFilterPopover');
  filterToggle.onclick=()=>{ const open=filterPopover.hidden; filterPopover.hidden=!open; filterToggle.classList.toggle('is-open',open); filterToggle.setAttribute('aria-expanded',String(open)); };
  document.querySelectorAll('[data-header-theme]').forEach(b=>b.onclick=()=>{state.category=state.category===b.dataset.headerTheme?'':b.dataset.headerTheme;syncHeaderFilters();applyHeaderFilters();});
  $('#headerSortSelect').onchange=e=>{state.sort=e.target.value;applyHeaderFilters();};
  document.querySelectorAll('[data-header-loader]').forEach(b=>b.onclick=()=>{state.loader=state.loader===b.dataset.headerLoader?'':b.dataset.headerLoader;document.querySelectorAll('[data-header-loader]').forEach(x=>x.classList.toggle('active',x.dataset.headerLoader===state.loader));applyHeaderFilters();});
  $('#headerResetFilters').onclick=()=>{state.loader='';state.gameVersion='';state.category='';state.sort='relevance';$('#headerSortSelect').value='relevance';document.querySelectorAll('[data-header-loader],[data-header-theme]').forEach(x=>x.classList.remove('active'));renderVersionBar();applyHeaderFilters();};
  $('#headerSearchInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#headerSearchForm').requestSubmit();}});
  window.addEventListener('click', e => {
    const popover = $('#headerFilterPopover');
    const toggle = $('#headerFilterToggle');
    if (popover && toggle && !e.target.closest('.header-filter-wrap')) {
      popover.hidden = true; toggle.setAttribute('aria-expanded','false'); toggle.classList.remove('is-open');
    }
  });
  // Cursor-following glow: keep the original proximity light, independent of the passing sheen.
  const glowSelector = '.project-card, .category-tile, button, .btn, .header-tool, .header-search-submit, .pack-mod-row, .filter-chip';
  const glowSurfaces = new Set();
  const prepareGlow = surface => {
    if (surface.dataset.glowReady) return;
    surface.dataset.glowReady = '1';
    surface.classList.add('cursor-glow-surface');
    const layer = document.createElement('span');
    layer.className = 'cursor-glow-layer';
    layer.setAttribute('aria-hidden', 'true');
    surface.prepend(layer);
  };
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const candidates = document.querySelectorAll(glowSelector);
    const active = e.target instanceof Element ? e.target.closest(glowSelector) : null;
    candidates.forEach(surface => {
      prepareGlow(surface);
      const rect = surface.getBoundingClientRect();
      const nearX = Math.max(rect.left, Math.min(e.clientX, rect.right));
      const nearY = Math.max(rect.top, Math.min(e.clientY, rect.bottom));
      const distance = Math.hypot(e.clientX - nearX, e.clientY - nearY);
      const isHovered = surface === active || surface.contains(e.target);
      const reach = 105;
      const proximity = isHovered ? 1 : Math.max(0, 1 - distance / reach);
      surface.style.setProperty('--glow-x', `${e.clientX - rect.left}px`);
      surface.style.setProperty('--glow-y', `${e.clientY - rect.top}px`);
      surface.style.setProperty('--glow-opacity', String(isHovered ? 1 : proximity * .42));
      surface.style.setProperty('--glow-strength', String(isHovered ? 1 : proximity));
      surface.classList.toggle('cursor-glow-active', isHovered);
      if (proximity > 0) glowSurfaces.add(surface); else glowSurfaces.delete(surface);
    });
  }, { passive: true });
  window.addEventListener('pointerleave', () => {
    glowSurfaces.forEach(surface => {
      surface.style.setProperty('--glow-opacity', '0');
      surface.style.setProperty('--glow-strength', '0');
      surface.classList.remove('cursor-glow-active');
    });
    glowSurfaces.clear();
  });

  window.addEventListener('click', e => {
    const c = e.target.closest('.project-card');
    if (c) navigate(`#/project/${c.dataset.id}`);
  });
  window.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement?.classList.contains('project-card')) {
      e.preventDefault(); navigate(`#/project/${document.activeElement.dataset.id}`);
    }
    if (e.key === 'Escape') closeModal();
  });
}

function hero() {
  return `<section class="hero">
    <div class="hero-orb orb-a"></div><div class="hero-orb orb-b"></div>
    <button class="lang-btn" id="langBtn" type="button" aria-haspopup="dialog" aria-label="Язык"><span class="lang-globe">◍</span><span class="lang-code">RU</span><span class="lang-chev">⌄</span></button><div class="hero-content"><div class="eyebrow"><span class="eyebrow-line"></span> ТВОЯ СЛЕДУЮЩАЯ ИГРА НАЧИНАЕТСЯ ЗДЕСЬ</div>
      <h1>Прокачай свой<br><span class="gradient-text">Minecraft.</span></h1>
      <p class="hero-sub">Моды, модпаки и новые способы играть.<br>Находи то, что подходит именно твоему миру.</p>
      <div class="hero-buttons"><button class="btn btn-primary" id="exploreMods">Исследовать каталог <span>↗</span></button><button class="btn btn-ghost" id="surpriseHero">✧ Удиви меня</button></div>
      <div class="hero-stats"><div><b>∞</b><span>идей для игры</span></div><i></i><div><b>2</b><span>категории проектов</span></div><i></i><div><b>LIVE</b><span>каталог Modrinth</span></div></div>
    </div><div class="hero-art" data-front="${document.documentElement.dataset.theme==='light'?'day':'night'}"><div class="planet-slot slot-night" data-planet="night" role="button" tabindex="0" aria-label="Тёмная планета"><div class="planet-lift"><div class="planet planet-main planet-night"><div class="planet-shine"></div><div class="planet-ring"></div><span class="planet-glyph">✦</span><svg class="egg-svg" viewBox="0 0 200 200" aria-hidden="true"><g><path class="fill" pathLength="1" style="--d:.5s" d="M50 76L90 92L84 112L56 104Z"/><path class="fill" pathLength="1" style="--d:.6s" d="M150 76L110 92L116 112L144 104Z"/><path pathLength="1" style="--d:.1s" d="M50 76L90 92L84 112L56 104Z"/><path pathLength="1" style="--d:.2s" d="M150 76L110 92L116 112L144 104Z"/><path pathLength="1" style="--d:.45s" d="M42 66L96 84"/><path pathLength="1" style="--d:.5s" d="M158 66L104 84"/><path pathLength="1" style="--d:.7s" d="M100 100L94 128L105 130"/><path pathLength="1" style="--d:.9s" d="M42 142L56 157L68 140L80 159L92 141L104 160L116 141L128 159L140 141L152 157L160 141"/><path pathLength="1" style="--d:1.5s" d="M62 150V140M86 152V143M110 153V143M134 152V142"/><path pathLength="1" style="--d:1.7s" d="M70 40L82 52L74 64"/><path pathLength="1" style="--d:2s" d="M112 60C128 53 142 47 158 36"/><path pathLength="1" style="--d:2.6s" d="M140 35L158 36L147 50"/></g></svg></div></div></div><div class="planet-slot slot-day" data-planet="day" role="button" tabindex="0" aria-label="Светлая планета"><div class="planet-lift"><div class="planet planet-day"><div class="planet-shine"></div><span class="planet-glyph">✦</span><svg class="egg-svg" viewBox="0 0 200 200" aria-hidden="true"><g><path class="fill" pathLength="1" style="--d:.5s" d="M50 76L90 92L84 112L56 104Z"/><path class="fill" pathLength="1" style="--d:.6s" d="M150 76L110 92L116 112L144 104Z"/><path pathLength="1" style="--d:.1s" d="M50 76L90 92L84 112L56 104Z"/><path pathLength="1" style="--d:.2s" d="M150 76L110 92L116 112L144 104Z"/><path pathLength="1" style="--d:.45s" d="M42 66L96 84"/><path pathLength="1" style="--d:.5s" d="M158 66L104 84"/><path pathLength="1" style="--d:.7s" d="M100 100L94 128L105 130"/><path pathLength="1" style="--d:.9s" d="M42 142L56 157L68 140L80 159L92 141L104 160L116 141L128 159L140 141L152 157L160 141"/><path pathLength="1" style="--d:1.5s" d="M62 150V140M86 152V143M110 153V143M134 152V142"/><path pathLength="1" style="--d:1.7s" d="M70 40L82 52L74 64"/><path pathLength="1" style="--d:2s" d="M112 60C128 53 142 47 158 36"/><path pathLength="1" style="--d:2.6s" d="M140 35L158 36L147 50"/></g></svg></div></div></div><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><span class="float-chip chip-one">MODS / 01</span><span class="float-chip chip-two">EXPLORE THE UNKNOWN</span><span class="spark spark-one">✧</span><span class="spark spark-two">✦</span></div>
    <div class="hero-bottom-line"><span>SCROLL TO EXPLORE</span><span class="scroll-mark">↓</span><span>01 — DISCOVER</span></div>
  </section>`;
}

function homeView() {
  $('#view').innerHTML = `${hero()}
    <section class="section-block">
      <div class="section-heading"><div><div class="eyebrow">НАЧНИ СВОЁ ПРИКЛЮЧЕНИЕ</div><h2>Выбери свой <span class="gradient-text">путь.</span></h2></div><p>Два направления. Тысячи способов<br>изменить привычный Minecraft.</p></div>
      <div class="category-grid">
        <button class="category-tile mod-tile" id="tileMods"><span class="tile-index">01 / MODS</span><span class="tile-icon">✧</span><strong>Моды</strong><small>Новые механики, измерения и возможности.</small><span class="tile-arrow">↗</span></button>
        <button class="category-tile pack-tile" id="tilePacks"><span class="tile-index">02 / MODPACKS</span><span class="tile-icon">◈</span><strong>Модпаки</strong><small>Готовые сборки для совершенно нового опыта.</small><span class="tile-arrow">↗</span></button>
      </div>
    </section>
    <section class="section-block featured-section"><div class="section-heading"><div><div class="eyebrow">СВЕЖИЕ НАХОДКИ</div><h2>Популярное <span class="gradient-text">сейчас.</span></h2></div><a class="text-link" href="#/mods">Весь каталог <b>→</b></a></div><div class="marquees" id="featuredGrid"><div class="mq-skel"></div><div class="mq-skel"></div><div class="mq-skel"></div></div></section>
    <section class="random-banner"><div><div class="eyebrow">НЕ ЗНАЕШЬ, ЧТО ВЫБРАТЬ?</div><h2>Доверься <span class="gradient-text">случаю.</span></h2><p>Один клик — и новая идея для твоего следующего мира.</p></div><button class="btn btn-primary" id="randomHome">✧ Случайная подборка <span>↗</span></button><div class="random-decoration">✳</div></section><div class="secret-row"><button class="secrets-btn" id="secretsBtn" type="button"><span>✦ Секреты</span><b class="sb-count">0/7</b></button><i class="secret-star" aria-hidden="true">✦</i></div>`;
  $('#exploreMods').onclick = () => navigate('#/mods');
  $('#surpriseHero').onclick = () => randomProject('mod');
  $('#tileMods').onclick = () => navigate('#/mods');
  $('#tilePacks').onclick = () => navigate('#/modpacks');
  $('#randomHome').onclick = () => randomProject(Math.random() > .5 ? 'mod' : 'modpack');
  loadFeatured(); updateSecretsCount();
}

async function loadFeatured() {
  const box = $('#featuredGrid'); if (!box) return;
  try {
    const [m1, m2, t1, t2] = await Promise.all([fetchProjects({type:'mod', limit:20, sort:'follows'}), fetchProjects({type:'modpack', limit:20, sort:'follows'}), fetchProjects({type:'mod', limit:12, sort:'downloads'}), fetchProjects({type:'modpack', limit:12, sort:'downloads'})]);
    const mix = []; for (let i = 0; i < 12; i++) { if (t1[i]) mix.push(t1[i]); if (t2[i]) mix.push(t2[i]); }
    if (!$('#featuredGrid')) return;
    $('#featuredGrid').innerHTML = marquee('ПОПУЛЯРНЫЕ МОДЫ', m1, 'mq-right') + marquee('ПОПУЛЯРНЫЕ МОДПАКИ', m2, 'mq-left') + marquee('ЛИДЕРЫ ПО СКАЧИВАНИЯМ', mix, 'mq-right');
  } catch { if ($('#featuredGrid')) $('#featuredGrid').innerHTML = `<div class="empty-state">Не удалось загрузить каталог. Проверь подключение и обнови страницу.</div>`; }
}

function catalogView(type) {
  state.page = type === 'mod' ? 'mods' : 'modpacks';
  state.type = type; state.offset = 0; $('#headerSearchInput').value=state.query;
  const title = type === 'mod' ? 'Моды' : 'Модпаки';
  $('#view').innerHTML = `<section class="catalog-head"><div class="eyebrow">NEBULA / CATALOG / ${type.toUpperCase()}</div><h1>${title}<span class="gradient-text">.</span></h1><p>${type==='mod'?'Меняй правила, добавляй механики и открывай новые возможности.':'Готовые миры, объединённые одной идеей. Выбирай сборку под свой стиль.'}</p><div class="version-bar" id="versionBar"></div></section>
    <section class="catalog-layout catalog-layout-new"><div class="catalog-content">
      <div class="results-meta"><span id="resultsLabel">Загружаем проекты…</span><span>ОБНОВЛЯЕТСЯ В РЕАЛЬНОМ ВРЕМЕНИ</span></div><div class="card-grid catalog-grid" id="catalogGrid"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div><button class="btn btn-more" id="loadMore">Показать ещё <span>↓</span></button></div></section>`;
  $('#headerSearchInput').value=state.query;
  $('#loadMore').onclick=()=>searchCatalog(false);
  renderVersionBar();
  searchCatalog(true);
}

function applyHeaderFilters(){
  renderVersionBar();
  const onCatalog = location.hash==='#/mods' || location.hash==='#/modpacks';
  if(onCatalog) searchCatalog(true);
  else navigate(state.page==='modpacks'?'#/modpacks':'#/mods');
}

async function fetchProjects({type='mod', query='', limit=24, offset=0, sort='downloads', loader='', gameVersion='', category=''}) {
  const facets = [[`project_type:${type}`]];
  if (loader) facets.push([`categories:${loader}`]);
  if (gameVersion) facets.push([`versions:${gameVersion}`]);
  if (category) facets.push([`categories:${category}`]);
  const params = new URLSearchParams({query, limit:String(limit), offset:String(offset), index:sort==='relevance'?'relevance':sort});
  params.set('facets', JSON.stringify(facets));
  const r = await fetch(`${API}/search?${params}`);
  if (!r.ok) throw new Error('Modrinth API error');
  const data = await r.json(); return data.hits || [];
}

async function searchCatalog(reset) {
  if (state.loading) return;
  if (reset) { state.offset=0; state.results=[]; }
  state.loading=true;
  const grid=$('#catalogGrid'), label=$('#resultsLabel'), more=$('#loadMore');
  if (reset) grid.innerHTML='<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
  if (more) more.disabled=true;
  try {
    const hits=await fetchProjects({type:state.type,query:state.query,limit:state.limit,offset:state.offset,sort:state.sort,loader:state.loader,gameVersion:state.gameVersion,category:state.category});
    state.results=reset?hits:[...state.results,...hits];
    if (grid) grid.innerHTML=state.results.length?state.results.map(card).join(''):`<div class="empty-state"><span>⌕</span><h3>Ничего не найдено</h3><p>Попробуй изменить запрос или сбросить фильтры.</p></div>`;
    if(label) label.textContent=`Найдено проектов: ${state.results.length}${hits.length===state.limit?'+':''}`;
    if(more) { more.disabled=hits.length<state.limit; more.style.display=hits.length<state.limit?'none':'inline-flex'; }
    state.offset+=hits.length;
  } catch(e) { if(grid) grid.innerHTML='<div class="empty-state">Каталог временно недоступен. Попробуй ещё раз чуть позже.</div>'; if(label) label.textContent='Ошибка загрузки'; }
  state.loading=false;
}

let randomBusy = false;
async function randomProject(type) {
  if (randomBusy) return;
  randomBusy = true;
  showToast('Подбираем случайный проект…');
  try {
    // Modrinth Search API не поддерживает index=random: берём широкий пул
    // популярных проектов и выбираем случайный элемент уже на стороне сайта.
    const hits=await fetchProjects({type,limit:100,sort:'downloads'});
    const p=hits.length ? hits[Math.floor(Math.random()*hits.length)] : null;
    if(p) navigate(projectUrl(p)); else showToast('Пока не удалось найти проект.');
  } catch { showToast('Каталог временно недоступен. Проверь подключение.'); }
  finally { randomBusy = false; }
}

async function projectView(id) {
  $('#view').innerHTML='<div class="detail-loading"><div class="loader-ring"></div><p>Открываем проект…</p></div>';
  try {
    const r=await fetch(`${API}/project/${encodeURIComponent(id)}`);
    if(!r.ok) throw new Error();
    const p=await r.json(); state.current=p;
    const vr=await fetch(`${API}/project/${p.id}/version`);
    state.versions=vr.ok?await vr.json():[];
    const isPack=p.project_type==='modpack';
    const routeParams = new URLSearchParams(location.hash.split('?')[1] || '');
    const fromPackId = routeParams.get('fromPack');
    const focusModId = routeParams.get('focus');
    const returnLink = (!isPack && fromPackId) ? `<a class="back-link pack-return-link" href="#/project/${encodeURIComponent(fromPackId)}?restoreMod=${encodeURIComponent(focusModId || p.id)}">← Вернуться к модпаку</a>` : `<a class="back-link" href="#/${isPack?'modpacks':'mods'}">← Назад к каталогу</a>`;
    const icon=p.icon_url?`<img src="${escapeHTML(p.icon_url)}" alt="">`:iconFallback;
    const categories=(p.categories||[]).slice(0,8).map(x=>`<span class="tag">${escapeHTML(x)}</span>`).join('');
    const body=markdownLite(p.body||p.description||'Автор пока не добавил подробное описание.');
    $('#view').innerHTML=`<div class="detail-page">${returnLink}
      <section class="detail-hero"><div class="detail-icon">${icon}</div><div class="detail-main"><div class="eyebrow">${isPack?'MODPACK':'MOD'} / MODRINTH PROJECT</div><h1>${escapeHTML(p.title)}<span class="gradient-text">.</span></h1><p>${escapeHTML(p.description||'Описание отсутствует.')}</p><div class="detail-tags">${categories}</div></div><div class="detail-actions"><button class="btn btn-primary" id="downloadBtn">↓ Скачать</button>${isPack?'<button class="btn btn-ghost" id="packModsBtn">▦ Моды в сборке</button>':''}<a class="btn btn-ghost modrinth-btn" href="${mrBase(p)}" target="_blank" rel="noopener"><b class="mr-mark">◈</b> Открыть на Modrinth <span>↗</span></a></div></section>
      <div class="detail-stats"><div><span>ЗАГРУЗКИ</span><b>${pretty(p.downloads)}</b></div><div><span>ПОДПИСЧИКИ</span><b>${pretty(p.followers)}</b></div><div><span>АВТОР</span><b>${escapeHTML(p.author||'Не указан')}</b></div><div><span>ЛИЦЕНЗИЯ</span><b>${escapeHTML(p.license?.id||'Не указана')}</b></div></div>
      <div class="detail-columns"><article class="description-panel"><div class="panel-heading"><span>01 / ABOUT</span><h2>О проекте</h2></div><div class="markdown-body">${body}</div></article><aside class="versions-panel"><div class="panel-heading"><span>02 / RELEASES</span><h2>Версии</h2></div><div class="version-list">${state.versions.slice(0,30).map((v,i)=>`<div class="version-item" role="button" tabindex="0" data-vi="${i}"><div><b>${escapeHTML(v.name||v.version_number)}</b><small>${escapeHTML(v.version_number)} · ${escapeHTML((v.loaders||[]).join(', ')||'любая платформа')}</small></div><span>${escapeHTML((v.game_versions||[]).slice(0,3).join(', '))}</span></div>`).join('')||'<p class="muted">Информация о версиях недоступна.</p>'}</div></aside></div>
      <div class="detail-bottom"><span>ПРОЕКТ ПРЕДОСТАВЛЕН MODRINTH</span><span>NEBULA / ${escapeHTML(p.slug)}</span></div></div>`;
    $('#downloadBtn').onclick=()=>window.open(mrVersions(p,state.gameVersion,state.loader),'_blank','noopener');
    document.querySelectorAll('.version-item').forEach(el=>{const open=()=>showVersionMenu(p,state.versions[+el.dataset.vi]);el.onclick=open;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}};});
    if(isPack) {
      $('#packModsBtn').onclick=()=>showPackMods(p,state.versions);
      const restoreModId = routeParams.get('restoreMod');
      if (restoreModId) showPackMods(p,state.versions,restoreModId);
    }
  } catch { $('#view').innerHTML='<div class="empty-state detail-error"><h2>Проект не найден</h2><p>Возможно, он был удалён или каталог временно недоступен.</p><a class="btn btn-primary" href="#/">На главную</a></div>'; }
}

function markdownLite(md) {
  // Safe, intentionally small Markdown renderer for project descriptions.
  return escapeHTML(md).split(/\n{2,}/).map(block=>{
    if(/^### /.test(block)) return `<h3>${block.slice(4)}</h3>`;
    if(/^## /.test(block)) return `<h2>${block.slice(3)}</h2>`;
    if(/^- /.test(block)) return `<ul>${block.split('\n').map(x=>`<li>${x.replace(/^- /,'')}</li>`).join('')}</ul>`;
    return `<p>${block.replace(/\n/g,'<br>')}</p>`;
  }).join('');
}

async function showPackMods(pack, versionsList, focusModId='') {
  openModal('mods', '<div class="modal-loading"><div class="loader-ring"></div><p>Собираем список модов…</p></div>');
  try {
    const version=versionsList.find(v=>v.dependencies?.length)||versionsList[0];
    const deps=(version?.dependencies||[]).filter(d=>d.project_id);
    const projects=await Promise.all(deps.slice(0,60).map(async d=>{
      try { const r=await fetch(`${API}/project/${d.project_id}`); return r.ok?await r.json():null; } catch{return null;}
    }));
    const valid=projects.filter(Boolean);
    const content=`<div class="modal-kicker">MODPACK CONTENTS</div><h2>Моды в сборке</h2><p class="modal-sub">${escapeHTML(pack.title)} · ${valid.length} проектов</p><div class="pack-mod-list">${valid.map(p=>`<div class="pack-mod-row ${p.id===focusModId?'is-focused':''}" data-pack-mod="${escapeHTML(p.id)}" role="link" tabindex="0" aria-label="Открыть мод ${escapeHTML(p.title)}"><div class="mini-project-icon">${p.icon_url?`<img src="${escapeHTML(p.icon_url)}" alt="">`:'✦'}</div><div class="pack-mod-info"><b>${escapeHTML(p.title)}</b><small>${escapeHTML(p.description||'')}</small></div><a class="pack-mod-external" href="https://modrinth.com/mod/${escapeHTML(p.slug)}" target="_blank" rel="noopener" aria-label="Открыть ${escapeHTML(p.title)} на Modrinth">↗</a></div>`).join('')||'<p class="muted">В выбранной версии список зависимостей не указан.</p>'}</div>`;
    openModal('mods',content);
    const openInternal = id => {
      state.packReturn = { packId: pack.id, modId: id };
      closeModal();
      navigate(`#/project/${encodeURIComponent(id)}?fromPack=${encodeURIComponent(pack.id)}&focus=${encodeURIComponent(id)}`);
    };
    document.querySelectorAll('[data-pack-mod]').forEach(row=>{
      row.addEventListener('click', e=>{
        if(e.target.closest('.pack-mod-external')) return;
        openInternal(row.dataset.packMod);
      });
      row.addEventListener('keydown', e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();openInternal(row.dataset.packMod);}
      });
    });
    if (focusModId) {
      requestAnimationFrame(() => {
        const target=document.querySelector(`[data-pack-mod="${CSS.escape(focusModId)}"]`);
        target?.scrollIntoView({block:'center',behavior:'smooth'});
        if(target){target.classList.add('is-restored');setTimeout(()=>target.classList.remove('is-restored'),2400);}
      });
    }
  } catch { openModal('mods','<h2>Не удалось загрузить список</h2><p class="modal-sub">Попробуй открыть окно ещё раз.</p>'); }
}

function openModal(type, custom='', projectHref='') {
  const root=$('#modal-root');
  let content=custom;
  if(type==='download') content=`<div class="modal-symbol">↓</div><div class="modal-kicker">MODRINTH PROJECT</div><h2>Открыть проект на Modrinth?</h2><p class="modal-sub">Загрузка и выбор файлов доступны на оригинальной странице проекта. NEBULA пока не скачивает файлы самостоятельно.</p><a class="btn btn-primary modal-ok modal-external" href="${escapeHTML(projectHref)}" target="_blank" rel="noopener noreferrer">Перейти на Modrinth ↗</a><button class="btn btn-ghost modal-ok" id="modalOk">Остаться в NEBULA</button>`;
  root.innerHTML=`<div class="modal-backdrop" id="modalBackdrop"><section class="modal-card ${type==='mods'?'wide-modal':''}" role="dialog" aria-modal="true">${content}<button class="modal-close" id="modalClose" aria-label="Закрыть">×</button></section></div>`;
  $('#modalClose').onclick=closeModal;
  $('#modalBackdrop').onclick=e=>{if(e.target.id==='modalBackdrop')closeModal();};
  $('#modalOk')?.addEventListener('click',closeModal);
}
function closeModal(){ $('#modal-root').innerHTML=''; }
function showToast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(state.toastTimer); state.toastTimer=setTimeout(()=>t.classList.remove('show'),2600); }
function navigate(hash){ if(location.hash===hash) render(); else location.hash=hash; }
function render(){
  const hash=location.hash||'#/'; const route=hash.split('?')[0]; const parts=route.replace(/^#\/?/,'').split('/');
  document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('active',a.dataset.nav===(parts[0]||'home')));
  $('.main-nav')?.classList.remove('nav-open');
  if(parts[0]==='project'&&parts[1]) projectView(decodeURIComponent(parts[1]));
  else if(parts[0]==='mods') catalogView('mod');
  else if(parts[0]==='modpacks') catalogView('modpack');
  else { state.page='home'; state.query='';state.loader='';state.gameVersion='';homeView(); }
}
shell();
window.addEventListener('hashchange',render);
render();


/* ===== V16: тема через планеты, пасхалка, анимация кнопок ===== */
window.nebulaToggleTheme = origin => {
  const root = document.documentElement, next = root.dataset.theme === 'light' ? 'dark' : 'light';
  const apply = () => window.__setTheme(next);
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('theme-fade'); apply(); setTimeout(() => root.classList.remove('theme-fade'), 700); return;
  }
  const r = origin?.getBoundingClientRect?.();
  const x = r ? r.left + r.width / 2 : innerWidth / 2, y = r ? r.top + r.height / 2 : innerHeight / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
    { duration: 900, easing: 'cubic-bezier(.5,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
};
let eggBusy = false;
function planetClick(slot) {
  const art = slot.closest('.hero-art'); if (!art) return;
  if (art.dataset.front !== slot.dataset.planet) { window.nebulaToggleTheme(slot); return; }
  if (eggBusy) return; eggBusy = true; secretFound('planet');
  slot.classList.add('egg-on', 'is-front');
  setTimeout(() => art.classList.add('egg-hint'), 1450);
  setTimeout(() => { slot.classList.remove('egg-on', 'is-front'); art.classList.remove('egg-hint'); eggBusy = false; }, 2850);
}
document.addEventListener('click', e => { const s = e.target.closest?.('.planet-slot'); if (s) planetClick(s); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('planet-slot')) { e.preventDefault(); planetClick(e.target); } });
const fxSel = '.btn,.header-tool,.filter-chip';
function wrapBtn(b) {
  if (b.querySelector(':scope > .btn-fx')) return;
  if (b.classList.contains('btn')) [...b.childNodes].forEach(n => {
    if (n.nodeType === 3 && n.textContent.trim()) {
      const w = document.createElement('span'), a = document.createElement('span'), c = document.createElement('span');
      w.className = 'btn-label'; a.className = 'bl-a'; c.className = 'bl-b'; c.setAttribute('aria-hidden', 'true');
      a.textContent = c.textContent = n.textContent.trim(); w.append(a, c); n.replaceWith(w);
    }
  });
  const fx = document.createElement('span'); fx.className = 'btn-fx'; fx.setAttribute('aria-hidden', 'true'); b.append(fx);
}
let scanQueued = false;
const scan = () => { scanQueued = false; document.querySelectorAll(fxSel).forEach(wrapBtn); };
new MutationObserver(() => { if (!scanQueued) { scanQueued = true; requestAnimationFrame(scan); } }).observe(document.body, { childList: true, subtree: true });
scan();
document.addEventListener('pointerdown', e => {
  const b = e.target.closest?.(fxSel), fx = b?.querySelector(':scope > .btn-fx'); if (!fx) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, i = document.createElement('i');
  i.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  fx.append(i); setTimeout(() => i.remove(), 750);
});


/* ===== V16.1: ссылки Modrinth, меню версий, выбор версии ===== */
const mrBase = p => `https://modrinth.com/${p.project_type === 'modpack' ? 'modpack' : 'mod'}/${encodeURIComponent(p.slug)}`;
const mrVersions = (p, v = '', l = '') => { const q = new URLSearchParams(); if (v) q.set('g', v); if (l) q.set('l', l); const t = q.toString(); return `${mrBase(p)}/versions${t ? '?' + t : ''}`; };
const cap = x => x ? x[0].toUpperCase() + x.slice(1) : x;
const miniIcon = p => `<div class="mini-project-icon">${p.icon_url ? `<img src="${escapeHTML(p.icon_url)}" alt="">` : '✦'}</div>`;

function showVersionMenu(p, v) {
  if (!v) return;
  const gv = v.game_versions || [], ld = v.loaders || [];
  const chips = [...gv.slice(0, 10).map(x => `<span class="vm-chip">${escapeHTML(x)}</span>`), ...ld.map(x => `<span class="vm-chip vm-loader">${escapeHTML(cap(x))}</span>`), `<span class="vm-chip vm-type">${escapeHTML(v.version_type || 'release')}</span>`].join('');
  const date = v.date_published ? new Date(v.date_published).toLocaleDateString(nbLocale()) : '';
  openModal('mods', `<div class="modal-kicker">ВЕРСИЯ ${p.project_type === 'modpack' ? 'МОДПАКА' : 'МОДА'}</div><h2>${escapeHTML(v.name || v.version_number)}</h2>
    <p class="modal-sub">${escapeHTML(p.title)} · ${escapeHTML(v.version_number)}${date ? ' · ' + date : ''} · ↓ ${pretty(v.downloads || 0)}</p>
    <div class="vm-chips">${chips}</div>
    <div class="vm-actions">
      <a class="btn btn-primary" href="${mrBase(p)}/version/${encodeURIComponent(v.version_number)}" target="_blank" rel="noopener">Открыть версию на Modrinth <span>↗</span></a>
      <button class="btn btn-ghost" id="vmProject">К странице проекта <span>→</span></button>
    </div>`);
  $('#vmProject').onclick = () => { closeModal(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
}

let gvCache = null;
async function gameVersions() {
  if (gvCache) return gvCache;
  try { const r = await fetch(`${API}/tag/game_version`); gvCache = (await r.json()).filter(v => v.version_type === 'release').map(v => v.version); }
  catch { gvCache = versions; }
  return gvCache;
}
const minorOf = v => v.split('.').slice(0, 2).join('.');
function syncHeaderFilters() {
  document.querySelectorAll('[data-header-loader]').forEach(x => x.classList.toggle('active', x.dataset.headerLoader === state.loader));
  document.querySelectorAll('[data-header-theme]').forEach(x => x.classList.toggle('active', x.dataset.headerTheme === state.category));
}
function renderVersionBar() {
  const bar = $('#versionBar'); if (!bar) return;
  const label = [state.gameVersion, state.loader && cap(state.loader), state.category && ({adventure:'Приключения',technology:'Технологии',magic:'Магия'}[state.category])].filter(Boolean).join(' · ');
  bar.innerHTML = `<button class="btn btn-ghost" id="vbPick"><b class="mr-mark">◈</b> Выбрать версию <span>↗</span></button>${label ? `<span class="vb-pill">${escapeHTML(label)}<button id="vbClear" aria-label="Сбросить версию">✕</button></span>` : ''}`;
  $('#vbPick').onclick = openVersionPicker;
  $('#vbClear')?.addEventListener('click', () => { state.gameVersion = ''; state.loader = ''; state.category = ''; syncHeaderFilters(); renderVersionBar(); searchCatalog(true); });
}
async function openVersionPicker() {
  const all = await gameVersions(), minors = [...new Set(all.map(minorOf))];
  const sel = { v: state.gameVersion, l: state.loader, t: state.type === 'modpack' ? 'modpack' : 'mod', m: minorOf(state.gameVersion || all[0]) };
  openModal('mods', `<div class="modal-kicker">ВЫБОР ВЕРСИИ</div><h2>Подбери версию</h2><p class="modal-sub">Выбери версию Minecraft и загрузчик — ниже сразу появятся подходящие проекты.</p>
    <div class="vp-label">ТИП</div><div class="vp-row-chips" id="vpTypes"></div>
    <div class="vp-label">ВЕРСИЯ MINECRAFT</div><div class="vp-minors" id="vpMinors"></div><div class="vp-chips" id="vpChips"></div>
    <div class="vp-label">ЗАГРУЗЧИК</div><div class="vp-row-chips" id="vpLoaders"></div>
    <div class="vp-label">ПОДХОДЯЩИЕ ПРОЕКТЫ</div><div class="vp-results" id="vpResults"></div>
    <div class="vp-foot"><button class="btn btn-ghost" id="vpReset">Сбросить</button><button class="btn btn-primary" id="vpApply">Показать в каталоге <span>↗</span></button></div>`);
  const chip = (txt, on, attr) => `<button type="button" class="vp-chip${on ? ' on' : ''}" ${attr}>${txt}</button>`;
  let tok = 0, timer;
  const draw = () => {
    $('#vpTypes').innerHTML = chip('Моды', sel.t === 'mod', 'data-t="mod"') + chip('Модпаки', sel.t === 'modpack', 'data-t="modpack"');
    $('#vpMinors').innerHTML = minors.map(m => chip(m, m === sel.m, `data-m="${m}"`)).join('');
    $('#vpChips').innerHTML = all.filter(v => minorOf(v) === sel.m).map(v => chip(v, v === sel.v, `data-v="${v}"`)).join('');
    $('#vpLoaders').innerHTML = loaders.map(l => chip(cap(l), l === sel.l, `data-l="${l}"`)).join('');
  };
  const load = async () => {
    const box = $('#vpResults'), my = ++tok;
    if (!sel.v && !sel.l) { box.innerHTML = '<p class="muted">Выбери версию или загрузчик.</p>'; return; }
    box.innerHTML = '<div class="vp-loading"><div class="loader-ring"></div></div>';
    try {
      const hits = await fetchProjects({ type: sel.t, limit: 8, sort: 'downloads', loader: sel.l, gameVersion: sel.v });
      if (my !== tok) return;
      box.innerHTML = hits.map(h => `<div class="vp-item">${miniIcon(h)}<div class="vp-info"><b>${escapeHTML(h.title)}</b><small>${escapeHTML(h.description || '')}</small></div><div class="vp-acts"><button class="vp-btn" data-go="${escapeHTML(h.project_id)}">Страница</button><a class="vp-btn" href="${mrBase(h)}" target="_blank" rel="noopener">Modrinth ↗</a></div></div>`).join('') || '<p class="muted">Для этой комбинации ничего не найдено.</p>';
    } catch { if (my === tok) box.innerHTML = '<p class="muted">Не удалось загрузить проекты.</p>'; }
  };
  const refresh = () => { draw(); clearTimeout(timer); timer = setTimeout(load, 180); };
  const root = $('.modal-card');
  root.addEventListener('click', e => {
    const b = e.target.closest('.vp-chip,[data-go]'); if (!b) return;
    if (b.dataset.go) { closeModal(); navigate(`#/project/${encodeURIComponent(b.dataset.go)}`); return; }
    if (b.dataset.t) sel.t = b.dataset.t;
    if (b.dataset.m) sel.m = b.dataset.m;
    if (b.dataset.v) sel.v = sel.v === b.dataset.v ? '' : b.dataset.v;
    if (b.dataset.l) sel.l = sel.l === b.dataset.l ? '' : b.dataset.l;
    refresh();
  });
  $('#vpReset').onclick = () => { sel.v = ''; sel.l = ''; refresh(); };
  $('#vpApply').onclick = () => {
    state.type = sel.t; state.gameVersion = sel.v; state.loader = sel.l; syncHeaderFilters(); closeModal();
    const target = sel.t === 'modpack' ? '#/modpacks' : '#/mods';
    if (location.hash === target) catalogView(sel.t); else navigate(target);
  };
  refresh();
}


/* ===== V18: три пасхалки главной ===== */
function fxBurst(x, y, chars, n, cls = '') {
  for (let i = 0; i < n; i++) {
    const e = document.createElement('span'), a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 130;
    e.className = 'fx-p ' + cls; e.textContent = chars[i % chars.length];
    e.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--r:${Math.random() * 360}deg;` + (cls === 'fx-px' ? `background:${['#4fb34a','#5cc656','#46a042','#67d160'][i % 4]}` : '');
    document.body.append(e); setTimeout(() => e.remove(), 1400);
  }
}
let infN = 0, infT;
document.addEventListener('click', e => {
  const b = e.target.closest?.('.hero-stats b');
  if (b && b.textContent.trim() === '∞!old') {
    clearTimeout(infT); infT = setTimeout(() => infN = 0, 1400);
    if (++infN >= 3) {
      infN = 0; b.classList.add('inf-spin'); const r = b.getBoundingClientRect();
      fxBurst(r.left + r.width / 2, r.top + r.height / 2, ['∞', '✦', '✧', '·'], 24);
      setTimeout(() => b.classList.remove('inf-spin'), 1400);
    }
  }
  const sp = e.target.closest?.('.hero-art .spark-old');
  if (sp && !sp.dataset.busy) {
    sp.dataset.busy = '1'; sp.style.opacity = '0';
    const r = sp.getBoundingClientRect(), tx = -innerWidth * .7, ty = innerHeight * .45, st = document.createElement('div');
    st.className = 'shoot'; st.style.cssText = `left:${r.left}px;top:${r.top}px;--tx:${tx}px;--ty:${ty}px;--a:${Math.atan2(ty, tx) * 180 / Math.PI}deg`;
    document.body.append(st);
    setTimeout(() => { st.remove(); fxBurst(r.left + tx, r.top + ty, ['✦', '✧', '·'], 14); showToast('Загадай мод ✦'); }, 1250);
    setTimeout(() => { sp.style.opacity = ''; delete sp.dataset.busy; }, 2200);
  }
});
let keys = '', creeperBusy = false;
document.addEventListener('keydown', e => {
  if (state.page !== 'home' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.key.length !== 1) return;
  keys = (keys + e.key.toLowerCase()).slice(-7);
  if ((keys.endsWith('creeper') || keys.endsWith('крипер') || keys.endsWith('скуузук')) && !creeperBusy) { keys = ''; creeperEgg(); }
});
function creeperEgg() {
  creeperBusy = true;
  const dark = '1,1 2,1 5,1 6,1 1,2 2,2 5,2 6,2 3,3 4,3 2,4 3,4 4,4 5,4 2,5 3,5 4,5 5,5 2,6 5,6'.split(' '), g = ['#4fb34a', '#5cc656', '#46a042', '#67d160'];
  let rects = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${dark.includes(x + ',' + y) ? '#0b0b0b' : g[(x * 3 + y * 5) % 4]}"/>`;
  const el = document.createElement('div'); el.className = 'creeper-egg';
  el.innerHTML = `<svg viewBox="0 0 8 8" shape-rendering="crispEdges">${rects}</svg><span class="creeper-say">ssssss…</span>`;
  document.body.append(el);
  setTimeout(() => el.classList.add('swell'), 1400);
  setTimeout(() => {
    const r = el.querySelector('svg').getBoundingClientRect(), f = document.createElement('div'); f.className = 'nb-flash';
    document.body.append(f); setTimeout(() => f.remove(), 600);
    fxBurst(r.left + r.width / 2, r.top + r.height / 2, ['■'], 34, 'fx-px');
    document.body.classList.add('quake'); el.remove();
    setTimeout(() => { document.body.classList.remove('quake'); creeperBusy = false; }, 500);
  }, 2400);
}


/* ===== V19: тайная цепочка и улучшенный крипер ===== */
const CREEPER_DARK = '1,1 2,1 5,1 6,1 1,2 2,2 5,2 6,2 3,3 4,3 2,4 3,4 4,4 5,4 2,5 3,5 4,5 5,5 2,6 5,6'.split(' ');
const creeperSVG = (gold = false) => { const g = gold ? ['#ffd34d', '#ffc61a', '#f5b700', '#ffe27a'] : ['#4fb34a', '#5cc656', '#46a042', '#67d160']; let r = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${CREEPER_DARK.includes(x + ',' + y) ? (gold ? '#3a2600' : '#0b0b0b') : g[(x * 3 + y * 5) % 4]}"/>`; return `<svg viewBox="0 0 8 8" shape-rendering="crispEdges">${r}</svg>`; };
let secBusy = false;
document.addEventListener('click', e => {
  const st = e.target.closest?.('.secret-star');
  if (!st || secBusy || state.page !== 'home') return;
  secBusy = true; st.classList.add('lit'); secretFound('star');
  const r = st.getBoundingClientRect(); fxBurst(r.left + r.width / 2, r.top + r.height / 2, ['✦', '✧'], 8);
  const pop = document.createElement('button'); pop.className = 'sec-pop'; pop.type = 'button';
  pop.innerHTML = `<span class="sec-face">${creeperSVG()}</span><span>Найти рандом</span><i class="sec-bar"></i>`;
  document.body.append(pop);
  const end = () => { pop.remove(); st.classList.remove('lit'); secBusy = false; };
  const t = setTimeout(end, 9000);
  pop.onclick = () => { clearTimeout(t); pop.remove(); st.classList.remove('lit'); openSecretPrompt(); };
});
function openSecretPrompt() {
  const ov = document.createElement('div'); ov.className = 'sec-overlay';
  ov.innerHTML = `<div class="sec-card" role="dialog" aria-modal="true"><button class="sec-x" aria-label="Закрыть">×</button><div class="sec-ico">${creeperSVG()}</div><div class="modal-kicker">ТССС…</div><h3>Что-то шипит рядом</h3><p>Назови того, кто взрывает всё вокруг.<br><small>можно по-русски или по-английски</small></p><input id="secInput" autocomplete="off" spellcheck="false" placeholder="имя гостя…"><div class="sec-msg" id="secMsg"></div><button class="btn btn-primary" id="secGo">Позвать <span>↗</span></button></div>`;
  document.body.append(ov);
  const input = ov.querySelector('#secInput'), card = ov.querySelector('.sec-card'); input.focus();
  const close = () => { ov.remove(); secBusy = false; document.removeEventListener('keydown', esc); };
  const esc = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', esc);
  const go = () => {
    const v = input.value.trim().toLowerCase();
    if (['creeper', 'крипер', 'скуузук'].includes(v)) { close(); creeperUltra(); return; }
    card.classList.remove('nope'); void card.offsetWidth; card.classList.add('nope');
    ov.querySelector('#secMsg').textContent = 'Не то… оно ещё шипит.'; input.select();
  };
  ov.querySelector('#secGo').onclick = go;
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  ov.querySelector('.sec-x').onclick = close;
  ov.addEventListener('click', e => { if (e.target === ov) close(); });
}
function crackSVG(cx, cy) {
  const W = innerWidth, H = innerHeight, rays = 11 + Math.floor(Math.random() * 4); let paths = '';
  for (let i = 0; i < rays; i++) {
    let a = i / rays * Math.PI * 2 + Math.random() * .4, x = cx, y = cy; const len = Math.max(W, H) * (.35 + Math.random() * .5), n = 7; let d = `M${cx} ${cy}`;
    for (let k = 0; k < n; k++) {
      a += (Math.random() - .5) * .5; const l = len / n * (.6 + Math.random() * .8); x += Math.cos(a) * l; y += Math.sin(a) * l; d += `L${x | 0} ${y | 0}`;
      if (k > 1 && Math.random() < .35) { const b = a + (Math.random() < .5 ? -1 : 1) * (.7 + Math.random() * .5); d += `M${x | 0} ${y | 0}L${(x + Math.cos(b) * l * 1.4) | 0} ${(y + Math.sin(b) * l * 1.4) | 0}M${x | 0} ${y | 0}`; }
    }
    paths += `<path pathLength="1" d="${d}" style="animation-delay:${i * 22}ms"/>`;
  }
  return `<svg class="cracks" viewBox="0 0 ${W} ${H}" aria-hidden="true">${paths}</svg>`;
}
function creeperUltra() {
  creeperBusy = true; const gold = Math.random() < .2;
  const dim = document.createElement('div'); dim.className = 'ultra-dim';
  const big = document.createElement('div'); big.className = 'creeper-egg ultra';
  big.innerHTML = `${creeperSVG(gold)}<span class="creeper-say">sssssssssss…</span>`;
  const mk = side => { const m = document.createElement('div'); m.className = 'creeper-mini ' + side; m.innerHTML = creeperSVG(gold); return m; };
  const minis = [mk('l'), mk('r')];
  document.body.append(dim, big, ...minis); document.body.classList.add('rumble');
  setTimeout(() => { big.classList.add('swell'); document.body.classList.add('rumble-hard'); }, 1300);
  setTimeout(() => {
    const r = big.querySelector('svg').getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const f = document.createElement('div'); f.className = 'nb-flash'; document.body.append(f); setTimeout(() => f.remove(), 700);
    fxBurst(cx, cy, gold ? ['✦', '★', '◆'] : ['■'], 70, gold ? 'fx-gold' : 'fx-px'); fxBurst(cx, cy, ['✦', gold ? '★' : '■'], 24, gold ? 'fx-gold' : '');
    [dim, big, ...minis].forEach(x => x.remove());
    document.body.classList.remove('rumble', 'rumble-hard');
    if (gold) { secretFound('golden'); creeperBusy = false; secBusy = false; showToast('Золотой крипер! Повезло ✦'); return; }
    const cr = document.createElement('div'); cr.innerHTML = crackSVG(cx, cy); const svg = cr.firstChild; document.body.append(svg);
    document.body.classList.add('shattered');
    const bits = [...document.querySelectorAll('.category-tile,.project-card,.float-chip,.hero-stats>div,.section-heading,.random-banner')].sort(() => Math.random() - .5).slice(0, 7);
    bits.forEach(el => { el.style.transition = 'translate .45s cubic-bezier(.3,1.6,.5,1),rotate .45s'; el.style.translate = `${(Math.random() - .5) * 40}px ${14 + Math.random() * 30}px`; el.style.rotate = `${(Math.random() - .5) * 14}deg`; });
    setTimeout(() => {
      svg.style.opacity = '0'; document.body.classList.remove('shattered');
      bits.forEach(el => { el.style.transition = 'translate .9s ease,rotate .9s ease'; el.style.translate = ''; el.style.rotate = ''; });
      setTimeout(() => { svg.remove(); bits.forEach(el => { el.style.transition = ''; }); creeperBusy = false; secBusy = false; showToast('Экран цел… почти ✦'); }, 1100);
    }, 4600);
  }, 2700);
}


/* ===== V20: языки и бегущие подборки ===== */
function nbLocale() { try { return ({ ru: 'ru-RU', en: 'en-US', es: 'es-ES', de: 'de-DE', zh: 'zh-CN' })[localStorage.getItem('nebula-lang')] || 'ru-RU'; } catch { return 'ru-RU'; } }
const miniCard = (p, copy) => `<article class="project-card mini-card" data-id="${escapeHTML(p.project_id || p.id || p.slug)}" tabindex="${copy ? -1 : 0}" role="link" aria-label="Открыть ${escapeHTML(p.title)}"><div class="project-icon">${p.icon_url ? `<img src="${escapeHTML(p.icon_url)}" alt="" loading="lazy" onerror="this.style.display='none'">` : iconFallback}</div><div class="mini-copy"><h3>${escapeHTML(p.title || 'Без названия')}</h3><small><span class="mini-type">${p.project_type === 'modpack' ? 'МОДПАК' : 'МОД'}</span><span>⇩ ${pretty(p.downloads)}</span></small></div></article>`;
function marquee(label, items, dir) {
  return `<div class="mq-row"><div class="mq-label">${label}</div><div class="marquee ${dir}" style="--dur:${Math.max(30, items.length * 5)}s"><div class="marquee-track"><div class="mq-half">${items.map(p => miniCard(p, false)).join('')}</div><div class="mq-half" aria-hidden="true">${items.map(p => miniCard(p, true)).join('')}</div></div></div></div>`;
}
document.addEventListener('nebula-lang', () => { if (state.page === 'home') homeView(); });


/* ===== V21: ещё пасхалки и прокачка старых ===== */
function fxRing(x, y) { const r = document.createElement('i'); r.className = 'fx-ring'; r.style.cssText = `left:${x}px;top:${y}px`; document.body.append(r); setTimeout(() => r.remove(), 900); }
let inf2 = 0, infT2;
document.addEventListener('click', e => {
  const b = e.target.closest?.('.hero-stats b'); if (!b || b.textContent.trim() !== '∞') return;
  clearTimeout(infT2); infT2 = setTimeout(() => inf2 = 0, 1300); inf2++;
  const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  fxRing(cx, cy); b.classList.remove('inf-tap'); void b.offsetWidth; b.classList.add('inf-tap');
  if (inf2 === 3) { secretFound('inf'); b.classList.add('inf-spin'); fxBurst(cx, cy, ['∞', '✦', '✧', '·'], 28); setTimeout(() => b.classList.remove('inf-spin'), 1400); }
  if (inf2 === 8) { inf2 = 0; infinityShow(); }
});
function infinityShow() {
  if (document.querySelector('.inf-show')) return;
  const el = document.createElement('div'); el.className = 'inf-show';
  el.innerHTML = `<svg viewBox="0 0 200 100" aria-hidden="true"><path id="infP" pathLength="1" d="M100 50C130 10 190 10 190 50C190 90 130 90 100 50C70 10 10 10 10 50C10 90 70 90 100 50Z"/><circle r="3.2"><animateMotion dur="2.6s" repeatCount="indefinite"><mpath href="#infP"/></animateMotion></circle><circle r="2.2" class="c2"><animateMotion dur="2.6s" begin="-1.3s" repeatCount="indefinite"><mpath href="#infP"/></animateMotion></circle></svg>`;
  for (let i = 0; i < 26; i++) { const t = document.createElement('span'); t.className = 'inf-rain'; t.textContent = ['∞', '✦', '✧'][i % 3]; t.style.cssText = `left:${Math.random() * 100}vw;font-size:${14 + Math.random() * 26}px;animation-delay:${Math.random() * 1.6}s;animation-duration:${2.4 + Math.random() * 1.8}s`; el.append(t); }
  document.body.append(el); showToast('Бесконечность — не предел');
  setTimeout(() => el.classList.add('out'), 4200); setTimeout(() => el.remove(), 5300);
}
function wishPop() {
  if (document.querySelector('.wish-pop')) return;
  const b = document.createElement('button'); b.className = 'sec-pop wish-pop'; b.type = 'button';
  b.innerHTML = '<span class="sec-face">✦</span><span>Загадать мод</span><i class="sec-bar"></i>'; document.body.append(b);
  const t = setTimeout(() => b.remove(), 7000);
  b.onclick = () => { clearTimeout(t); b.remove(); randomProject(Math.random() > .5 ? 'mod' : 'modpack'); };
}
document.addEventListener('click', e => {
  const sp = e.target.closest?.('.hero-art .spark'); if (!sp || sp.dataset.busy2) return;
  sp.dataset.busy2 = '1'; sp.style.opacity = '0'; secretFound('spark');
  const r = sp.getBoundingClientRect(), shower = Math.random() < .4;
  const launch = (x, y, dx, dy, delay = 0) => {
    const st = document.createElement('div'); st.className = 'shoot';
    st.style.cssText = `left:${x}px;top:${y}px;--tx:${dx}px;--ty:${dy}px;--a:${Math.atan2(dy, dx) * 180 / Math.PI}deg;animation-delay:${delay}ms;animation-fill-mode:both`;
    document.body.append(st); setTimeout(() => { st.remove(); fxBurst(x + dx, y + dy, ['✦', '✧', '·'], shower ? 6 : 14); }, 1250 + delay);
  };
  if (!shower) { launch(r.left, r.top, -innerWidth * .7, innerHeight * .45); setTimeout(() => showToast('Загадай мод ✦'), 1250); }
  else { for (let i = 0; i < 6; i++) launch(innerWidth * (.25 + Math.random() * .7), -20 + Math.random() * innerHeight * .2, -innerWidth * (.35 + Math.random() * .3), innerHeight * (.4 + Math.random() * .3), i * 260); setTimeout(() => { showToast('Желание услышано ✦'); wishPop(); }, 2800); }
  setTimeout(() => { sp.style.opacity = ''; delete sp.dataset.busy2; }, 3200);
});
const KON = 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a'; let kp = [];
document.addEventListener('keydown', e => {
  if (state.page !== 'home' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  kp.push(({ 'и': 'b', 'ф': 'a' })[e.key] || (e.key.length === 1 ? e.key.toLowerCase() : e.key)); kp = kp.slice(-10);
  if (kp.join() === KON) { kp = []; secretFound('konami'); if (!document.body.classList.contains('disco')) { document.body.classList.add('disco'); showToast('Режим туманности ✦'); setTimeout(() => document.body.classList.remove('disco'), 7000); } }
});
let logoN = 0, logoT;
document.addEventListener('click', e => {
  const m = e.target.closest?.('.topbar .brand-mark'); if (!m || state.page !== 'home') return;
  clearTimeout(logoT); logoT = setTimeout(() => logoN = 0, 2000);
  if (++logoN >= 5) { logoN = 0; secretFound('logo'); m.classList.remove('logo-spin'); void m.offsetWidth; m.classList.add('logo-spin'); const r = m.getBoundingClientRect(); fxBurst(r.left + r.width / 2, r.top + r.height / 2, ['✦', '✧', '·'], 16); }
});


/* ===== Журнал секретов =====
   ВАЖНО: каждую новую пасхалку добавляй в secrets() ниже и вызывай secretFound('id') в её коде.
   w — очень слабый намёк (пока не найдена), d — нормальное описание (после находки).
   Счётчик на кнопке и окно «Секреты» подхватят её автоматически. */
function secrets() {
  return [
    { id: 'planet', n: 'Лицо на планете', w: 'Присмотрись к планетам.', d: 'Нажми на большую планету в центре главной.' },
    { id: 'inf', n: 'Бесконечность', w: 'Значки под кнопками не так просты.', d: 'Быстро нажимай на знак ∞ под кнопками: 3 раза — вихрь, 8 раз — сюрприз.' },
    { id: 'spark', n: 'Падающая звезда', w: 'Небо не стоит на месте.', d: 'Нажми на мерцающую искорку рядом с планетами.' },
    { id: 'golden', n: 'Золотой крипер', w: 'Иногда гость блестит.', d: 'Улучшенный крипер из тайной звезды иногда оказывается золотым — шанс примерно 1 из 5. Повторяй цепочку.' },
    { id: 'star', n: 'Тайная звезда', w: 'У страницы есть дно, а на дне — свет.', d: 'Нажми на искорку внизу главной, затем на кнопку «Найти рандом» и назови гостя.' },
    { id: 'konami', n: 'Легендарный код', w: 'Классика с геймпада, но на клавиатуре.', d: 'Нажми на клавиатуре: ↑ ↑ ↓ ↓ ← → ← → B A (на главной).' },
    { id: 'pulsar', n: 'Пульсар', w: 'Иногда в космосе мигает что-то крошечное.', d: 'Редкий голубой пульсар появляется на сайте случайно, примерно в одной загрузке из двенадцати. Нажми на него и введи код.' },
    { id: 'logo', n: 'Значок NEBULA', w: 'Знак в шапке не прочь поиграть.', d: 'Быстро нажми на значок NEBULA в шапке 5 раз (на главной).' },
  ];
}
function secretsGet() { try { const ids = secrets().map(x => x.id); return JSON.parse(localStorage.getItem('nebula-secrets') || '[]').filter(id => ids.includes(id)); } catch { return []; } }
function updateSecretsCount() {
  const n = secretsGet().length, t = secrets().length;
  document.querySelectorAll('.sb-count').forEach(e => e.textContent = `${n}/${t}`);
  document.querySelectorAll('.secrets-btn').forEach(e => { e.classList.toggle('fresh', n === 0); e.classList.toggle('done', n >= t); });
}
function secretFound(id) {
  const a = secretsGet(), t = secrets().length; if (a.includes(id)) return; a.push(id);
  try { localStorage.setItem('nebula-secrets', JSON.stringify(a)); } catch {}
  updateSecretsCount();
  setTimeout(() => { fxBurst(innerWidth / 2, 96, ['✦', '✧', '·'], 18); showToast(`Секрет найден ✦ ${a.length}/${t}`); }, 1200);
  if (a.length >= t) setTimeout(() => {
    [.25, .5, .75].forEach((k, i) => setTimeout(() => fxBurst(innerWidth * k, innerHeight * .4, ['✦', '★', '✧'], 26, 'fx-gold'), i * 350));
    showToast('Все секреты найдены! Ты — Хранитель туманности ✦');
  }, 3600);
}
function openSecrets() {
  if (document.querySelector('.sx-overlay')) return;
  const list = secrets(), got = secretsGet(), n = list.length, all = got.length >= n;
  const pos = list.map((_, i) => [20 + i * (260 / Math.max(1, n - 1)), i % 2 ? 24 : 58]);
  const lit = list.map(x => got.includes(x.id));
  const lines = pos.slice(1).map((q, i) => `<line x1="${pos[i][0]}" y1="${pos[i][1]}" x2="${q[0]}" y2="${q[1]}" class="${lit[i] && lit[i + 1] ? 'on' : ''}"/>`).join('');
  const stars = pos.map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r="${lit[i] ? 4.5 : 2.5}" class="${lit[i] ? 'on' : ''}"/>`).join('');
  const ov = document.createElement('div'); ov.className = 'lang-overlay sx-overlay';
  ov.innerHTML = `<div class="lang-card sx-card" role="dialog" aria-modal="true"><button class="lang-x" aria-label="Закрыть">×</button><div class="lang-kicker">EASTER EGGS</div><h3>Журнал секретов</h3>${all ? '<div class="sx-title">✦ Хранитель туманности</div>' : ''}<p>Найди все пасхалки. Здесь только тихие намёки — настоящее описание откроется после находки.</p><svg class="sx-sky${all ? ' done' : ''}" viewBox="0 0 300 80" aria-hidden="true">${lines}${stars}</svg><div class="sx-count">Найдено: <b>${got.length}/${n}</b></div><div class="sx-list">${list.map((x, i) => `<div class="sx-item${lit[i] ? ' found' : ''}" style="--i:${i}"><span class="sx-badge">${lit[i] ? '✓' : i + 1}</span><div class="sx-body"><b>${lit[i] ? x.n : '???'}</b><p>${lit[i] ? x.d : x.w}</p></div></div>`).join('')}</div>${(() => { try { return JSON.parse(localStorage.getItem('nebula-achievements') || '[]').includes('pulsar_destroyed'); } catch { return false; } })() ? '<div class="sx-ach"><em>SECRET ACHIEVEMENT</em><b>Пульсар был уничтожен</b><p>Не каждый секрет должен был закончиться именно так.</p></div>' : ''}</div>`;
  document.body.append(ov);
  const close = () => { ov.classList.add('out'); setTimeout(() => ov.remove(), 220); document.removeEventListener('keydown', esc); };
  const esc = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', esc);
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('.lang-x')) close(); });
}
document.addEventListener('click', e => { if (e.target.closest?.('#secretsBtn')) openSecrets(); });

window.nebula = { secretFound, showToast, fxBurst };
