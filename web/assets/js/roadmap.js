/* 学习路线页（roadmap.html）逻辑：
   fetch roadmaps.json → 路线 tab 切换 → 阶段时间线渲染
   资料勾选打卡存 localStorage（rm-<roadmapId>-<resIdx>），进度条实时更新

   安全约定：本文件不拼接 HTML 字符串、不使用 innerHTML 写入数据。
   所有来自 JSON 的文本一律通过 document.createTextNode / textContent 落地，
   结构用 createElement 搭建；外链 href 只接受 http/https 协议。 */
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

  /* ---------- 打卡存储 ---------- */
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

  /* ---------- 工具函数 ---------- */
  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  /* 只允许 http/https 外链；其他协议（javascript:/data: 等）返回 null */
  function safeUrl(raw) {
    if (typeof raw !== 'string') return null;
    try {
      var u = new URL(raw, location.href);
      return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : null;
    } catch (e) { return null; }
  }

  /* 从「阶段一 · Linux 与命令行」里取中文序号，取不到就用整串 */
  function stageNumber(name) {
    var m = String(name).match(/[零一二三四五六七八九十]+/);
    return m ? m[0] : String(name);
  }

  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined && text !== null) n.appendChild(document.createTextNode(String(text)));
    return n;
  }

  /* ---------- 进度 ---------- */
  function currentRoadmap() {
    return roadmaps.find(function (r) { return r.id === currentId; }) || null;
  }

  function renderProgress() {
    var rm = currentRoadmap();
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

    /* 整阶段打卡完成 → 编号圈点亮 */
    rm.stages.forEach(function (st) {
      var all = st.resources.length > 0 && st.resources.every(function (res, i) {
        return isChecked(rm.id, st.id + '-' + i);
      });
      var li = stagesEl.querySelector('.rm-stage[data-stage="' + cssEscape(st.id) + '"]');
      if (li) li.classList.toggle('done', !!all);
    });
  }

  /* 仅用于选择器转义（阶段 id 来自本仓库 JSON，做一层保险） */
  function cssEscape(s) {
    return String(s).replace(/["\\\]]/g, '\\$&');
  }

  /* ---------- 渲染：资料条目 ---------- */
  function buildResource(rm, st, res, idx) {
    var key = st.id + '-' + idx;
    var li = el('li');

    var cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = isChecked(rm.id, key);
    cb.setAttribute('data-key', key);
    cb.setAttribute('aria-label', '打卡：' + (res.name || ''));
    cb.addEventListener('change', function () {
      setChecked(rm.id, key, cb.checked);
      renderProgress();
    });
    li.appendChild(cb);

    var main = el('div', 'res-main');

    var head = el('div', 'res-head');
    var url = safeUrl(res.url);
    if (url) {
      var a = el('a', null, res.name || '');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      head.appendChild(a);
    } else {
      /* 协议不合法就降级为纯文本，绝不写入 href */
      head.appendChild(el('span', null, res.name || ''));
    }
    head.appendChild(el('span', 'type', res.type || '资料'));
    main.appendChild(head);

    if (res.note) main.appendChild(el('div', 'note', res.note));
    li.appendChild(main);
    return li;
  }

  /* ---------- 渲染：阶段 ---------- */
  function renderStages(rm) {
    clear(stagesEl);

    rm.stages.forEach(function (st) {
      var li = el('li', 'rm-stage');
      li.setAttribute('data-stage', st.id);

      var n = el('span', 'n', stageNumber(st.name));
      n.setAttribute('aria-hidden', 'true');
      li.appendChild(n);

      var card = el('div', 'rm-card');
      card.appendChild(el('h2', null, st.name));

      var goal = el('p', 'goal');
      goal.appendChild(el('b', null, '目标：'));
      goal.appendChild(document.createTextNode(st.goal || ''));
      card.appendChild(goal);

      if (st.skills && st.skills.length) {
        var skills = el('div', 'rm-skills');
        st.skills.forEach(function (s) { skills.appendChild(el('span', null, s)); });
        card.appendChild(skills);
      }

      var list = el('ul', 'rm-res');
      (st.resources || []).forEach(function (res, i) {
        list.appendChild(buildResource(rm, st, res, i));
      });
      card.appendChild(list);
      li.appendChild(card);
      stagesEl.appendChild(li);
    });

    renderProgress();
  }

  /* ---------- 渲染：社区 ---------- */
  function renderCommunities(rm) {
    clear(commEl);
    (rm.communities || []).forEach(function (c) {
      var li = el('li');
      var url = safeUrl(c.url);
      if (url) {
        var a = el('a', null, (c.name || '') + ' ↗');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        li.appendChild(a);
      } else {
        li.appendChild(el('span', null, c.name || ''));
      }
      if (c.note) li.appendChild(el('div', 'note', c.note));
      commEl.appendChild(li);
    });
  }

  /* ---------- 路线切换 ---------- */
  function selectRoadmap(id) {
    var rm = roadmaps.find(function (r) { return r.id === id; });
    if (!rm) return;
    currentId = id;

    Array.prototype.forEach.call(tabsEl.querySelectorAll('.tab'), function (t) {
      var on = t.getAttribute('data-id') === id;
      t.classList.toggle('active', on);
      t.setAttribute('aria-pressed', String(on));
    });

    descEl.textContent = rm.desc || '';
    audEl.textContent = rm.audience || '';

    renderStages(rm);
    renderCommunities(rm);

    try {
      var url = new URL(location.href);
      url.searchParams.set('r', id);
      history.replaceState(null, '', url);
    } catch (e) { /* 忽略 */ }
  }

  /* ---------- init ---------- */
  fetch('assets/data/roadmaps.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (data) {
      roadmaps = (data && data.roadmaps) || [];
      if (!roadmaps.length) throw new Error('没有路线数据');

      roadmaps.forEach(function (r) {
        var b = el('button', 'tab', r.title);
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('data-id', r.id);
        b.addEventListener('click', function () { selectRoadmap(r.id); });
        tabsEl.appendChild(b);
      });

      /* 深链 ?r= 只做匹配，匹配不到就回落到第一条 */
      var want = null;
      try { want = new URL(location.href).searchParams.get('r'); } catch (e) { want = null; }
      var first = roadmaps.find(function (r) { return r.id === want; }) || roadmaps[0];
      selectRoadmap(first.id);
    })
    .catch(function (e) {
      emptyEl.hidden = false;
      emptyEl.textContent = '路线数据加载失败：' + e.message;
    });

  resetBtn.addEventListener('click', function () {
    var rm = currentRoadmap();
    if (!rm) return;
    rm.stages.forEach(function (st) {
      (st.resources || []).forEach(function (res, i) { setChecked(currentId, st.id + '-' + i, false); });
    });
    renderStages(rm);
  });
})();
