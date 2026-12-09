/* 学习进度与每日打卡模块（localStorage 持久化） */
(function () {
  var READ_KEY = 'susu-learn-read';
  var DAYS_KEY = 'susu-learn-days';
  var LAST_KEY = 'susu-learn-last';

  function loadJson(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || 'null');
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function dateKey(d) {
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function todayStr() {
    return dateKey(new Date());
  }

  function getRead() {
    var arr = loadJson(READ_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function getDays() {
    var arr = loadJson(DAYS_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function getLast() {
    return loadJson(LAST_KEY, null);
  }

  function isDone(slug) {
    return getRead().indexOf(slug) !== -1;
  }

  function markVisited(slug, meta) {
    if (!slug) return;
    saveJson(LAST_KEY, {
      slug: slug,
      track: (meta && meta.track) || '',
      title: (meta && meta.title) || slug,
      url: (meta && meta.url) || location.pathname,
      ts: Date.now()
    });
  }

  function getStreak() {
    var days = getDays();
    if (!days.length) return 0;
    var set = {};
    days.forEach(function (d) { set[d] = true; });
    var cur = new Date();
    var today = dateKey(cur);
    if (!set[today]) {
      cur.setDate(cur.getDate() - 1);
      if (!set[dateKey(cur)]) return 0;
    }
    var streak = 0;
    while (set[dateKey(cur)]) {
      streak++;
      cur.setDate(cur.getDate() - 1);
    }
    return streak;
  }

  function getLast7Days() {
    var days = getDays();
    var set = {};
    days.forEach(function (d) { set[d] = true; });
    var out = [];
    var now = new Date();
    for (var i = 6; i >= 0; i--) {
      var d = new Date(now);
      d.setDate(now.getDate() - i);
      var k = dateKey(d);
      out.push({
        date: k,
        label: i === 0 ? '今' : String(d.getDate()),
        done: !!set[k],
        isToday: i === 0
      });
    }
    return out;
  }

  function getRank(count, total) {
    if (!count) return { level: 'Lv.1', title: '启航探索' };
    if (total && count >= total) return { level: 'Lv.5', title: '全线通关' };
    if (count >= 25) return { level: 'Lv.4', title: '多模态深入' };
    if (count >= 12) return { level: 'Lv.3', title: '微调实战' };
    if (count >= 4) return { level: 'Lv.2', title: '本地部署' };
    return { level: 'Lv.1', title: '启航探索' };
  }

  function toggleDone(slug, meta) {
    var list = getRead().slice();
    var idx = list.indexOf(slug);
    var done = false;
    if (idx === -1) {
      list.push(slug);
      done = true;
      var days = getDays().slice();
      var today = todayStr();
      if (days.indexOf(today) === -1) {
        days.push(today);
        saveJson(DAYS_KEY, days);
      }
    } else {
      list.splice(idx, 1);
      done = false;
    }
    saveJson(READ_KEY, list);
    if (meta) markVisited(slug, meta);
    return {
      done: done,
      count: list.length,
      streak: getStreak(),
      days: getDays()
    };
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function showToast(msg) {
    var existing = document.getElementById('susuToast');
    if (existing) existing.remove();
    var t = document.createElement('div');
    t.id = 'susuToast';
    t.className = 'susu-toast';
    t.setAttribute('role', 'status');
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () {
      t.classList.remove('show');
      setTimeout(function () { if (t.parentNode) t.remove(); }, 250);
    }, 3000);
  }

  function renderCheckinBoard(host, opts) {
    if (!host) return;
    var total = (opts && opts.total) || 45;
    var read = getRead();
    var done = read.length;
    var pct = Math.min(100, Math.round((done / total) * 100));
    var rank = getRank(done, total);
    var streak = getStreak();
    var days7 = getLast7Days();
    var todayChecked = days7[days7.length - 1].done;
    var last = getLast();

    var ctaUrl = (last && last.url) ? last.url : '/learn/qwen-roadmap.html';
    var ctaText = (last && last.title) ? '继续学习' : '开始第一讲';
    var ctaSub = (last && last.title) ? ('上次学到：' + last.title) : '从零基础到能独立微调 Qwen';

    var tilesHtml = days7.map(function (d) {
      var cls = 'streak-day' + (d.done ? ' active' : '') + (d.isToday ? ' today' : '');
      return '<div class="' + cls + '" title="' + esc(d.date) + '">' + esc(d.label) + '</div>';
    }).join('');

    host.innerHTML =
      '<div class="checkin-board">' +
        '<div class="checkin-col">' +
          '<div class="checkin-kicker"><span class="rank-pill">' + esc(rank.level + ' · ' + rank.title) + '</span><span>' + pct + '%</span></div>' +
          '<div class="checkin-metric"><strong>' + done + '</strong> / ' + total + ' 讲已完成</div>' +
          '<div class="amd-progress-bar" aria-hidden="true" style="max-width:none;"><i style="width:' + pct + '%"></i></div>' +
        '</div>' +
        '<div class="checkin-col">' +
          '<div class="checkin-kicker"><span>近 7 天学习打卡</span><span class="streak-pill' + (todayChecked ? ' checked' : '') + '">' + (todayChecked ? '今日已打卡' : '今日待打卡') + ' · 连续 ' + streak + ' 天</span></div>' +
          '<div class="streak-grid">' + tilesHtml + '</div>' +
        '</div>' +
        '<div class="checkin-col checkin-cta-col">' +
          '<div class="checkin-cta-sub">' + esc(ctaSub) + '</div>' +
          '<a class="btn-cyan" href="' + esc(ctaUrl) + '">' + esc(ctaText) + '</a>' +
        '</div>' +
      '</div>';
  }

  window.SusuProgress = {
    todayStr: todayStr,
    getRead: getRead,
    getDays: getDays,
    getLast: getLast,
    isDone: isDone,
    markVisited: markVisited,
    toggleDone: toggleDone,
    getStreak: getStreak,
    getLast7Days: getLast7Days,
    getRank: getRank,
    showToast: showToast,
    renderCheckinBoard: renderCheckinBoard
  };
})();
