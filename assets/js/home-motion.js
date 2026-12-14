/* トップのおもちゃの動き。スクロールで見えてきたカードを出す、カードを傾ける、社風の線を引く。
   動きを減らす設定や IntersectionObserver が無いときは何もしない（中身は最初から全部見えたまま）。
   隠すのは、このファイルが html に .motion を付けてから（home.css）。 */
(function () {
  "use strict";
  var media = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if ((media && media.matches) || !("IntersectionObserver" in window)) return;
  var html = document.documentElement;
  var revealed = [];

  function showAll() {
    html.classList.remove("motion");
    revealed.forEach(function (el) { el.classList.add("is-in"); });
    var board = document.querySelector(".culture-board");
    if (board) board.style.removeProperty("--draw");
  }
  if (media && media.addEventListener) media.addEventListener("change", function () { if (media.matches) showAll(); });

  // お知らせと作品のカード：同時に見えてきたものを、並びの順に 70ms ずつずらして出す
  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.setProperty("--reveal-delay", Math.min(n, 5) * 70 + "ms");
      n += 1;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.12 });

  [[".topics-list", ".topics-card"], [".workcards-list", ".workcards-item"]].forEach(function (pair) {
    Array.prototype.forEach.call(document.querySelectorAll(pair[0]), function (list) {
      Array.prototype.forEach.call(list.querySelectorAll(pair[1]), function (el) {
        el.classList.add("reveal");
        revealed.push(el);
        io.observe(el);
      });
    });
  });

  // 社風：ボードが画面の下 85% から 35% まで上がるあいだに線を引き、線が届いた短冊から出す
  var board = document.querySelector(".culture-board");
  if (board) {
    var steps = Array.prototype.slice.call(board.querySelectorAll(".culture-step"));
    var drawn = 0, ticking = false, watching = false;
    steps.forEach(function (el) { el.classList.add("reveal"); revealed.push(el); });
    var update = function () {
      ticking = false;
      var vh = window.innerHeight || 1;
      var top = board.getBoundingClientRect().top;
      var p = Math.min(1, Math.max(0, (vh * 0.85 - top) / (vh * 0.5)));
      if (p > drawn) drawn = p;
      board.style.setProperty("--draw", drawn.toFixed(3));
      steps.forEach(function (el, k) {
        if (!el.classList.contains("is-in") && drawn >= 0.08 + k * 0.2) el.classList.add("is-in");
      });
      if (drawn >= 1 && watching) { window.removeEventListener("scroll", onScroll); watching = false; }
    };
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    new IntersectionObserver(function (entries) {
      var on = entries[0].isIntersecting && drawn < 1;
      if (on && !watching) { window.addEventListener("scroll", onScroll, { passive: true }); watching = true; }
      if (!on && watching) { window.removeEventListener("scroll", onScroll); watching = false; }
      update();
    }).observe(board);
    window.addEventListener("resize", onScroll, { passive: true });
  }

  // カードを傾ける：マウスで乗せたときだけ。カーソルのほうへ最大 6〜8 度
  if (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    Array.prototype.forEach.call(document.querySelectorAll(".card.topics-card, .card.workcards-card"), function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
        card.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
      });
      card.addEventListener("pointerleave", function () {
        card.style.removeProperty("--rx");
        card.style.removeProperty("--ry");
      });
    });
  }

  html.classList.add("motion");
})();
