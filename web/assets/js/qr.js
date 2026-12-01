/* 扫码打开页（qr.html）逻辑：
   qrcode-generator（MIT，自托管）渲染任意网址为 canvas 二维码
   - 快捷页面按钮 / 自定义输入
   - 下载 PNG（640×640，含 4 格静区）
   - 复制链接、打印存 PDF
   不支持非 http/https 协议（拒绝 javascript: 等） */
(function () {
  'use strict';

  var canvas = document.getElementById('qrCanvas');
  var titleEl = document.getElementById('qrTitle');
  var captionEl = document.getElementById('qrCaption');
  var quickEl = document.getElementById('qrQuick');
  var urlInput = document.getElementById('qrUrl');
  var genBtn = document.getElementById('qrGen');
  var dlBtn = document.getElementById('qrDownload');
  var copyBtn = document.getElementById('qrCopy');
  var printBtn = document.getElementById('qrPrint');
  var statusEl = document.getElementById('qrStatus');
  if (!canvas || typeof qrcode !== 'function') return;

  var ctx = canvas.getContext('2d');
  var current = { url: '', title: '首页' };

  var PAGES = [
    { title: '首页', path: '/' },
    { title: '自习室', path: '/study.html' },
    { title: '学习路线', path: '/roadmap.html' },
    { title: '工具桌面', path: '/tools.html' },
    { title: '画廊', path: '/gallery.html' },
    { title: '随笔', path: '/blog.html' },
    { title: 'PPT 技能', path: '/skill-ln-earthquake-ppt.html' },
    { title: '共建', path: '/contribute.html' }
  ];

  function origin() { return location.origin; }

  /* 仅接受 http/https；其余返回 null */
  function normalize(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return null;
    var s = raw.trim();
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s)) s = 'https://' + s;   // 省略协议的补 https
    try {
      var u = new URL(s);
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
      return u.href;
    } catch (e) { return null; }
  }

  function setStatus(msg, isError) {
    statusEl.textContent = msg || '';
    statusEl.style.color = isError ? '#f87171' : '';
  }

  /* 画二维码：白底 + 4 格静区 + 纯黑模块（对比度最高，扫码最稳） */
  function draw(text, title) {
    var qr;
    try {
      qr = qrcode(0, 'M');     // 0 = 自动选版本，M = 中等纠错
      qr.addData(text);
      qr.make();
    } catch (e) {
      setStatus('这段内容太长，超出二维码容量，请换短一点的链接', true);
      return false;
    }

    var count = qr.getModuleCount();
    var quiet = 4;                       // 静区（必须留白，否则扫不出）
    var total = count + quiet * 2;
    var size = canvas.width;             // 640
    var cell = Math.floor(size / total);
    var offset = Math.floor((size - cell * total) / 2) + quiet * cell;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#000000';
    for (var r = 0; r < count; r++) {
      for (var c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
        }
      }
    }

    current.url = text;
    current.title = title || '自定义链接';
    titleEl.textContent = current.title;
    captionEl.textContent = text;
    setStatus('已生成：' + text);
    return true;
  }

  /* ---------- 快捷页面 ---------- */
  PAGES.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.title;
    if (i === 0) b.classList.add('active');
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(quickEl.children, function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      var url = origin() + p.path;
      urlInput.value = url;
      draw(url, p.title);
    });
    quickEl.appendChild(b);
  });

  /* ---------- 自定义生成 ---------- */
  function generateFromInput() {
    var url = normalize(urlInput.value);
    if (!url) {
      setStatus('链接不合法：只支持 http / https 网址', true);
      return;
    }
    Array.prototype.forEach.call(quickEl.children, function (x) { x.classList.remove('active'); });
    draw(url, '自定义链接');
  }

  genBtn.addEventListener('click', generateFromInput);
  urlInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') generateFromInput();
  });

  /* ---------- 下载 PNG ---------- */
  dlBtn.addEventListener('click', function () {
    if (!current.url) { setStatus('先选页面或输入链接', true); return; }
    try {
      var a = document.createElement('a');
      a.download = 'susu-qr-' + current.title.replace(/[^\w\u4e00-\u9fa5-]+/g, '') + '.png';
      a.href = canvas.toDataURL('image/png');
      document.body.appendChild(a);
      a.click();
      a.remove();
      setStatus('PNG 已下载（640×640，含静区，可直接打印）');
    } catch (e) {
      setStatus('下载失败：' + e.message, true);
    }
  });

  /* ---------- 复制链接 ---------- */
  copyBtn.addEventListener('click', function () {
    if (!current.url) { setStatus('先选页面或输入链接', true); return; }
    function ok() { setStatus('链接已复制'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(current.url).then(ok).catch(fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = current.url;
      ta.style.cssText = 'position:fixed;left:-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { setStatus('复制失败，请手动选中', true); }
      ta.remove();
    }
  });

  /* ---------- 打印 ---------- */
  printBtn.addEventListener('click', function () { window.print(); });

  /* ---------- init：默认首页 ---------- */
  var homeUrl = origin() + '/';
  urlInput.value = homeUrl;
  draw(homeUrl, '首页');
})();
