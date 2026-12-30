(function () {
  "use strict";

  if (!navigator.clipboard || !navigator.clipboard.writeText) return;

  document.querySelectorAll(".blog-prose pre > code").forEach(function (code) {
    const pre = code.parentElement;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "blog-copy";
    button.textContent = "コピー";
    button.setAttribute("aria-live", "polite");
    let timer;
    button.addEventListener("click", async function () {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = "コピーしました";
      } catch {
        button.textContent = "コピーできませんでした";
      }
      timer = setTimeout(function () {
        button.textContent = "コピー";
      }, 2000);
    });
    pre.before(button);
  });
})();
