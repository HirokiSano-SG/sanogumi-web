/* トップのおもちゃの動き（序破急）。スクロールで見えてきたものを出し、画面の外に出たら隠し直す（何度でも繰り返す）。
   セクションごとに、序（見出しと下線、社風の枠）→ 破（カードや短冊がずれながら入る）→ 急（あとほど間隔を詰めて決まる）の順に入る。
   上から入ってきたものは上から、下から入ってきたものは下から出る。カードを傾ける。社風の点線を破に合わせて引く。
   1枚ずつ出すのは、CSS の遅れ（transition-delay）ではなく、この JS がタイマーで1枚ずつ .is-in を付けて行う。
   社風の短冊は、短冊ごとではなく並び全体で1回だけ判定する（短冊ごとに判定すると、縦にずれた短冊が別々の判定になり、ずらしが崩れていた）。
   カードは1枚ずつ判定するが、続けて入ってきたものは、進んでいる並びの続きに入れる。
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
    badgeEnd: ms("--badge-delay", 200) + ms("--badge-dur", 900),
    lineDur: ms("--line-dur", 2200)
  };

  var targets = [];
  var mask = document.querySelector(".culture-mask");
  var board = document.querySelector(".culture-board");
  var stripList = document.querySelector(".culture-steps");
  var strips = stripList ? Array.prototype.slice.call(stripList.children) : [];
  var stopped = false;
  var lineStart = Infinity; // 点線を引き始める時刻（破の始まり）
  var kick = function () {};

  function showAll() {
    stopped = true;
    html.classList.remove("motion");
    targets.forEach(function (el) { clearTimeout(el._showTimer); clearTimeout(el._doneTimer); el.classList.add("is-in", "is-done"); });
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
  function vh() { return window.innerHeight || document.documentElement.clientHeight || 1; }

  // delay ミリ秒後に .is-in を付ける。入り終えたら .is-done（乗せたときの反応を元の速さに戻す）
  function show(el, delay) {
    clearTimeout(el._showTimer);
    clearTimeout(el._doneTimer);
    el._pending = true;
    el._showTimer = setTimeout(function () {
      el._pending = false;
      if (stopped) return;
      el.classList.remove("is-done");
      el.classList.add("is-in");
      el._doneTimer = setTimeout(function () { el.classList.add("is-done"); }, durOf(el) + 100);
    }, Math.max(0, Math.round(delay)));
  }
  // 隠し直す（画面の外なので一瞬で）。from は次に入ってくる向き
  function hide(el, from) {
    clearTimeout(el._showTimer);
    clearTimeout(el._doneTimer);
    el._pending = false;
    el.style.setProperty("--from", from);
    el.classList.remove("is-in", "is-done");
  }
  function fromOf(r) {
    if (r.bottom <= 0) return "-1";
    if (r.top >= vh()) return "1";
    return "";
  }

  // 序：見出しや枠を出す
  function showBlock(el) {
    if (el.classList.contains("is-in") || el._pending) return;
    show(el, 0);
    if (el._kind === "block") el._sec._joAt = performance.now();
    if (el._kind === "board") { lineStart = performance.now() + T.actGap; kick(); }
  }
  // 破と急：items を1枚ずつ出す。序が始まっていればその間を待つ。進んでいる並びがあれば、その続きに入れる
  function runSequence(sec, items, step) {
    var now = performance.now();
    var seq = sec._seq || (sec._seq = { at: 0, k: 0 });
    var start = now + (sec._joAt ? Math.max(0, T.actGap - (now - sec._joAt)) : 0);
    if (seq.at > now) start = Math.max(start, seq.at); else seq.k = 0;
    var first = start;
    items.forEach(function (el) {
      show(el, start - now + el._jit);
      // 急：あとのものほど間隔を詰める
      start += step * Math.pow(T.decay, seq.k);
      seq.k += 1;
    });
    seq.at = start;
    return first;
  }

  // 出すのは、画面の下 10% より上に 15% 以上入ったとき。隠すのは、画面から完全に出たとき。
  // 出す線と隠す線を離して、境目で出たり消えたりを繰り返さないようにする
  var SHOW = { rootMargin: "0px 0px -10% 0px", threshold: 0.15 };
  var showIO = new IntersectionObserver(function (entries) {
    if (stopped) return;
    var groups = [];
    entries.forEach(function (e) {
      var el = e.target;
      if (!e.isIntersecting || el.classList.contains("is-in") || el._pending) return;
      if (groups.indexOf(el._sec) < 0) groups.push(el._sec);
      (el._sec._batch = el._sec._batch || []).push(el);
    });
    groups.forEach(function (sec) {
      var batch = sec._batch.sort(order); sec._batch = null;
      batch.filter(function (el) { return el._kind !== "card"; }).forEach(showBlock);
      var cards = batch.filter(function (el) { return el._kind === "card"; });
      if (!cards.length) return;
      // 上から戻ってきたときは、画面の端に近い下のものから
      if (cards[0].style.getPropertyValue("--from") === "-1") cards.reverse();
      runSequence(sec, cards, T.cardStagger);
    });
  }, SHOW);

  var hideIO = new IntersectionObserver(function (entries) {
    if (stopped) return;
    entries.forEach(function (e) {
      if (e.isIntersecting) return;
      var el = e.target;
      // 上へ出たら次は上から、下へ出たら次は下から出す
      var from = fromOf(e.boundingClientRect);
      if (!from) return;
      hide(el, from);
      if (el._kind === "block") el._sec._joAt = 0;
      if (el._kind === "board") { lineStart = Infinity; kick(); }
    });
  }, { threshold: 0 });

  var count = 0;
  function prepare(el, kind) {
    var i = count++;
    el._kind = kind;
    el._sec = el.closest("section") || document.body;
    el.classList.add("reveal", "reveal-" + kind);
    if (kind === "card" || kind === "strip") {
      // 横の向きと傾きは、左右交互を基本に大きさだけ変える。遅れも少しずつ違う（間隔より小さいので順番は入れ替わらない）
      var side = i % 2 ? 1 : -1;
      el.style.setProperty("--vx", (side * (0.35 + 0.65 * hash(i, 1))).toFixed(2));
      el.style.setProperty("--vr", (-side * (0.45 + 0.55 * hash(i, 2))).toFixed(2));
      el._jit = Math.round(hash(i, 3) * T.jitter);
    }
    if (el.getBoundingClientRect().bottom <= 0) el.style.setProperty("--from", "-1");
    targets.push(el);
  }
  function watch(el, kind) {
    prepare(el, kind);
    showIO.observe(el);
    hideIO.observe(el);
  }

  Array.prototype.forEach.call(document.querySelectorAll("#topics > h2, #works > h2, #culture > h2"), function (el) { watch(el, "block"); });
  if (board) watch(board, "board");
  Array.prototype.forEach.call(document.querySelectorAll(".topics-list > .topics-card, .workcards-list > .workcards-item"), function (el) { watch(el, "card"); });

  // 社風の短冊：並び全体で1回だけ判定して、1枚ずつ出す。並び全体が画面から出たら、まとめて隠し直す
  if (stripList && strips.length) {
    strips.forEach(function (el) { prepare(el, "strip"); });
    var sec = strips[0]._sec;
    var stripsIn = false;
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      if (stopped || !e.isIntersecting || stripsIn) return;
      stripsIn = true;
      // 見出しがまだで画面に見えているなら、先に序を始める（判定の届く順に左右されないように）
      var h2 = sec.querySelector("h2");
      if (h2 && !h2.classList.contains("is-in") && !h2._pending) {
        var r = h2.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh()) showBlock(h2);
      }
      if (board && !board.classList.contains("is-in") && !board._pending) showBlock(board);
      var list = strips.slice();
      if (list[0].style.getPropertyValue("--from") === "-1") list.reverse();
      sec._seq = null;
      var first = runSequence(sec, list, T.stripStagger);
      lineStart = Math.min(lineStart, first);
      kick();
    }, SHOW).observe(stripList);
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      if (stopped || e.isIntersecting) return;
      var from = fromOf(e.boundingClientRect);
      if (!from) return;
      stripsIn = false;
      sec._seq = null;
      strips.forEach(function (el) { hide(el, from); });
    }, { threshold: 0 }).observe(stripList);
  }

  // 社風の点線：破の始まりから --line-dur かけて引く。ただしスクロールの位置より先には引かない
  // （ボードの上端が画面の下 85% から 35% まで上がるあいだに引ける範囲が広がる）。戻すと巻き戻る
  if (board && mask) {
    var ticking = false, watching = false, last = -1;
    var easeInOutCubic = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var update = function () {
      ticking = false;
      if (stopped) return;
      var now = performance.now();
      var h = vh();
      var top = board.getBoundingClientRect().top;
      var scrollP = Math.min(1, Math.max(0, (h * 0.85 - top) / (h * 0.5)));
      var t = (now - lineStart) / T.lineDur;
      var timeP = t <= 0 || lineStart === Infinity ? 0 : t >= 1 ? 1 : easeInOutCubic(t);
      var p = Math.round(Math.min(scrollP, timeP) * 500) / 500;
      if (p !== last) { last = p; mask.style.transform = "scaleX(" + p + ")"; }
      // 時間で引いているあいだ（引き始める前も含む）は毎フレーム見る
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
