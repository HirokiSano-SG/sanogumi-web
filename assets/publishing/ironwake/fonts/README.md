# IRONWAKE ページの書体

ゲーム本体（Unity、TextMeshPro）が字幕や画面の文字に使っている書体と同じ「Sarasa Term J」（更紗ゴシック Term・日本語）を、ページの見出し・本文・英字ラベルに使っています。

- 配布元：https://github.com/be5invis/Sarasa-Gothic （作者 Renzhi Li / Belleve Invis）
- 取った版：v1.0.39（ゲームのファイルの版と同じ）。`SarasaTermJ-TTF-1.0.39.7z`、SHA-256 `48dbc86e4650f5020eeefa48be4b50b9b85321b83a4ce38c847ec5795d49ded5`（公式の SHA-256.txt と一致）
- ライセンス：SIL Open Font License 1.1（`OFL.txt`）。商用利用・ウェブフォントとしての埋め込み・サブセット化は許されています。予約フォント名は `Source` だけで、この名前は使っていません
- 加工：必要な文字だけに絞った WOFF2（`pyftsubset`、ヒント・レイアウト機能なし）。Regular と Bold
  - `-latin`：英数字・記号。全言語のページで使う
  - `-ja`：日本語ページの本文に出る漢字・かな・全角記号だけ。日本語ページ以外では読み込まない（中国語は日本語の字形になってしまうため）
- 日本語ページに文字を足したら、`-ja` を作り直す（文字はページ本文から取り直す）
