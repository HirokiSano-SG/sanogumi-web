/* 様式3（日韓・使用料）の翻訳者欄を、用紙 PDF の入力欄へ入れて平坦化する。
   ブラウザでは PDFLib と fontkit を先に読む。Node では create に渡す。
   フォントはサブセットせず全体を埋め込む（pdf-lib のサブセットはこの書体だと字形が欠ける）。 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Form3Fill = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  /* 用紙の入力欄。Rect は PDF 座標（左下原点、ポイント）。意味は field-map.md。 */
  var FIELDS = [
    { key: "name", pdf: "fill_19", multiline: false, size: 8.5, required: true },
    { key: "address", pdf: "Text63", multiline: true, size: 8.5, required: true },
    { key: "phone", pdf: "Text62", multiline: false, size: 7.5, required: false },
    { key: "nationality", pdf: "fill_7", multiline: false, size: 8.5, required: true },
    { key: "taxCountry", pdf: "Text68", multiline: true, size: 8.5, required: true },
    { key: "tin", pdf: "Text67", multiline: false, size: 7.5, required: false }
  ];

  var MIN_SIZE = 6;

  function create(PDFLib, fontkit) {
    function clean(value, multiline) {
      var s = String(value == null ? "" : value).replace(/\u0000/g, "");
      s = s.replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f]/g, "");
      if (!multiline) s = s.replace(/[\r\n]+/g, " ");
      else s = s.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
      return s.trim();
    }

    function missingChars(fkFont, text) {
      var bad = [];
      var seen = {};
      var chars = Array.from(text);
      for (var i = 0; i < chars.length; i++) {
        var ch = chars[i];
        if (ch === "\n" || ch === "\r" || ch === "\t") continue;
        if (seen[ch]) continue;
        var g = fkFont.glyphForCodePoint(ch.codePointAt(0));
        if (!g || g.id === 0) {
          seen[ch] = true;
          bad.push(ch);
        }
      }
      return bad;
    }

    function wrapText(text, font, fontSize, maxWidth) {
      var paras = String(text).split("\n");
      var out = [];
      for (var p = 0; p < paras.length; p++) {
        var line = "";
        var chars = Array.from(paras[p]);
        for (var i = 0; i < chars.length; i++) {
          var trial = line + chars[i];
          if (line && font.widthOfTextAtSize(trial, fontSize) > maxWidth) {
            out.push(line);
            line = chars[i];
          } else {
            line = trial;
          }
        }
        if (line) out.push(line);
      }
      return out;
    }

    function fit(font, text, rect, spec) {
      var maxW = Math.max(8, rect.width - 4);
      var maxH = Math.max(8, rect.height - 2);
      var size;
      if (spec.multiline) {
        for (size = spec.size; size >= MIN_SIZE; size -= 0.5) {
          var lines = wrapText(text, font, size, maxW);
          var lh = font.heightAtSize(size) * 1.2;
          if (lines.length * lh <= maxH + 0.5) {
            return { text: lines.join("\n"), size: size };
          }
        }
        return null;
      }
      var single = text.replace(/\n/g, " ");
      for (size = spec.size; size >= MIN_SIZE; size -= 0.5) {
        if (font.widthOfTextAtSize(single, size) <= maxW && font.heightAtSize(size) <= maxH + 1) {
          return { text: single, size: size };
        }
      }
      return null;
    }

    function hasAppearance(widget) {
      try {
        widget.getNormalAppearance();
        return true;
      } catch (e) {
        return false;
      }
    }

    function bytesOf(data) {
      if (data instanceof Uint8Array) return data;
      return new Uint8Array(data);
    }

    async function fill(pdfBytes, fontBytes, values) {
      pdfBytes = bytesOf(pdfBytes);
      fontBytes = bytesOf(fontBytes);
      values = values || {};
      if (values.noPe !== true) return { ok: false, code: "nope" };

      var prepared = [];
      for (var i = 0; i < FIELDS.length; i++) {
        var spec = FIELDS[i];
        var text = clean(values[spec.key], spec.multiline);
        if (spec.required && !text) return { ok: false, code: "required", field: spec.key };
        prepared.push({ spec: spec, text: text });
      }

      var fkFont = fontkit.create(fontBytes);
      var missing = [];
      for (var j = 0; j < prepared.length; j++) {
        if (!prepared[j].text) continue;
        var bad = missingChars(fkFont, prepared[j].text);
        for (var b = 0; b < bad.length; b++) {
          if (missing.indexOf(bad[b]) < 0) missing.push(bad[b]);
        }
      }
      if (missing.length) return { ok: false, code: "missing", chars: missing.join(" ") };

      var pdfDoc = await PDFLib.PDFDocument.load(pdfBytes);
      pdfDoc.registerFontkit(fontkit);
      /* subset:false。この CID 書体を pdf-lib が部分埋め込みすると、字形が抜ける。 */
      var font = await pdfDoc.embedFont(fontBytes, { subset: false });
      var form = pdfDoc.getForm();

      for (var k = 0; k < prepared.length; k++) {
        var item = prepared[k];
        if (!item.text) continue;
        var field = form.getTextField(item.spec.pdf);
        var rect = field.acroField.getWidgets()[0].getRectangle();
        var fitted = fit(font, item.text, rect, item.spec);
        if (!fitted) return { ok: false, code: "overflow", field: item.spec.key };
        field.setText(fitted.text);
        field.setFontSize(fitted.size);
        field.updateAppearances(font);
      }

      /* 「無」は有より右にあるラジオ。見た目は用紙のチェックのまま使う。 */
      var radio = form.getRadioGroup("Group100");
      var widgets = radio.acroField.getWidgets();
      var noWidget = widgets[0];
      for (var w = 1; w < widgets.length; w++) {
        if (widgets[w].getRectangle().x > noWidget.getRectangle().x) noWidget = widgets[w];
      }
      radio.select(noWidget.getOnValue().decodeText());
      radio.markAsClean();

      var all = form.getFields();
      for (var f = 0; f < all.length; f++) {
        var one = all[f];
        if (typeof one.setText !== "function" || typeof one.isMultiline !== "function") continue;
        var ws = one.acroField.getWidgets();
        if (!ws.length || hasAppearance(ws[0])) continue;
        one.updateAppearances(font);
      }

      form.flatten({ updateFieldAppearances: false });
      if (typeof PDFLib.asPDFName === "function") {
        pdfDoc.catalog.delete(PDFLib.asPDFName("AcroForm"));
      }
      var bytes = await pdfDoc.save({ updateFieldAppearances: false, useObjectStreams: false });
      return { ok: true, pdfBytes: bytes };
    }

    return { fill: fill, FIELDS: FIELDS };
  }

  return { create: create, FIELDS: FIELDS };
});
