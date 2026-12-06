/* 长文阅读辅助：代码块一键复制 + 桌面端右侧悬浮目录 + 回到顶部 + 学习进度打卡 */
(function () {
  var body = document.querySelector('.essay-body');
  if (!body) return;

  // 1. 代码块一键复制
  body.querySelectorAll('pre').forEach(function (pre) {
    if (pre.parentElement && pre.parentElement.classList.contains('code-block-wrap')) return;
    var wrap = document.createElement('div');
    wrap.className = 'code-block-wrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy-btn';
    btn.textContent = '复制';
    btn.addEventListener('click', function () {
      var text = pre.innerText || pre.textContent || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
      function done() {
        btn.textContent = '✓ 已复制';
        setTimeout(function () { btn.textContent = '复制'; }, 1600);
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
    wrap.appendChild(btn);
  });

  // 2. 桌面端右侧悬浮目录（提取正文 h2 / h3）
  var headings = Array.prototype.slice.call(body.querySelectorAll('h2[id], h3[id]'));
  if (headings.length >= 3) {
    var aside = document.createElement('aside');
    aside.className = 'sticky-toc';
    aside.setAttribute('aria-label', '文章目录导航');
    var title = document.createElement('div');
    title.className = 'sticky-toc-title';
    title.textContent = '📑 本页导航';
    aside.appendChild(title);

    var ul = document.createElement('ul');
    var linkMap = {};
    headings.slice(0, 36).forEach(function (h) {
      var li = document.createElement('li');
      if (h.tagName === 'H3') li.className = 'toc-sub';
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent.trim();
      li.appendChild(a);
      ul.appendChild(li);
      linkMap[h.id] = a;
    });
    aside.appendChild(ul);
    document.body.appendChild(aside);

    if ('IntersectionObserver' in window) {
      var activeId = '';
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            if (activeId && linkMap[activeId]) linkMap[activeId].classList.remove('active');
            activeId = entry.target.id;
            if (linkMap[activeId]) linkMap[activeId].classList.add('active');
          }
        });
      }, { rootMargin: '-18% 0px -70% 0px' });
      headings.forEach(function (h) { io.observe(h); });
    }
  }

  // 3. 回到顶部按钮
  var topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'back-to-top';
  topBtn.setAttribute('aria-label', '回到顶部');
  topBtn.title = '回到顶部';
  topBtn.textContent = '↑';
  topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.body.appendChild(topBtn);
  window.addEventListener('scroll', function () {
    if (window.scrollY > 420) topBtn.classList.add('show');
    else topBtn.classList.remove('show');
  }, { passive: true });

  // 4. 学习专题阅读进度记录（仅 /learn/*.html）
  var m = location.pathname.match(/^\/learn\/([a-z0-9-]+)\.html$/i);
  if (m && m[1] !== 'track') {
    var slug = m[1];
    try {
      var readList = JSON.parse(localStorage.getItem('susu-learn-read') || '[]');
      if (readList.indexOf(slug) === -1) {
        readList.push(slug);
        localStorage.setItem('susu-learn-read', JSON.stringify(readList));
      }
      var h1 = document.querySelector('h1.section-title');
      var trackLink = document.querySelector('a[href*="/learn/track.html?t="]');
      var trackId = '';
      if (trackLink) {
        var tm = trackLink.getAttribute('href').match(/t=([^&]+)/);
        if (tm) trackId = decodeURIComponent(tm[1]);
      }
      localStorage.setItem('susu-learn-last', JSON.stringify({
        slug: slug,
        track: trackId,
        title: h1 ? h1.textContent.trim() : slug,
        url: location.pathname
      }));
    } catch (e) {}
  }
})();
