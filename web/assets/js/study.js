/* 学习中心与课业归档渲染：
   1. #learnWall (study.html): 渲染 AI 课程封面卡片（learn.json）
   2. #courseWall / #upcomingCourses (archive.html): 渲染研究生课程归档（courses.json + study.json） */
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

  if (learnWall) {
    fetch('/assets/data/learn.json')
      .then((r) => r.json())
      .then((ldata) => {
        const tracks = ldata.tracks || [];
        const learnItems = ldata.items || [];
        const P = window.SusuProgress;
        const readList = P ? P.getRead() : [];
        const board = document.getElementById('studyCheckinBoard');
        if (P && board) P.renderCheckinBoard(board, { total: learnItems.length || 45 });

        const TAGS = {
          'qwen-finetune': '实战主线',
          'transformer-books': '核心原理',
          'ai-research': '工程与科研'
        };

        if (countEl) {
          const totalMin = learnItems.reduce((s, it) => s + (Number(it.minutes) || 5), 0);
          countEl.textContent = `共 ${tracks.length} 条学习路径 · ${learnItems.length} 讲内容 · 预计总学时 ${(totalMin / 60).toFixed(1)} 小时`;
        }

        learnWall.innerHTML = tracks.map((t) => {
          const mine = learnItems.filter((it) => it.track === t.id);
          const cnt = mine.length;
          const totalMin = mine.reduce((s, it) => s + (Number(it.minutes) || 5), 0);
          const hrs = (totalMin / 60).toFixed(1);
          const doneCnt = mine.filter((it) => readList.indexOf(it.slug) !== -1).length;
          const pct = cnt ? Math.round((doneCnt / cnt) * 100) : 0;
          const cover = t.cover || '/assets/img/covers/cover-llm.webp';
          return `
          <a class="course-cover-card" href="/learn/track.html?t=${encodeURIComponent(t.id)}">
            <div class="course-cover-wrap">
              <img class="course-cover-img" src="${esc(cover)}" alt="${esc(t.title)}" loading="lazy">
            </div>
            <div class="course-cover-body">
              <div class="course-cover-meta">
                <strong>${esc(TAGS[t.id] || '专题')}</strong>
                <span>${cnt} 讲</span>
                <span>约 ${hrs} 小时</span>
              </div>
              <h3>${esc(t.title)}</h3>
              <p>${esc(t.desc)}</p>
              <div class="course-mini-prog">
                <div class="course-mini-prog-head"><span>学习进度</span><span>${doneCnt} / ${cnt} 讲 (${pct}%)</span></div>
                <div class="course-mini-prog-bar"><i style="width:${pct}%"></i></div>
              </div>
              <span class="btn-cyan" style="width:100%;">${doneCnt > 0 ? '继续学习' : '查看路径'}</span>
            </div>
          </a>`;
        }).join('');
      })
      .catch(() => {
        learnWall.innerHTML = '<p class="contributors-loading">课程加载失败，请刷新重试。</p>';
      });
  }

  if (wall) {
    Promise.all([
      fetch('/assets/data/courses.json').then((r) => r.json()),
      fetch('/assets/data/study.json').then((r) => r.json())
    ]).then(([cdata, sdata]) => {
      const courses = cdata.courses || [];
      const items = sdata.items || [];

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

      if (countEl && !learnWall) {
        countEl.textContent = `已归档 ${activeTiles.length} 门课程 · 共 ${totalCourseDocs} 份讲义与作业资料`;
      }

      wall.innerHTML = activeTiles.map((t) => `
        <a class="course-tile" href="study/course.html?c=${encodeURIComponent(t.c.slug)}">
          <h3 class="tile-name">${esc(t.c.name)}</h3>
          <div class="tile-meta">
            <span class="tile-count">${t.count} 份资料</span>
            ${t.latest ? `<span class="tile-latest">更新于 ${t.latest}</span>` : ''}
          </div>
          <span class="tile-arrow">进入课程 &rsaquo;</span>
        </a>`).join('');

      if (upcomingBox && upcomingChips && emptyTiles.length) {
        upcomingBox.hidden = false;
        upcomingChips.innerHTML = emptyTiles.map((t) =>
          `<a class="upcoming-chip" href="study/course.html?c=${encodeURIComponent(t.c.slug)}">${esc(t.c.name)}</a>`
        ).join('');
      }
    }).catch(() => {
      wall.innerHTML = '<p class="contributors-loading">课业归档加载失败，刷新试试。</p>';
    });
  }
})();
