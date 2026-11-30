/* 学习路线页（roadmap.html）逻辑：
   fetch roadmaps.json → 路线 tab 切换 → 阶段时间线渲染
   资料勾选打卡存 localStorage（rm-<roadmapId>-<resIdx>），进度条实时更新 */
(function () {
  'use strict';

  var tabsEl = document.getElementById('rmTabs');
  var stagesEl = document.getElementById('rmStages');
  var descEl = document.getElementById('rmDesc');
  var audEl = document.getElementById('rmAudience');
  var progText = document.getElementById('rmProgressText');
  var progBar = document.getElementById('rmProgressBar');
  var resetBtn = document.getElementById('rmReset');
  var commEl = document.getElementById('rmCommunityList');
  var emptyEl = document.getElementById('rmEmpty');
  if (!stagesEl || !tabsEl) return;

  var roadmaps = [];
  var currentId = null;

  function storeKey(roadmapId, resKey) { return 'rm-' + roadmapId + '-' + resKey; }

  function isChecked(roadmapId, resKey) {
    try { return localStorage.getItem(storeKey(roadmapId, resKey)) === '1'; }
    catch (e) { return false; }
  }

  function setChecked(roadmapId, resKey, val) {
    try {
      if (val) localStorage.setItem(storeKey(roadmapId, resKey), '1');
      else localStorage.removeItem(storeKey(roadmapId, resKey));
    } catch (e) { /* 无痕模式忽略 */ }
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- 进度 ---------- */
  function renderProgress() {
    var rm = roadmaps.find(function (r) { return r.id === currentId; });
    if (!rm) return;
    var total = 0, done = 0;
    rm.stages.forEach(function (st) {
      st.resources.forEach(function (res, i) {
        total += 1;
        if (isChecked(rm.id, st.id + '-' + i)) done += 1;
      });
    });
    progText.textContent = '已完成 ' + done + ' / ' + total;
    progBar.style.width = total ? Math.round(done / total * 100) + '%' : '0';
    /* 满进度阶段点亮编号 */
    rm.stages.forEach(function (st) {
      var all = st.resources.length > 0 && st.resources.every(function (res, i) {
        return isChecked(rm.id, st.id + '-' + i);
      });
      var li = document.querySelector('.rm-stage[data-stage="' + st.id + '"]');
      if (li) li.classList.toggle('done', !!all);
    });
  }

  /* ---------- 渲染 ---------- */
  function renderStages(rm) {
    stagesEl.innerHTML = rm.stages.map(function (st) {
      var skills = (st.skills || []).map(function (s) { return '<span>' + esc(s) + '</span>'; }).join('');
      var res = st.resources.map(function (r, i) {
        var key = st.id + '-' + i;
        var checked = isChecked(rm.id, key) ? ' checked' : '';
        return '<li>' +
          '<input type="checkbox" data-key="' + esc(key) + '"' + checked + ' aria-label="打卡：' + esc(r.name) + '">' +
          '<div class="res-main">' +
            '<div class="res-head"><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.name) + '</a>' +
            '<span class="type">' + esc(r.type || '资料') + '</span></div>' +
            '<div class="note">' + esc(r.note || '') + '</div>' +
          '</div></li>';
      }).join('');
      return '<li class="rm-stage" data-stage="' + esc(st.id) + '">' +
        '<span class="n" aria-hidden="true">' + esc(st.name.match(/[\u96f6\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d\u5341]+/) || st.name) + '</span>' +
        '<div class="rm-card">' +
          '<h2>' + esc(st.name) + '</h2>' +
          '<p class="goal"><b>目标：</b>' + esc(st.goal) + '</p>' +
          '<div class="rm-skills">' + skills + '</div>' +
          '<ul class="rm-res">' + res + '</ul>' +
        '</div></li>';
    }).join('');

    /* 勾选事件（事件委托） */
    stagesEl.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        setChecked(currentId, cb.dataset.key, cb.checked);
        renderProgress();
      });
    });
    renderProgress();
  }

  function renderCommunities(rm) {
    commEl.innerHTML = (rm.communities || []).map(function (c) {
      return '<li><a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.name) + ' ↗</a>' +
        '<div class="note">' + esc(c.note || '') + '</div></li>';
    }).join('');
  }

  function selectRoadmap(id) {
    var rm = roadmaps.find(function (r) { return r.id === id; });
    if (!rm) return;
    currentId = id;
    tabsEl.querySelectorAll('.tab').forEach(function (t) {
      t.classList.toggle('active', t.dataset.id === id);
      t.setAttribute('aria-pressed', String(t.dataset.id === id));
    });
    descEl.textContent = rm.desc || '';
    audEl.innerHTML = rm.audience ? '<b>适合：</b>' + esc(rm.audience) : '';
    renderStages(rm);
    renderCommunities(rm);
    var url = new URL(location.href);
    url.searchParams.set('r', id);
    history.replaceState(null, '', url);
  }

  /* ---------- init ---------- */
  fetch('assets/data/roadmaps.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (data) {
      roadmaps = data.roadmaps || [];
      if (!roadmaps.length) throw new Error('没有路线数据');
      tabsEl.innerHTML = roadmaps.map(function (r) {
        return '<button class="tab" data-id="' + esc(r.id) + '" type="button" role="tab" aria-pressed="false">' +
          esc(r.title) + '</button>';
      }).join('');
      tabsEl.querySelectorAll('.tab').forEach(function (t) {
        t.addEventListener('click', function () { selectRoadmap(t.dataset.id); });
      });
      var want = new URL(location.href).searchParams.get('r');
      var first = roadmaps.find(function (r) { return r.id === want; }) || roadmaps[0];
      selectRoadmap(first.id);
    })
    .catch(function (e) {
      emptyEl.hidden = false;
      emptyEl.textContent = '路线数据加载失败：' + e.message;
    });

  resetBtn.addEventListener('click', function () {
    var rm = roadmaps.find(function (r) { return r.id === currentId; });
    if (!rm) return;
    rm.stages.forEach(function (st) {
      st.resources.forEach(function (res, i) { setChecked(currentId, st.id + '-' + i, false); });
    });
    renderStages(rm);
  });
})();
