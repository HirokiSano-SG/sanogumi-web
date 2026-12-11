/* 様式3の提出。GAS の /exec へ、クッキー無し・text/plain の JSON で送る。
   application/json や独自ヘッダにすると OPTIONS が出て、Apps Script は答えられない。
   複数の Google アカウントでログインしていても、クッキーを付けないので /u/1/ に寄らない。
   応答は 302 で script.googleusercontent.com に飛ぶ。fetch はそれに従い、JSON を読む。 */
(function () {
  var MAX_BYTES = 10 * 1024 * 1024;
  var MSG = {
    locked: "間違いが続いたため、しばらく受け付けを止めています。15分ほどしてからもう一度お試しください。\n오류가 계속되어 잠시 접수를 중지했습니다. 15분 정도 후에 다시 시도해 주세요.\nToo many failed attempts. Please try again in about 15 minutes.",
    auth: "ID またはパスワードが違います。\n아이디 또는 비밀번호가 올바르지 않습니다.\nThe ID or password is incorrect.",
    confirm: "「私が記入しました」にチェックを入れてください。\n\"본인이 작성했습니다\"에 체크해 주세요.\nPlease check \"I filled in this form myself\".",
    notpdf: "PDF ファイルを選んでください。\nPDF 파일을 선택해 주세요.\nPlease choose a PDF file.",
    toobig: "ファイルが大きすぎます（10MBまで）。\n파일이 너무 큽니다(최대 10MB).\nThe file is too large (up to 10MB).",
    empty: "ファイルを選んでください。\n파일을 선택해 주세요.\nPlease choose a file.",
    nofile: "ファイルを選んでください。\n파일을 선택해 주세요.\nPlease choose a file.",
    config: "ただいま受け付けできません。お手数ですが、佐野組までご連絡ください。\n지금은 접수할 수 없습니다. 번거로우시겠지만 사노구미로 연락해 주세요.\nSubmissions cannot be accepted right now. Please contact Sanogumi.",
    error: "送信できませんでした。時間をおいてもう一度お試しください。\n전송하지 못했습니다. 잠시 후 다시 시도해 주세요.\nCould not submit. Please try again later."
  };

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

  document.getElementById("f").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var btn = document.getElementById("btn");
    var fileInput = document.getElementById("file");
    var file = fileInput.files && fileInput.files[0];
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
        show("ok", "提出を受け付けました。ありがとうございます。\n제출이 접수되었습니다. 감사합니다.\nYour submission has been received. Thank you.\n\n" +
          data.fileName + "\n" + data.submittedAt);
      } else {
        show("ng", MSG[(data && data.code) || "error"] || MSG.error);
      }
    }).catch(function () {
      btn.disabled = false;
      show("ng", MSG.error);
    });
  });
})();
