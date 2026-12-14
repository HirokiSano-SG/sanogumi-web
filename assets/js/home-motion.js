/* トップのおもちゃの動き（序破急）。スクロールで見えてきたものを出し、画面の外に出たら隠し直す（何度でも繰り返す）。
   セクションごとに、序（見出しと下線、社風の枠）→ 破（カードや短冊がずれながら入る）→ 急（あとほど間隔を詰めて決まる）の順に入る。
   上から入ってきたものは上から、下から入ってきたものは下から出る。カードを傾ける。社風の点線を破に合わせて引く。
   時間や間隔は home.css の :root の値を読む（数字はそちらだけ変えればよい）。
   動きを減らす設定や IntersectionObserver が無いときは何もしない（中身は最初から全部見えたまま）。
   隠すのは、このファイルが html に .motion を付けてから（home.css）。 */
(function () {
  "use strict";
  var media = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if ((media && media.matches) || !("IntersectionObserver" in window)) return;
  var html = document.documentElement;

  // home.css の :root から定数を読む（読めないときは右の数字）
  var css = window.getComputedStyle(html);
  function ms(name, fallback) {
    var v = css.getPropertyValue(name).trim();
    var n = parseFloat(v);
    if (isNaN(n)) return fallback;
    return /ms$/.test(v) ? n : /s$/.test(v) ? n * 1000 : n;
  }
  var T = {
    actGap: ms("--act-gap", 550), // 序から破までの間
    ruleDelay: ms("--rule-delay", 250), // 下線と枠が動き始めるまで
    blockDur: ms("--block-dur", 1000),
    cardDur: ms("--card-dur", 1300),
    stripDur: ms("--strip-dur", 1700),
    cardStagger: ms("--card-stagger", 220), // カードの最初の間隔
    stripStagger: ms("--strip-stagger", 280), // 短冊の最初の間隔
    decay: ms("--stagger-decay", 0.85), // 間隔に毎回掛ける数
    jitter: ms("--jitter", 90), // 遅れのばらつき
    badgeEnd: ms("--badge-delay", 650) + ms("--badge-dur", 900),
    lineDur: ms("--line-dur", 2200)
  };

  var targets = [];
  var mask = document.querySelector(".culture-mask");
  var board = document.querySelector(".culture-board");
  var stopped = false;
  var lineStart = Infinity; // 点線を引き始める時刻（破の始まり）

  function showAll() {
    stopped = true;
    html.classList.remove("motion");
    targets.forEach(function (el) { el.classList.add("is-in", "is-done"); });
    if (mask) mask.style.removeProperty("transform");
  }
  if (media && media.addEventListener) media.addEventListener("change", function () { if (media.matches) showAll(); });

  // 並び順から決まる 0〜1 の値（毎回でたらめにせず、同じカードはいつも同じ向き・傾き・遅れ）
  function hash(i, k) {
    var x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  function durOf(el) {
    return el._kind === "strip" ? Math.max(T.stripDur, T.badgeEnd) : el._kind === "card" ? T.cardDur : T.blockDur + T.ruleDelay;
  }
  function order(a, b) { return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1; }

  function reveal(el, delay) {
    delay = Math.round(delay);
    el.style.setProperty("--reveal-delay", delay + "ms");
    el.classList.remove("is-done");
    el.classList.add("is-in");
    // 入り終えたら遅れを消して .is-done を付ける（乗せたときの反応を遅らせない）
    clearTimeout(el._revealTimer);
    el._revealTimer = setTimeout(function () {
      el.style.removeProperty("--reveal-delay");
      el.classList.add("is-done");
    }, delay + durOf(el) + 100);
  }

  // 出すのは、画面の下 10% より上に 15% 以上入ったとき。隠すのは、画面から完全に出たとき。
  // 出す線と隠す線を離して、境目で出たり消えたりを繰り返さないようにする
  var showIO = new IntersectionObserver(function (entries) {
    if (stopped) return;
    var now = performance.now();
    var groups = [];
    entries.forEach(function (e) {
      var el = e.target;
      if (!e.isIntersecting || el.classList.contains("is-in")) return;
      if (groups.indexOf(el._sec) < 0) groups.push(el._sec);
      (el._sec._batch = el._sec._batch || []).push(el);
    });
    groups.forEach(function (sec) {
      var batch = sec._batch; sec._batch = null;
      var blocks = batch.filter(function (el) { return el._kind === "block" || el._kind === "board"; }).sort(order);
      var items = batch.filter(function (el) { return el._kind === "card" || el._kind === "strip"; }).sort(order);
      // 序：見出しはすぐ、枠は下線と同じころ
      blocks.forEach(function (el) {
        reveal(el, 0);
        if (el._kind === "block") sec._joAt = now;
        if (el._kind === "board") lineStart = now + T.actGap;
      });
      if (!items.length) return;
      // 上から戻ってきたときは、画面の端に近い下のものから
      if (items[0].style.getPropertyValue("--from") === "-1") items.reverse();
      // 破：序が始まっていれば、その間を待つ
      var base = sec._joAt ? Math.max(0, T.actGap - (now - sec._joAt)) : 0;
      var step = items[0]._kind === "strip" ? T.stripStagger : T.cardStagger;
      var acc = 0;
      items.forEach(function (el, k) {
        reveal(el, base + acc + el._jit);
        // 急：あとのものほど間隔を詰める
        acc += step * Math.pow(T.decay, k);
      });
      if (sec === (board && board._sec) && lineStart === Infinity) lineStart = now + base;
      kick();
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.15 });

  var hideIO = new IntersectionObserver(function (entries) {
    if (stopped) return;
    entries.forEach(function (e) {
      if (e.isIntersecting) return;
      var el = e.target;
      var r = e.boundingClientRect;
      var vh = (e.rootBounds && e.rootBounds.height) || window.innerHeight;
      // 上へ出たら次は上から、下へ出たら次は下から出す
      if (r.bottom <= 0) el.style.setProperty("--from", "-1");
      else if (r.top >= vh) el.style.setProperty("--from", "1");
      else return;
      clearTimeout(el._revealTimer);
      el.style.removeProperty("--reveal-delay");
      el.classList.remove("is-in", "is-done");
      if (el._kind === "block") el._sec._joAt = 0;
      if (el._kind === "board") { lineStart = Infinity; kick(); }
    });
  }, { threshold: 0 });

  var count = 0;
  function watch(el, kind) {
    var i = count++;
    el._kind = kind;
    el._sec = el.closest("section") || document.body;
    el.classList.add("reveal", "reveal-" + kind);
    if (kind === "card" || kind === "strip") {
      // 横の向きと傾きは、左右交互を基本に大きさだけ変える。遅れも少しずつ違う
      var side = i % 2 ? 1 : -1;
      el.style.setProperty("--vx", (side * (0.35 + 0.65 * hash(i, 1))).toFixed(2));
      el.style.setProperty("--vr", (-side * (0.45 + 0.55 * hash(i, 2))).toFixed(2));
      el._jit = Math.round(hash(i, 3) * T.jitter);
    }
    var r = el.getBoundingClientRect();
    if (r.bottom <= 0) el.style.setProperty("--from", "-1");
    targets.push(el);
    showIO.observe(el);
    hideIO.observe(el);
  }

  Array.prototype.forEach.call(document.querySelectorAll("#topics > h2, #works > h2, #culture > h2"), function (el) { watch(el, "block"); });
  if (board) watch(board, "board");
  Array.prototype.forEach.call(document.querySelectorAll(".topics-list > .topics-card, .workcards-list > .workcards-item"), function (el) { watch(el, "card"); });
  Array.prototype.forEach.call(document.querySelectorAll(".culture-steps > .culture-step"), function (el) { watch(el, "strip"); });

  // 社風の点線：破の始まりから --line-dur かけて引く。ただしスクロールの位置より先には引かない
  // （ボードの上端が画面の下 85% から 35% まで上がるあいだに引ける範囲が広がる）。戻すと巻き戻る
  var kick = function () {};
  if (board && mask) {
    var ticking = false, watching = false, last = -1;
    var easeInOutCubic = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var update = function () {
      ticking = false;
      if (stopped) return;
      var now = performance.now();
      var vh = window.innerHeight || 1;
      var top = board.getBoundingClientRect().top;
      var scrollP = Math.min(1, Math.max(0, (vh * 0.85 - top) / (vh * 0.5)));
      var t = (now - lineStart) / T.lineDur;
      var timeP = t <= 0 || lineStart === Infinity ? 0 : t >= 1 ? 1 : easeInOutCubic(t);
      var p = Math.round(Math.min(scrollP, timeP) * 500) / 500;
      if (p !== last) { last = p; mask.style.transform = "scaleX(" + p + ")"; }
      // 時間で引いているあいだは毎フレーム見る
      if (lineStart !== Infinity && t < 1) kick();
    };
    kick = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    new IntersectionObserver(function (entries) {
      var on = entries[0].isIntersecting;
      if (on && !watching) { window.addEventListener("scroll", kick, { passive: true }); watching = true; }
      if (!on && watching) { window.removeEventListener("scroll", kick); watching = false; }
      kick();
    }, { rootMargin: "20% 0px 20% 0px" }).observe(board);
    window.addEventListener("resize", kick, { passive: true });
    kick();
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
