/* トップの切り替わるバナー。JS が動かないときは1枚目だけが見える（home.css）。
   自動で切り替え、前・次・帯のボタンと左右キー、スマホの横スワイプでも送れる。
   動きを減らす設定のときは自動で切り替えない。カーソルやフォーカスがあるあいだは止める。 */
(function () {
  "use strict";
  var root = document.querySelector("[data-carousel]");
  if (!root) return;
  var slides = Array.prototype.slice.call(root.querySelectorAll(".hero-slide"));
  var dots = Array.prototype.slice.call(root.querySelectorAll(".hero-dot"));
  if (slides.length < 2) return;
  var list = root.querySelector(".hero-slides");
  var prev = root.querySelector(".hero-carousel-prev");
  var next = root.querySelector(".hero-carousel-next");
  var toggle = root.querySelector(".hero-carousel-toggle");
  var DELAY = 6000;
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var index = 0;
  var timer = null;
  var auto = !reduce.matches;
  var hold = false;

  root.style.setProperty("--hero-delay", DELAY + "ms");

  function show(n) {
    index = (n + slides.length) % slides.length;
    slides.forEach(function (slide, k) {
      var on = k === index;
      slide.classList.toggle("is-active", on);
      slide.setAttribute("aria-hidden", on ? "false" : "true");
      if (on) slide.removeAttribute("inert"); else slide.setAttribute("inert", "");
    });
    dots.forEach(function (dot, k) {
      if (k === index) dot.setAttribute("aria-current", "true"); else dot.removeAttribute("aria-current");
    });
  }

  function schedule() {
    clearTimeout(timer);
    root.classList.remove("is-running");
    if (!auto || hold || document.hidden) return;
    void root.offsetWidth; // 帯の残り時間を最初から
    root.classList.add("is-running");
    timer = setTimeout(function () { show(index + 1); schedule(); }, DELAY);
  }

  function setAuto(on) {
    auto = on;
    if (toggle) toggle.setAttribute("aria-pressed", on ? "true" : "false");
    list.setAttribute("aria-live", on ? "off" : "polite");
    schedule();
  }

  function go(n, focusDot) {
    show(n);
    if (focusDot && dots[index]) dots[index].focus();
    schedule();
  }

  if (prev) prev.addEventListener("click", function () { go(index - 1); });
  if (next) next.addEventListener("click", function () { go(index + 1); });
  if (toggle) toggle.addEventListener("click", function () { setAuto(!auto); });
  dots.forEach(function (dot, k) {
    dot.addEventListener("click", function () { go(k); });
  });

  root.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    var onDot = dots.indexOf(document.activeElement) >= 0;
    go(index + (e.key === "ArrowRight" ? 1 : -1), onDot);
  });

  root.addEventListener("mouseenter", function () { hold = true; schedule(); });
  root.addEventListener("mouseleave", function () { hold = root.contains(document.activeElement); schedule(); });
  root.addEventListener("focusin", function () { hold = true; schedule(); });
  root.addEventListener("focusout", function (e) {
    if (e.relatedTarget && root.contains(e.relatedTarget)) return;
    hold = root.matches(":hover");
    schedule();
  });
  document.addEventListener("visibilitychange", schedule);
  if (reduce.addEventListener) {
    reduce.addEventListener("change", function () { if (reduce.matches) setAuto(false); });
  }

  // スマホの横スワイプ。動かしたあとのタップはリンクとして扱わない
  var startX = null, startY = 0, swiped = false;
  list.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse") return;
    startX = e.clientX; startY = e.clientY; swiped = false;
  });
  list.addEventListener("pointerup", function (e) {
    if (startX === null) return;
    var dx = e.clientX - startX, dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      go(index + (dx < 0 ? 1 : -1));
    }
  });
  list.addEventListener("pointercancel", function () { startX = null; });
  list.addEventListener("click", function (e) {
    if (swiped) { e.preventDefault(); swiped = false; }
  }, true);

  root.classList.add("is-ready");
  show(0);
  setAuto(auto);
})();
