(function () {
  "use strict";

  if (!navigator.clipboard || !navigator.clipboard.writeText) return;

  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" ' +
    'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  const copyIcon = svg + '<rect x="8" y="8" width="13" height="13" rx="2"/>' +
    '<path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h1"/></svg>';
  const checkIcon = svg + '<path d="M5 12l4 4L19 6"/></svg>';

  document.querySelectorAll(".blog-prose pre > code").forEach(function (code) {
    const pre = code.parentElement;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "blog-copy";
    button.setAttribute("aria-label", "コピー");
    let timer;
    let pending = false;
    function reset() {
      button.innerHTML = copyIcon;
      button.classList.remove("is-error");
    }
    reset();
    button.addEventListener("click", async function () {
      if (pending) return;
      clearTimeout(timer);
      reset();
      pending = true;
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.innerHTML = checkIcon;
      } catch {
        button.classList.add("is-error");
      }
      pending = false;
      timer = setTimeout(reset, 2000);
    });
    pre.before(button);
  });
})();
