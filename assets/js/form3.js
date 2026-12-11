/* 様式3の提出。GAS の /exec へ、クッキー無し・text/plain の JSON で送る。
   application/json や独自ヘッダにすると OPTIONS が出て、Apps Script は答えられない。
   複数の Google アカウントでログインしていても、クッキーを付けずに送る。
   応答は 302 で script.googleusercontent.com に飛ぶ。fetch はそれに従い、JSON を読む。
   画面で記入した内容は、送信が終わるまでこのタブの中だけに置く。下書きは localStorage。
   パスワードは保存しない。送信が済んだら下書きを消す。 */
(function () {
  var MAX_BYTES = 10 * 1024 * 1024;
  var DRAFT_KEY = "form3.draft.v1";
  var MSG = {
    locked: "間違いが続いたため、しばらく受け付けを止めています。15分ほどしてからもう一度お試しください。\n오류가 계속되어 잠시 접수를 중지했습니다. 15분 정도 후에 다시 시도해 주세요.\nToo many failed attempts. Please try again in about 15 minutes.",
    auth: "ID またはパスワードが違います。\n아이디 또는 비밀번호가 올바르지 않습니다.\nThe ID or password is incorrect.",
    confirm: "「私が記入しました」にチェックを入れてください。\n\"본인이 작성했습니다\"에 체크해 주세요.\nPlease check \"I filled in this form myself\".",
    notpdf: "PDF ファイルを選んでください。\nPDF 파일을 선택해 주세요.\nPlease choose a PDF file.",
    toobig: "ファイルが大きすぎます（10MBまで）。\n파일이 너무 큽니다(최대 10MB).\nThe file is too large (up to 10MB).",
    empty: "ファイルを選んでください。\n파일을 선택해 주세요.\nPlease choose a file.",
    nofile: "ファイルを選んでください。\n파일을 선택해 주세요.\nPlease choose a file.",
    config: "ただいま受け付けできません。お手数ですが、佐野組までご連絡ください。\n지금은 접수할 수 없습니다. 번거로우시겠지만 사노구미로 연락해 주세요.\nSubmissions cannot be accepted right now. Please contact Sanogumi.",
    error: "送信できませんでした。時間をおいてもう一度お試しください。\n전송하지 못했습니다. 잠시 후 다시 시도해 주세요.\nCould not submit. Please try again later.",
    needpreview: "先に「記入内容を確認する」を押し、できた PDF を確かめてください。\n먼저 \"작성 내용 확인\"을 눌러, 만들어진 PDF를 확인해 주세요.\nPlease press \"Review the form\" and check the PDF first.",
    making: "PDF を作っています… / PDF 만드는 중… / Making the PDF…",
    required: "空欄の欄があります。\n비어 있는 칸이 있습니다.\nSome required fields are empty.",
    nope: "日本に事業所が無いことにチェックを入れてください。事業所がある場合は、佐野組に連絡してください。\n일본에 사업장이 없음에 체크해 주세요. 사업장이 있으면 사노구미에 연락해 주세요.\nPlease confirm that you have no office in Japan. If you do, contact Sanogumi.",
    overflow: "用紙の欄に入りきりません。短くしてください。\n양식 칸에 다 들어가지 않습니다. 짧게 적어 주세요.\nThis does not fit in the box on the form. Please shorten it.",
    missing: "この書体に無い文字があります。韓国語・日本語・英字で書き直してください。\n이 글꼴에 없는 글자가 있습니다. 한국어, 일본어, 영문으로 다시 적어 주세요.\nSome characters are not in the font. Please use Hangul, Japanese, or Latin letters."
  };
  var FIELD_LABEL = {
    name: "氏名又は名称",
    address: "住所又は居所",
    phone: "電話番号",
    nationality: "国籍",
    taxCountry: "居住者として課税される国及び納税地",
    tin: "納税者番号"
  };

  var state = { pdfBytes: null, blobUrl: null, libs: null, assets: null };

  function show(kind, text) {
    var m = document.getElementById("msg");
    m.className = "form3-msg " + kind;
    m.textContent = text;
  }

  function endpointOk(url) {
    if (typeof url !== "string" || !url) return false;
    if (/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)) return true;
    /* 手元のモックだけ。本番の config.js は上の https の URL。 */
    return /^http:\/\/(127\.0\.0\.1|localhost):\d+\/exec$/.test(url);
  }

  function readAsBase64(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () {
        var s = String(r.result);
        resolve(s.substring(s.indexOf(",") + 1));
      };
      r.onerror = function () { reject(r.error); };
      r.readAsDataURL(file);
    });
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[data-form3-src="' + src + '"]');
      if (existing) {
        if (existing.getAttribute("data-loaded") === "1") resolve();
        else existing.addEventListener("load", function () { resolve(); }, { once: true });
        return;
      }
      var s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.setAttribute("data-form3-src", src);
      s.onload = function () { s.setAttribute("data-loaded", "1"); resolve(); };
      s.onerror = function () { reject(new Error(src)); };
      document.head.appendChild(s);
    });
  }

  function ensureLibs() {
    if (state.libs) return Promise.resolve(state.libs);
    return loadScript("/form3/vendor/pdf-lib.min.js?v=1").then(function () {
      return loadScript("/form3/vendor/fontkit.umd.min.js?v=1");
    }).then(function () {
      if (!window.PDFLib || !window.fontkit || !window.Form3Fill) throw new Error("lib");
      state.libs = window.Form3Fill.create(window.PDFLib, window.fontkit);
      return state.libs;
    });
  }

  function fetchBytes(url) {
    return fetch(url, { credentials: "same-origin" }).then(function (res) {
      if (!res.ok) throw new Error(url);
      return res.arrayBuffer();
    });
  }

  function ensureAssets() {
    if (state.assets) return Promise.resolve(state.assets);
    return Promise.all([
      fetchBytes("/form3/form3_royalties_korea.pdf?v=1"),
      fetchBytes("/form3/fonts/Form3CJK-Regular.ttf?v=1")
    ]).then(function (pair) {
      state.assets = { pdf: pair[0], font: pair[1] };
      return state.assets;
    });
  }

  function valuesFromForm() {
    return {
      name: document.getElementById("name").value,
      address: document.getElementById("address").value,
      phone: document.getElementById("phone").value,
      nationality: document.getElementById("nationality").value,
      taxCountry: document.getElementById("taxCountry").value,
      tin: document.getElementById("tin").value,
      noPe: document.getElementById("noPe").checked
    };
  }

  function saveDraft() {
    try {
      var v = valuesFromForm();
      localStorage.setItem(DRAFT_KEY, JSON.stringify(v));
    } catch (e) {}
  }

  function clearDraft() {
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
  }

  function restoreDraft() {
    var raw;
    try { raw = localStorage.getItem(DRAFT_KEY); } catch (e) { return; }
    if (!raw) return;
    var data;
    try { data = JSON.parse(raw); } catch (e) { return; }
    if (!data || typeof data !== "object") return;
    ["name", "address", "phone", "nationality", "taxCountry", "tin"].forEach(function (id) {
      if (typeof data[id] === "string") document.getElementById(id).value = data[id];
    });
    if (data.noPe === true) document.getElementById("noPe").checked = true;
    var note = document.getElementById("draft-note");
    if (note) note.hidden = false;
  }

  function invalidatePreview() {
    state.pdfBytes = null;
    if (state.blobUrl) {
      URL.revokeObjectURL(state.blobUrl);
      state.blobUrl = null;
    }
    var box = document.getElementById("preview");
    if (box) box.hidden = true;
    var frame = document.getElementById("preview-frame");
    if (frame) frame.removeAttribute("src");
  }

  function fieldError(result) {
    var label = FIELD_LABEL[result.field] || "";
    if (result.code === "required") {
      return (label ? "「" + label + "」を書いてください。\n" : "") + MSG.required;
    }
    if (result.code === "overflow") {
      return (label ? "「" + label + "」が" : "") + MSG.overflow;
    }
    if (result.code === "missing") {
      return MSG.missing + (result.chars ? "\n" + result.chars : "");
    }
    if (result.code === "nope") return MSG.nope;
    return MSG.error;
  }

  function fillSummary(values) {
    var dl = document.getElementById("preview-summary");
    dl.textContent = "";
    var rows = [
      ["氏名又は名称 / 성명 / Full name", values.name],
      ["住所又は居所 / 주소 / Address", values.address],
      ["電話番号 / 전화번호 / Telephone", values.phone || "（空欄）"],
      ["国籍 / 국적 / Nationality", values.nationality],
      ["国及び納税地 / 국가와 납세지 / Tax residence", values.taxCountry],
      ["納税者番号 / 납세자 번호 / TIN", values.tin || "（空欄）"],
      ["日本国内の恒久的施設 / 일본 내 고정사업장", "無 / 무 / No"]
    ];
    rows.forEach(function (row) {
      var dt = document.createElement("dt");
      dt.textContent = row[0];
      var dd = document.createElement("dd");
      dd.textContent = row[1];
      dl.appendChild(dt);
      dl.appendChild(dd);
    });
  }

  function showPreview(pdfBytes, values) {
    if (state.blobUrl) URL.revokeObjectURL(state.blobUrl);
    var blob = new Blob([pdfBytes], { type: "application/pdf" });
    state.blobUrl = URL.createObjectURL(blob);
    state.pdfBytes = pdfBytes;
    fillSummary(values);
    var frame = document.getElementById("preview-frame");
    frame.src = state.blobUrl;
    var open = document.getElementById("preview-open");
    open.href = state.blobUrl;
    document.getElementById("preview").hidden = false;
    document.getElementById("preview").scrollIntoView({ block: "nearest" });
  }

  function makePreview() {
    var btn = document.getElementById("preview-btn");
    var values = valuesFromForm();
    btn.disabled = true;
    show("ok", MSG.making);
    ensureLibs().then(function (api) {
      return ensureAssets().then(function (assets) {
        return api.fill(assets.pdf, assets.font, values);
      });
    }).then(function (result) {
      btn.disabled = false;
      if (!result || !result.ok) {
        invalidatePreview();
        show("ng", fieldError(result || { code: "error" }));
        return;
      }
      show("ok", "PDF ができました。内容を確かめてから提出してください。\nPDF가 만들어졌습니다. 내용을 확인한 뒤 제출해 주세요.\nThe PDF is ready. Please check it, then submit.");
      showPreview(result.pdfBytes, values);
    }).catch(function () {
      btn.disabled = false;
      invalidatePreview();
      show("ng", MSG.error);
    });
  }

  function postFile(file) {
    var btn = document.getElementById("btn");
    if (!file) { show("ng", MSG.nofile); return; }
    if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== "application/pdf")) {
      show("ng", MSG.notpdf);
      return;
    }
    if (file.size > MAX_BYTES) { show("ng", MSG.toobig); return; }
    if (file.size === 0) { show("ng", MSG.empty); return; }

    var cfg = window.FORM3_CONFIG || {};
    if (!endpointOk(cfg.endpoint)) {
      show("ng", MSG.config);
      return;
    }

    var payload = {
      id: document.getElementById("id").value,
      password: document.getElementById("pw").value,
      fileName: file.name,
      mimeType: file.type,
      confirmed: document.getElementById("confirmed").checked
    };

    btn.disabled = true;
    show("ok", "送信しています… / 전송 중… / Sending…");
    readAsBase64(file).then(function (b64) {
      payload.dataBase64 = b64;
      return fetch(cfg.endpoint, {
        method: "POST",
        credentials: "omit",
        redirect: "follow",
        referrerPolicy: "no-referrer",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      }).then(function (res) {
        return res.text();
      });
    }).then(function (text) {
      btn.disabled = false;
      var data = null;
      try { data = JSON.parse(text); } catch (e) { data = null; }
      if (data && data.ok) {
        document.getElementById("pw").value = "";
        clearDraft();
        invalidatePreview();
        ["name", "address", "phone", "nationality", "taxCountry", "tin"].forEach(function (id) {
          document.getElementById(id).value = "";
        });
        document.getElementById("noPe").checked = false;
        var note = document.getElementById("draft-note");
        if (note) note.hidden = true;
        show("ok", "提出を受け付けました。ありがとうございます。\n제출이 접수되었습니다. 감사합니다.\nYour submission has been received. Thank you.\n\n" +
          data.fileName + "\n" + data.submittedAt);
      } else {
        show("ng", MSG[(data && data.code) || "error"] || MSG.error);
      }
    }).catch(function () {
      btn.disabled = false;
      show("ng", MSG.error);
    });
  }

  function setMode(mode) {
    var fill = mode !== "file";
    document.getElementById("panel-fill").hidden = !fill;
    document.getElementById("panel-file").hidden = fill;
    document.getElementById("mode-fill").setAttribute("aria-pressed", fill ? "true" : "false");
    document.getElementById("mode-file").setAttribute("aria-pressed", fill ? "false" : "true");
    document.getElementById("mode-fill").classList.toggle("button--primary", fill);
    document.getElementById("mode-file").classList.toggle("button--primary", !fill);
    if (fill) {
      var input = document.getElementById("file");
      if (input) input.value = "";
    }
  }

  document.getElementById("mode-fill").addEventListener("click", function () { setMode("fill"); });
  document.getElementById("mode-file").addEventListener("click", function () { setMode("file"); });
  document.getElementById("preview-btn").addEventListener("click", function () {
    saveDraft();
    makePreview();
  });

  document.getElementById("panel-fill").addEventListener("input", function () {
    saveDraft();
    invalidatePreview();
  });

  document.getElementById("f").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var fileInput = document.getElementById("file");
    var file = fileInput.files && fileInput.files[0];
    if (file) {
      postFile(file);
      return;
    }
    if (!state.pdfBytes) {
      show("ng", MSG.needpreview);
      return;
    }
    var blob = new Blob([state.pdfBytes], { type: "application/pdf" });
    postFile(new File([blob], "form3.pdf", { type: "application/pdf" }));
  });

  restoreDraft();
})();
