/* 工具桌面（tools.html）逻辑：
   fetch tools.json → 渲染两侧分类 tile → 点 tile 开 OS 窗口（桌面可拖拽，移动端全屏抽屉）
   顶栏实时时钟 + Esc 关窗 + z-index 置顶管理 */
(function () {
  'use strict';

  var desktop = document.getElementById('desktop');
  var colLeft = document.getElementById('colLeft');
  var colRight = document.getElementById('colRight');
  var welcome = document.getElementById('welcomeWindow');
  var welcomeClose = document.getElementById('welcomeClose');
  var clockEl = document.getElementById('clock');
  if (!desktop || !colLeft || !colRight) return;

  var data = null;
  var openWindows = {};   // catId -> window element
  var zTop = 20;          // 窗口层级计数器
  var cascade = 0;        // 新窗口的级联偏移

  /* ---------- 通用小工具（安全渲染用） ---------- */
  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined && text !== null) n.appendChild(document.createTextNode(String(text)));
    return n;
  }
  /* 只允许 http/https 外链；其他协议返回 null（不写入 href） */
  function safeUrl(raw) {
    if (typeof raw !== 'string') return null;
    try {
      var u = new URL(raw, location.href);
      return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : null;
    } catch (e) { return null; }
  }

  /* ---------- 主题切换（与主站同一套 data-theme + localStorage） ---------- */
  (function bindTheme() {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    var root = document.documentElement;
    function sync() { btn.textContent = root.getAttribute('data-theme') === 'light' ? '🌙' : '☀️'; }
    sync();
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('susu-theme', next); } catch (e) { /* 忽略 */ }
      sync();
      if (fx && fx.cards && fx.cards.length) layoutFx();
    });
  })();

  /* ---------- 氛围小彩蛋：与主站一致的「已被摸」计数 ---------- */
  (function likeChip() {
    var likes = 0;
    try { likes = parseInt(localStorage.getItem('susu-likes') || '0', 10) || 0; } catch (e) { likes = 0; }
    var chip = document.createElement('div');
    chip.className = 'like-chip';
    chip.textContent = '💕 已被摸 ' + likes + ' 次';
    document.body.appendChild(chip);
    document.addEventListener('dblclick', function () {
      likes += 1;
      try { localStorage.setItem('susu-likes', String(likes)); } catch (e) { /* 忽略 */ }
      chip.textContent = '💕 已被摸 ' + likes + ' 次';
      chip.classList.remove('pop');
      void chip.offsetWidth;
      chip.classList.add('pop');
    });
  })();

  /* ---------- 实时时钟 ---------- */
  var WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  function tick() {
    var d = new Date();
    clockEl.textContent =
      d.getMonth() + 1 + '月' + d.getDate() + '日周' + WEEK[d.getDay()] + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  tick();
  setInterval(tick, 15000);

  /* ---------- 欢迎窗 ---------- */
  welcomeClose.addEventListener('click', function () { welcome.classList.add('hidden'); });

  /* ---------- 分类 tile ---------- */
  /* 线性 SVG 图标（对齐 zimon 的图标语言）；未登记的分类退回 emoji */
  var TILE_SVG = {
    'ai-chat': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H9l-4.5 3.5V6.5z"/><path d="M8.5 9.5h.01M12 9.5h.01M15.5 9.5h.01M8.5 13h7"/></svg>',
    'ai-dev': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="16" height="11" rx="1"/><path d="M12 7V4"/><circle cx="12" cy="3" r="1"/><path d="M8 12h.01M12 12h.01M16 12h.01M9 15.5h6"/></svg>',
    'code': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="1"/><path d="M3.5 8.5h17M7 12l-2 2.5L7 17M11 12l2 2.5-2 2.5"/></svg>',
    'devtools': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5a4.5 4.5 0 0 0-6 5.5L3 17.5V21h3.5l5.5-5.5a4.5 4.5 0 0 0 5.5-6L14 13l-3-3 3.5-3.5z"/></svg>',
    'sys': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/></svg>',
    'academic': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8.5L12 4l9.5 4.5L12 13 2.5 8.5z"/><path d="M6.5 10.7V16c0 1.4 2.5 2.6 5.5 2.6s5.5-1.2 5.5-2.6v-5.3"/><path d="M21.5 8.5v5"/></svg>',
    'notes': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="3.5" width="15" height="17" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    'design': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-.6-.3-1-.6-1.4-.3-.4-.6-.8-.6-1.4 0-1 .8-1.8 1.8-1.8H17a4.5 4.5 0 0 0 4.5-4.5C21.5 6.6 17.2 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/></svg>',
    'av': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5.5" width="17" height="13" rx="1"/><path d="M10 9.5l5 2.5-5 2.5z"/></svg>',
    'deploy': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15c5-3.5 6-8.5 6-12-3.5 0-8.5 1-12 6l-3 4 4 1 5 1z"/><circle cx="13.5" cy="8.5" r="1.4"/><path d="M6 16c-1.5.5-2.5 2.5-2.5 4 1.5 0 3.5-1 4-2.5"/></svg>',
    'study': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.5C10 4 7.5 3.5 4.5 3.5v15c3 0 5.5.5 7.5 2 2-1.5 4.5-2 7.5-2v-15c-3 0-5.5.5-7.5 2z"/><path d="M12 5.5v15"/></svg>',
    'earth': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.3 4 5.2 4 8.5s-1.5 6.2-4 8.5c-2.5-2.3-4-5.2-4-8.5s1.5-6.2 4-8.5z"/></svg>',
    'own': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4.5l5 5L8 21H3v-5L14.5 4.5z"/><path d="M12.5 6.5l5 5"/></svg>'
  };

  function buildTiles(cats) {
    cats.forEach(function (cat) {
      var col = cat.side === 'right' ? colRight : colLeft;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tile';
      b.dataset.cat = cat.id;
      b.setAttribute('aria-haspopup', 'dialog');
      b.setAttribute('aria-expanded', 'false');

      /* 图标盒：有登记 SVG 就用 SVG（本站常量），否则用 JSON 里的 emoji 文本 */
      var box = el('span', 'tile-box');
      box.setAttribute('aria-hidden', 'true');
      if (TILE_SVG[cat.id]) {
        box.innerHTML = TILE_SVG[cat.id];     // 仅写入本文件内的静态常量
      } else {
        box.appendChild(document.createTextNode(cat.icon || ''));
      }
      b.appendChild(box);
      b.appendChild(el('span', 'tile-label', cat.name));   // 名称走 textContent
      b.addEventListener('click', function () { toggleCat(cat); });
      col.appendChild(b);
    });
    // 右栏末尾：PPT 技能入口 + 常驻的「推荐工具」入口
    var SKILL_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="13" rx="1"/><path d="M8 8h8M8 11.5h5"/><path d="M12 16.5v2M8.5 21h7M12 18.5V21"/></svg>';
    var skillLink = document.createElement('a');
    skillLink.className = 'tile';
    skillLink.href = 'skill-ln-earthquake-ppt.html';
    skillLink.title = '辽宁省地震局 PPT 制作技能';
    skillLink.innerHTML =
      '<span class="tile-box" aria-hidden="true">' + SKILL_SVG + '</span>' +
      '<span class="tile-label">PPT 技能</span>';
    colRight.appendChild(skillLink);

    buildFeaturedTile();
  }

  /* ---------- 推荐轮播（3D 卡牌流） ---------- */
  var featuredWin = null;
  var fx = { idx: 0, timer: null, cards: [], dots: [], stage: null };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function featuredItems() { return (data && data.featured) || []; }

  function buildFeaturedTile() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tile';
    b.id = 'tileFeatured';
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-expanded', 'false');
    var box = el('span', 'tile-box');
    box.setAttribute('aria-hidden', 'true');
    /* 星形图标（本文件静态常量） */
    box.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 17l-5.3 2.7 1.1-5.9L3.5 9.7l5.9-.8L12 3.5z"/></svg>';
    b.appendChild(box);
    b.appendChild(el('span', 'tile-label', '推荐'));
    b.addEventListener('click', toggleFeatured);
    colRight.appendChild(b);
  }

  function placeFeatured(win) {
    if (window.innerWidth <= 820) return;   // 移动端由 CSS 接管为全屏
    var dw = desktop.clientWidth, dh = desktop.clientHeight;
    var w = win.offsetWidth || 560, h = win.offsetHeight || 320;
    var x = Math.max(24, (dw - w) / 2);
    var y = Math.max(40, (dh - h) / 2 - 20);
    win.style.left = Math.round(x) + 'px';
    win.style.top = Math.round(y) + 'px';
    win.style.transform = 'none';
  }

  function toggleFeatured() {
    if (!featuredWin) featuredWin = createFeaturedWindow();
    var tile = document.getElementById('tileFeatured');
    var nowHidden = featuredWin.classList.contains('hidden');
    if (nowHidden) {
      featuredWin.classList.remove('hidden');
      bringFront(featuredWin);
      placeFeatured(featuredWin);
      if (tile) { tile.classList.add('open'); tile.setAttribute('aria-expanded', 'true'); }
      welcome.classList.add('hidden');   // 让推荐窗口独占视线，避免与欢迎窗叠影
      startAuto();
      layoutFx();                        // 显示后才有真实宽度，重新排布卡牌
      if (window.innerWidth > 820) featuredWin.focus({ preventScroll: true });
    } else {
      hideFeatured();
    }
    syncSheetState();
  }

  function hideFeatured() {
    if (!featuredWin) return;
    featuredWin.classList.add('hidden');
    var tile = document.getElementById('tileFeatured');
    if (tile) { tile.classList.remove('open'); tile.setAttribute('aria-expanded', 'false'); }
    stopAuto();
    syncSheetState();
  }

  /* 单张卡牌：图标 + 标签 + 标题 + 描述 + CTA（侧卡点击先转到中间） */
  function buildCard(it, i) {
    var card = el('article', 'fx-card');
    card.setAttribute('data-i', String(i));

    var top = el('div', 'fx-card-top');
    top.appendChild(el('span', 'fx-ico', it.emoji || '★'));
    if (it.tag) top.appendChild(el('span', 'fx-tag', it.tag));
    card.appendChild(top);

    card.appendChild(el('h3', 'fx-title', it.title || ''));
    if (it.desc) card.appendChild(el('p', 'fx-desc', it.desc));

    var url = safeUrl(it.url);
    if (url) {
      var a = el('a', 'fx-open', '打开网站 ↗');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      card.appendChild(a);
    }

    /* 点侧卡 = 转到中间；点中间的 CTA 才跳转 */
    card.addEventListener('click', function (e) {
      if (i !== fx.idx) {
        e.preventDefault();
        e.stopPropagation();
        fxGo(i, true);
      }
    }, true);

    return card;
  }

  /* 3D 卡牌布局：中心卡最大，两侧按距离平移 + 旋转 + 缩小 + 变暗 */
  function layoutFx() {
    var n = fx.cards.length;
    if (!n || !fx.stage) return;
    var stageW = fx.stage.clientWidth || 800;
    var cardW = fx.cards[0].offsetWidth || 340;
    var step = Math.min(cardW * 0.68, Math.max(96, (stageW - cardW) / 2.6));

    fx.cards.forEach(function (card, i) {
      var off = i - fx.idx;
      if (off > n / 2) off -= n;             // 环形最短路径
      if (off < -n / 2) off += n;
      var abs = Math.abs(off);
      var visible = abs <= 2;

      var x = off * step;
      var z = -abs * 150;
      var ry = off * -22;
      var sc = 1 - Math.min(abs, 3) * 0.07;

      card.style.transform =
        'translate(-50%, -50%) translateX(' + x.toFixed(1) + 'px) ' +
        'translateZ(' + z + 'px) rotateY(' + ry + 'deg) scale(' + sc.toFixed(3) + ')';
      card.style.opacity = visible ? String(Math.max(0, 1 - abs * 0.22)) : '0';
      card.style.zIndex = String(50 - abs);
      card.style.pointerEvents = visible ? 'auto' : 'none';
      card.classList.toggle('is-center', off === 0);
      card.setAttribute('aria-hidden', off === 0 ? 'false' : 'true');
    });
  }

  function fxGo(i, manual) {
    var n = fx.cards.length;
    if (!n) return;
    fx.idx = ((i % n) + n) % n;
    layoutFx();
    fx.dots.forEach(function (d, j) {
      d.classList.toggle('active', j === fx.idx);
      if (j === fx.idx) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    if (manual) restartAuto();
  }

  function startAuto() {
    if (reduceMotion) return;          // 尊重「减弱动态效果」
    stopAuto();
    fx.timer = setInterval(function () { fxGo(fx.idx + 1); }, 5000);
  }
  function stopAuto() { if (fx.timer) { clearInterval(fx.timer); fx.timer = null; } }
  function restartAuto() { stopAuto(); startAuto(); }

  function createFeaturedWindow() {
    var items = featuredItems();
    var win = document.createElement('section');
    win.className = 'window cat featured';
    win.dataset.cat = '__featured';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', '本站推荐');
    win.tabIndex = 0;

    var title = el('div', 'win-title');
    var head = el('div', 'win-head-left');
    head.appendChild(el('h2', null, '★ 本站推荐'));
    head.appendChild(el('span', 'win-sub', '我常逛的站与常用资源'));
    title.appendChild(head);
    var close = el('button', 'win-close', '✕');
    close.setAttribute('aria-label', '关闭推荐窗口');
    close.addEventListener('click', hideFeatured);
    title.appendChild(close);
    win.appendChild(title);

    var stage = el('div', 'fx-stage');
    fx.cards = items.map(function (it, i) {
      var c = buildCard(it, i);
      stage.appendChild(c);          // 卡牌绝对定位，靠 transform 排布
      return c;
    });

    var prev = el('button', 'fx-nav prev', '‹');
    prev.type = 'button';
    prev.setAttribute('aria-label', '上一项');
    prev.addEventListener('click', function (e) { e.stopPropagation(); fxGo(fx.idx - 1, true); });
    var next = el('button', 'fx-nav next', '›');
    next.type = 'button';
    next.setAttribute('aria-label', '下一项');
    next.addEventListener('click', function (e) { e.stopPropagation(); fxGo(fx.idx + 1, true); });
    stage.appendChild(prev);
    stage.appendChild(next);
    win.appendChild(stage);

    var dotsWrap = el('div', 'fx-dots');
    fx.dots = items.map(function (it, i) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'fx-dot';
      d.setAttribute('aria-label', '第 ' + (i + 1) + ' 项：' + (it.title || ''));
      d.addEventListener('click', function () { fxGo(i, true); });
      dotsWrap.appendChild(d);
      return d;
    });
    win.appendChild(dotsWrap);

    var foot = el('div', 'fx-foot');
    var fLeft = document.createElement('span');
    fLeft.appendChild(document.createTextNode('想推荐好站？'));
    var fLink = el('a', null, '去共建页说一声 →');
    fLink.href = 'contribute.html';
    fLeft.appendChild(fLink);
    foot.appendChild(fLeft);
    foot.appendChild(el('span', null, '← → 切换 · 悬停暂停'));

    win.appendChild(foot);

    /* 交互：悬停/聚焦暂停 */
    stage.addEventListener('pointerenter', stopAuto);
    stage.addEventListener('pointerleave', startAuto);
    win.addEventListener('focusin', stopAuto);
    win.addEventListener('focusout', startAuto);

    /* 触屏滑动 */
    var sx = 0, dx = 0, dragging = false;
    stage.addEventListener('pointerdown', function (e) {
      dragging = true; sx = e.clientX; dx = 0; stopAuto();
    });
    stage.addEventListener('pointermove', function (e) {
      if (dragging) dx = e.clientX - sx;
    });
    stage.addEventListener('pointerup', function () {
      if (!dragging) return;
      dragging = false;
      if (Math.abs(dx) > 40) fxGo(fx.idx + (dx < 0 ? 1 : -1), true);
      else startAuto();
    });
    stage.addEventListener('pointercancel', function () { dragging = false; startAuto(); });

    /* 键盘左右切换 */
    win.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); fxGo(fx.idx - 1, true); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); fxGo(fx.idx + 1, true); }
    });

    win.addEventListener('pointerdown', function () { bringFront(win); });
    bindDrag(win);
    win.classList.add('hidden');      // 新建即隐藏，由 toggleFeatured 负责打开
    desktop.appendChild(win);
    openWindows['__featured'] = win;
    fx.stage = stage;
    fxGo(0);
    window.addEventListener('resize', function () { if (fx.cards.length) layoutFx(); });
    return win;
  }

  function tileOf(catId) {
    return desktop.querySelector('.tile[data-cat="' + catId + '"]');
  }

  /* ---------- 分类窗口 ---------- */
  function toggleCat(cat) {
    var win = openWindows[cat.id];
    if (win && !win.classList.contains('hidden')) {
      bringFront(win);          // 已开 → 仅置顶
      return;
    }
    if (!win) win = createWindow(cat);
    win.classList.remove('hidden');
    bringFront(win);
    placeWindow(win);
    syncSheetState();
    var tile = tileOf(cat.id);
    if (tile) { tile.classList.add('open'); tile.setAttribute('aria-expanded', 'true'); }
  }

  function createWindow(cat) {
    var win = document.createElement('section');
    win.className = 'window cat';
    win.dataset.cat = cat.id;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', cat.name);

    /* 标题栏 */
    var title = el('div', 'win-title');
    var head = el('div', 'win-head-left');
    head.appendChild(el('h2', null, cat.icon + ' ' + cat.name));
    head.appendChild(el('span', 'win-sub', cat.desc));
    title.appendChild(head);
    var closeBtn = el('button', 'win-close', '✕');
    closeBtn.setAttribute('aria-label', '关闭' + cat.name + '窗口');
    closeBtn.addEventListener('click', function () { closeCat(cat.id); });
    title.appendChild(closeBtn);
    win.appendChild(title);

    /* 工具列表：全部用 DOM API 构建，数据文本一律走 textContent */
    var body = el('div', 'win-body');
    var list = el('ul', 'tool-list');
    (cat.tools || []).forEach(function (t) {
      var li = el('li');
      var a = el('a', 'tool-card');
      var url = safeUrl(t.url);
      if (url) {
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      } else {
        a.setAttribute('aria-disabled', 'true');   // 协议不合法：保留展示但不跳转
      }
      a.appendChild(el('span', 'tool-ico', t.icon || ''));
      var meta = el('span', 'tool-meta');
      meta.appendChild(el('span', 'tool-name', t.name || ''));
      meta.appendChild(el('span', 'tool-desc', t.desc || ''));
      if (t.usage) meta.appendChild(el('span', 'tool-usage', '怎么用：' + t.usage));
      a.appendChild(meta);
      a.appendChild(el('span', 'tool-arrow', '↗'));
      li.appendChild(a);
      list.appendChild(li);
    });
    body.appendChild(list);
    win.appendChild(body);

    /* 页脚提示 */
    var note = el('div', 'tool-note');
    note.appendChild(document.createTextNode('推荐好用的替代或发现链接失效？'));
    var noteLink = el('a', null, '去共建页说一声');
    noteLink.href = 'contribute.html';
    note.appendChild(noteLink);
    note.appendChild(document.createTextNode('。'));
    win.appendChild(note);

    win.addEventListener('pointerdown', function () { bringFront(win); });
    bindDrag(win);
    desktop.appendChild(win);
    openWindows[cat.id] = win;
    return win;
  }

  function closeCat(catId) {
    var win = openWindows[catId];
    if (win) win.classList.add('hidden');
    var tile = tileOf(catId);
    if (tile) { tile.classList.remove('open'); tile.setAttribute('aria-expanded', 'false'); }
    syncSheetState();
  }

  function bringFront(win) {
    zTop += 1;
    win.style.zIndex = zTop;
  }

  /* 桌面端：窗口固定 320 宽，从桌面右侧级联错位（对齐 zimon 的开窗位置习惯） */
  function placeWindow(win) {
    if (window.innerWidth <= 820) return;
    var dw = desktop.clientWidth, dh = desktop.clientHeight;
    var r = win.getBoundingClientRect();
    var off = (cascade % 4) * 30;
    cascade += 1;
    var x = Math.min(dw * 0.58 + off, dw - r.width - 24);
    var y = Math.min(120 + off, Math.max(16, dh - r.height - 16));
    win.style.left = Math.round(x) + 'px';
    win.style.top = Math.round(y) + 'px';
    win.style.transform = 'none';
  }

  /* ---------- 拖拽（仅桌面端；标题栏 pointer 事件） ---------- */
  function bindDrag(win) {
    var bar = win.querySelector('.win-title');
    var dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    bar.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.win-close') || window.innerWidth <= 820) return;
      dragging = true;
      win.classList.add('dragging');
      bar.setPointerCapture(e.pointerId);
      var r = win.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
      e.preventDefault();
    });
    bar.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dw = desktop.clientWidth, dh = desktop.clientHeight;
      var r = win.getBoundingClientRect();
      var x = Math.min(Math.max(8, ox + e.clientX - sx), dw - Math.min(r.width, dw - 16) - 8);
      var y = Math.min(Math.max(8, oy + e.clientY - sy), dh - 44);
      win.style.left = Math.round(x) + 'px';
      win.style.top = Math.round(y) + 'px';
    });
    bar.addEventListener('pointerup', function () { dragging = false; win.classList.remove('dragging'); });
    bar.addEventListener('pointercancel', function () { dragging = false; win.classList.remove('dragging'); });
  }

  /* 移动端抽屉打开时隐藏顶栏/欢迎窗（.desktop 自成层叠上下文，压不过 fixed 顶栏） */
  function syncSheetState() {
    var anyOpen = Object.keys(openWindows).some(function (id) {
      return !openWindows[id].classList.contains('hidden');
    });
    document.body.classList.toggle('sheet-open', window.innerWidth <= 820 && anyOpen);
  }
  window.addEventListener('resize', syncSheetState);

  /* ---------- Esc 关最顶层窗口 ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var top = null, topZ = -1;
    Object.keys(openWindows).forEach(function (id) {
      var w = openWindows[id];
      if (!w.classList.contains('hidden')) {
        var z = parseInt(w.style.zIndex || '0', 10);
        if (z > topZ) { topZ = z; top = id; }
      }
    });
    if (top) {
      if (top === '__featured') hideFeatured();
      else closeCat(top);
      return;
    }
    if (!welcome.classList.contains('hidden')) welcome.classList.add('hidden');
    syncSheetState();
  });

  /* ---------- init ---------- */
  fetch('assets/data/tools.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (d) {
      data = d;
      buildTiles(d.categories || []);
    })
    .catch(function (err) {
      while (colLeft.firstChild) colLeft.removeChild(colLeft.firstChild);
      var p = document.createElement('p');
      p.style.color = 'var(--t-sub)';
      p.style.fontSize = '13px';
      p.textContent = '工具数据加载失败：' + err.message +
        '（本地预览请经 http 服务打开，直接双击文件会因 fetch 限制失败）';
      colLeft.appendChild(p);
    });
})();
