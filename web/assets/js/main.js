(function () {
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  });

  if (navToggle && navLinks) {
    const syncNavAria = () => {
      const open = navLinks.classList.contains('open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    };
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navLinks.classList.toggle('open');
      syncNavAria();
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('open');
        syncNavAria();
      });
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

  const statNumbers = document.querySelectorAll('.stat-number[data-count]');
  if (statNumbers.length > 0) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            statsObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    statNumbers.forEach(el => statsObserver.observe(el));
  }

  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1500;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target;
      }
    }

    requestAnimationFrame(update);
  }

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        // 尊重系统"减弱动态效果"：reduce 时瞬时跳转，与 style.css 的 CSS 降级保持一致
        const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
        // 滚动后把键盘焦点移到目标（WCAG 2.4.3）；非交互元素运行时补 tabindex（已有时不动，避免移出 Tab 序列）
        if (!targetEl.hasAttribute('tabindex')) targetEl.setAttribute('tabindex', '-1');
        targetEl.scrollIntoView({ behavior: behavior, block: 'start' });
        targetEl.focus({ preventScroll: true });
      }
    });
  });
})();

  // 联系邮箱：静态 HTML 中不出现完整地址，运行时拼装，降低爬虫抓取
  const mailBtn = document.getElementById('mail-btn');
  if (mailBtn) {
    const parts = ['2388647455', '@', 'qq', '.', 'com'];
    const addr = parts.join('');
    mailBtn.href = 'mailto:' + addr;
    mailBtn.textContent = '📮 ' + addr;
  }

  // 主题切换：暗色为默认，选择记忆在 localStorage
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    const root = document.documentElement;
    const syncIcon = () => {
      themeBtn.textContent = root.getAttribute('data-theme') === 'light' ? '🌙' : '☀️';
    };
    syncIcon();
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('susu-theme', next); } catch (e) { /* 隐私模式忽略 */ }
      syncIcon();
    });
  }

  // Hero 背景视频已停用：hero 改用看板立绘，保留昼夜视频文件备复用


  // ---- Konami 秘技彩蛋：↑↑↓↓←→←→BA ----
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kIdx = 0;
  addEventListener('keydown', (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kIdx = (k === KONAMI[kIdx]) ? kIdx + 1 : (k === KONAMI[0] ? 1 : 0);
    if (kIdx === KONAMI.length) {
      kIdx = 0;
      window.dispatchEvent(new CustomEvent('susu-rainbow'));
      window.dispatchEvent(new CustomEvent('susu-konami'));
    }
  });

  // ---- 双击点赞：全站计数 ----
  let siteLikes = parseInt(localStorage.getItem('susu-likes') || '0', 10);
  const likeChip = document.createElement('div');
  likeChip.className = 'like-chip';
  likeChip.textContent = '💕 已被摸 ' + siteLikes + ' 次';
  document.body.appendChild(likeChip);
  addEventListener('dblclick', (e) => {
    siteLikes++;
    localStorage.setItem('susu-likes', String(siteLikes));
    likeChip.textContent = '💕 已被摸 ' + siteLikes + ' 次';
    likeChip.classList.remove('pop');
    void likeChip.offsetWidth;
    likeChip.classList.add('pop');
  });


  // ---- 全站快捷搜索（Ctrl/Cmd + K） ----
  (function () {
    const navRight = document.querySelector('.nav-right');
    if (!navRight) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'search-nav-btn';
    btn.id = 'susuSearchBtn';
    btn.title = '全站搜索 (Ctrl+K)';
    btn.setAttribute('aria-label', '全站搜索');
    btn.textContent = '🔍';
    navRight.insertBefore(btn, navRight.firstChild);

    const backdrop = document.createElement('div');
    backdrop.className = 'susu-search-backdrop';
    backdrop.id = 'susuSearchBackdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', '全站搜索');
    backdrop.innerHTML =
      '<div class="susu-search-dialog">' +
        '<div class="susu-search-head">' +
          '<span aria-hidden="true">🔍</span>' +
          '<input type="search" id="susuSearchInput" placeholder="搜索学习资料、课程笔记、作品或页面（如 LoRA / 数值计算 / 视频）…">' +
          '<span class="susu-search-kbd">ESC</span>' +
        '</div>' +
        '<div class="susu-search-list" id="susuSearchList"></div>' +
      '</div>';
    document.body.appendChild(backdrop);

    const input = document.getElementById('susuSearchInput');
    const list = document.getElementById('susuSearchList');
    let indexCache = null;
    let activeIdx = 0;

    function esc(s) {
      return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    const STATIC_ITEMS = [
      { title: 'AI 视频与内容生产工厂', sub: '作品详情 · Remotion 双流水线 + 七大资产库', url: '/works/ai-video.html', tag: '作品' },
      { title: '作品集总览', sub: '7 件自研工具与开源项目', url: '/works.html', tag: '作品' },
      { title: 'AI 技能树全景图（交互打卡）', sub: '10 条分支 / 62 项任务', url: '/learn/skill-tree.html', tag: '交互工具' },
      { title: '知识远征地图（世界树）', sub: '11 大领地游戏化探索', url: '/learn/expedition-map.html', tag: '交互工具' },
      { title: '双线学习路线图', sub: '大模型从零到微调 + Infra 基础设施', url: '/roadmap.html', tag: '路线图' },
      { title: '课程思维导图', sub: '交互式 markmap 导图', url: '/mindmap.html', tag: '导图' },
      { title: '地震局 PPT 制作技能', sub: 'AI Skill · 政务风格与图件纪律', url: '/skill-ln-earthquake-ppt.html', tag: '作品' },
      { title: 'Susu 工具桌面', sub: 'AI 学习路上精选网站与软件', url: '/tools.html', tag: '工具' },
      { title: '工具随笔', sub: '用过才算认识：5 篇工具与工程复盘', url: '/blog.html', tag: '随笔' },
      { title: '开源共建社区', sub: '笔记纠错、Issue 与 GitHub Discussions', url: '/contribute.html', tag: '社区' }
    ];

    function loadIndex() {
      if (indexCache) return Promise.resolve(indexCache);
      return Promise.all([
        fetch('/assets/data/learn.json').then((r) => r.json()).catch(() => ({ items: [] })),
        fetch('/assets/data/study.json').then((r) => r.json()).catch(() => ({ items: [] }))
      ]).then(([ldata, sdata]) => {
        const learnItems = (ldata.items || []).map((it) => ({
          title: it.title,
          sub: it.stage + ' · ' + (it.summary || ''),
          url: it.url,
          tag: it.format || 'AI 专题'
        }));
        const studyItems = (sdata.items || []).map((it) => ({
          title: it.title,
          sub: (it.course || '') + ' · ' + (it.desc || ''),
          url: it.file || '/study.html',
          tag: '课程资料'
        }));
        indexCache = STATIC_ITEMS.concat(learnItems, studyItems);
        return indexCache;
      });
    }

    function render(q) {
      loadIndex().then((all) => {
        const kw = (q || '').trim().toLowerCase();
        const hits = (kw
          ? all.filter((it) => (it.title + ' ' + it.sub + ' ' + it.tag).toLowerCase().indexOf(kw) !== -1)
          : all.slice(0, 10)
        ).slice(0, 24);
        activeIdx = 0;
        if (!hits.length) {
          list.innerHTML = '<div class="susu-search-empty">没有找到匹配的内容，换个关键词试试～</div>';
          return;
        }
        list.innerHTML = hits.map((it, i) =>
          '<a class="susu-search-item' + (i === 0 ? ' active' : '') + '" href="' + esc(it.url) + '">' +
            '<div><div class="susu-search-title">' + esc(it.title) + '</div><div class="susu-search-sub">' + esc(it.sub) + '</div></div>' +
            '<span class="susu-search-tag">' + esc(it.tag) + '</span>' +
          '</a>'
        ).join('');
      });
    }

    function openSearch() {
      backdrop.classList.add('open');
      render(input.value);
      setTimeout(() => input.focus(), 20);
    }

    function closeSearch() {
      backdrop.classList.remove('open');
    }

    btn.addEventListener('click', openSearch);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeSearch();
    });
    input.addEventListener('input', () => render(input.value));
    input.addEventListener('keydown', (e) => {
      const items = list.querySelectorAll('.susu-search-item');
      if (e.key === 'Escape') { closeSearch(); return; }
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        items[activeIdx].classList.remove('active');
        activeIdx = (activeIdx + 1) % items.length;
        items[activeIdx].classList.add('active');
        items[activeIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        items[activeIdx].classList.remove('active');
        activeIdx = (activeIdx - 1 + items.length) % items.length;
        items[activeIdx].classList.add('active');
        items[activeIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && items[activeIdx]) {
        e.preventDefault();
        location.href = items[activeIdx].getAttribute('href');
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (backdrop.classList.contains('open')) closeSearch();
        else openSearch();
      } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
        closeSearch();
      }
    });
  })();
