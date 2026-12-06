/* IRONWAKE 作品ページ専用（/publishing/ironwake/ と各言語版）。
   画面に出る文言は HTML 側に置き、ここには書かない（訳ページは build.py が HTML を訳すため）。 */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. スクロールで出てくる動き */
  var items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    root.classList.add('iw-js');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* 2. 発売までのカウントダウン（日本時間 2027-01-18 0:00）。過ぎたら出さない */
  var cd = document.querySelector('[data-countdown]');
  if (cd) {
    var target = Date.parse(cd.getAttribute('data-countdown'));
    var cells = {};
    ['d', 'h', 'm', 's'].forEach(function (k) { cells[k] = cd.querySelector('[data-unit="' + k + '"]'); });
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var tick = function () {
      var left = Math.floor((target - Date.now()) / 1000);
      if (!(left > 0)) { cd.hidden = true; return false; }
      cells.d.textContent = String(Math.floor(left / 86400));
      cells.h.textContent = pad(Math.floor(left % 86400 / 3600));
      cells.m.textContent = pad(Math.floor(left % 3600 / 60));
      cells.s.textContent = pad(left % 60);
      cd.hidden = false;
      return true;
    };
    if (tick()) {
      var timer = setInterval(function () { if (!tick()) clearInterval(timer); }, 1000);
    }
  }

  /* 3. トレーラー：押すまで YouTube を読み込まない（youtube-nocookie） */
  document.querySelectorAll('[data-yt]').forEach(function (box) {
    var btn = box.querySelector('.iw-play');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var id = box.getAttribute('data-yt');
      var title = (box.querySelector('.iw-play-title') || btn).textContent.trim();
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&playsinline=1';
      f.title = title;
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.allowFullscreen = true;
      box.replaceChildren(f);
      f.focus();
    });
  });

  /* 4. スクリーンショットの拡大表示（dialog。無い環境では画像へのリンクのまま） */
  var gal = document.querySelector('[data-gallery]');
  var dlg = document.querySelector('.iw-lightbox');
  if (gal && dlg && typeof dlg.showModal === 'function') {
    var links = Array.prototype.slice.call(gal.querySelectorAll('a[data-full]'));
    var img = dlg.querySelector('img');
    var cap = dlg.querySelector('figcaption');
    var cur = 0;
    var show = function (i) {
      cur = (i + links.length) % links.length;
      var a = links[cur];
      var thumb = a.querySelector('img');
      img.src = a.getAttribute('href');
      img.alt = thumb ? thumb.alt : '';
      cap.textContent = (cur + 1) + ' / ' + links.length + (thumb && thumb.alt ? ' — ' + thumb.alt : '');
    };
    links.forEach(function (a, i) {
      a.addEventListener('click', function (ev) {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
        ev.preventDefault();
        show(i);
        dlg.showModal();
      });
    });
    dlg.querySelector('.iw-lb-prev').addEventListener('click', function () { show(cur - 1); });
    dlg.querySelector('.iw-lb-next').addEventListener('click', function () { show(cur + 1); });
    dlg.querySelector('.iw-lb-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); show(cur - 1); }
      if (ev.key === 'ArrowRight') { ev.preventDefault(); show(cur + 1); }
    });
    dlg.addEventListener('close', function () { links[cur].focus(); });
  }
})();
