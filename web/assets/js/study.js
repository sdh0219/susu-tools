/* 学习中心主页：
   1. AI 与科研自学专题（learn.json）
   2. 研究生课程卡片墙（courses.json + study.json），已整理课程为主卡片，整理中课程收进底部胶囊栏 */
(function () {
  const learnWall = document.getElementById('learnWall');
  const wall = document.getElementById('courseWall');
  const upcomingBox = document.getElementById('upcomingCourses');
  const upcomingChips = document.getElementById('upcomingChips');
  const countEl = document.getElementById('studyCount');

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  Promise.all([
    fetch('/assets/data/learn.json').then((r) => r.json()).catch(() => ({ tracks: [], items: [] })),
    fetch('/assets/data/courses.json').then((r) => r.json()),
    fetch('/assets/data/study.json').then((r) => r.json())
  ]).then(([ldata, cdata, sdata]) => {
    const tracks = ldata.tracks || [];
    const learnItems = ldata.items || [];
    const courses = cdata.courses || [];
    const items = sdata.items || [];

    let readList = [];
    try { readList = JSON.parse(localStorage.getItem('susu-learn-read') || '[]'); } catch (e) {}
    const MASCOTS = {
      'qwen-finetune': { img: '/assets/img/ai-video/xuanji.png', rpg: '主线副本' },
      'transformer-books': { img: '/assets/img/ai-video/chengxi.png', rpg: '技能树链' },
      'ai-research': { img: '/assets/img/ai-video/baiyin.png', rpg: '科研秘籍' }
    };

    if (learnWall) {
      learnWall.innerHTML = tracks.map((t) => {
        const mine = learnItems.filter((it) => it.track === t.id);
        const cnt = mine.length;
        const doneCnt = mine.filter((it) => readList.indexOf(it.slug) !== -1).length;
        const m = MASCOTS[t.id] || { img: '/assets/img/about-portrait.webp', rpg: '专题' };
        return `
        <a class="course-tile" href="/learn/track.html?t=${encodeURIComponent(t.id)}">
          <div class="tile-head-row">
            <div class="tile-icon">${esc(t.icon)}</div>
            <img class="tile-mascot" src="${m.img}" alt="" loading="lazy">
          </div>
          <h3 class="tile-name">${esc(t.title)}</h3>
          <div class="tile-meta">
            <span class="rpg-badge">${esc(m.rpg)}</span>
            <span class="tile-count">${cnt} 篇文档</span>
            ${doneCnt > 0 ? `<span class="read-pill">已读 ${doneCnt}/${cnt}</span>` : `<span>${esc(t.badge)}</span>`}
          </div>
          <p style="font-size:0.83rem;color:var(--text-secondary);line-height:1.6;margin:0 0 12px;">${esc(t.desc)}</p>
          <span class="tile-arrow">进入专题 →</span>
        </a>`;
      }).join('');
    }

    const tiles = courses.map((c) => {
      const mine = c.match
        ? items.filter((it) => String(it.course || '').indexOf(c.match) === 0)
        : [];
      const latest = mine.length
        ? mine.map((it) => String(it.date || '')).sort().reverse()[0]
        : '';
      return { c, count: mine.length, latest };
    });

    const activeTiles = tiles.filter((t) => t.count > 0);
    const emptyTiles = tiles.filter((t) => t.count === 0);

    const totalCourseDocs = tiles.reduce((s, t) => s + t.count, 0);
    if (countEl) {
      countEl.textContent = `AI 专题 ${tracks.length} 个（${learnItems.length} 篇） · 课程资料 ${activeTiles.length} 门（${totalCourseDocs} 份）`;
    }

    if (wall) {
      wall.innerHTML = activeTiles.map((t) => `
        <a class="course-tile" href="study/course.html?c=${encodeURIComponent(t.c.slug)}">
          <div class="tile-icon">${t.c.icon}</div>
          <h3 class="tile-name">${esc(t.c.name)}</h3>
          <div class="tile-meta">
            <span class="tile-count">${t.count} 份资料</span>
            ${t.latest ? `<span class="tile-latest">最近更新 ${t.latest}</span>` : ''}
          </div>
          <span class="tile-arrow">进入课程 →</span>
        </a>`).join('');
    }

    if (upcomingBox && upcomingChips && emptyTiles.length) {
      upcomingBox.hidden = false;
      upcomingChips.innerHTML = emptyTiles.map((t) =>
        `<a class="upcoming-chip" href="study/course.html?c=${encodeURIComponent(t.c.slug)}">${t.c.icon} ${esc(t.c.name)}</a>`
      ).join('');
    }
  }).catch(() => {
    if (wall) wall.innerHTML = '<p class="contributors-loading">资料加载失败，刷新试试。</p>';
  });
})();
