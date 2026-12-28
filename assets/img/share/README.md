# 共有ボタンのアイコン（ブログ記事とお知らせの末尾「この記事を共有する」）

`tools/web-i18n/seo.py` の共有ボタン（`<!-- seo:begin share -->`）が使うアイコンです。**各社が公式に配っているブランド素材だけ**を使い、形・色・縦横比は変えていません。非公式のアイコン集（Font Awesome・Simple Icons など）は使いません。外部の CDN・スクリプトも読みません（ここに置いたファイルを `<img>` で読むだけ）。
**はてなブックマークだけは例外**で、自前のアイコンを置かず、はてな公式の「はてなブックマークボタン」（https://b.hatena.ne.jp/guide/bbutton が出すコードとスクリプト）をそのまま使います（下の「はてなブックマーク」）。

- `originals/`：各社のページから落とした元ファイル（そのまま）。公開側（sanogumi-web）へ写す必要はありません。
- 1つ上の階層のファイル：サイトで実際に読むファイル。元ファイルからの変え方は下の表のとおり（形・色の変更なし）。
- 確認日：令和8年10月3日。各社の決まりは変わることがあるので、差し替えるときは出典ページを見直してください。

| サイトで読むファイル | 元ファイル | 元からの変え方 |
| --- | --- | --- |
| `x.svg` | `originals/x/logo.svg`（白）・`logo-black.png`（黒） | 公式 SVG は白（`fill="white"`）だけなので、同じ zip の公式の黒版（`logo-black.png`、#000000）と同じ黒に `fill` を変えた。形はそのまま |
| `line.png` | `originals/line/square-default.png`（`buttons_ja_v3.zip` の中） | そのまま |
| `facebook.svg` | `originals/facebook/Facebook_Logo_Primary.ai` | AI（PDF 互換）を poppler の `pdftocairo -svg` で SVG にしただけ。色 #0866FF・形・アートボードの余白はそのまま（公式 PNG と重ねて差がないことを確認） |
| `misskey.png` | `originals/misskey/icon.png` | そのまま（周りの透明な余白も残し、CSS で詰める） |
| `mastodon.svg` | `originals/mastodon/logo-purple.svg` | そのまま |
| （リンクをコピー） | — | 汎用のリンクの絵。`seo.py` の `COPY_ICON` にインライン SVG で書いた自前の線画（どの会社のロゴでもない） |

## 並べ方（アイコンだけ）

- ボタンは**アイコンだけ**で、見える文字は出さない。サービス名は `aria-label` と `title`（読み上げ・マウスを載せたとき）。
- 押せる範囲は 48×48px（はてなは 24×24px の公式ボタンを 48×48 の置き場のまん中に置き、まわりを自前の押せる範囲で埋める）。見えるマークは 24px にそろえ、ボタンの中に上下左右 12px、ボタンの間に 12px を空ける。見出しの下・下の文字（クレジット、状態表示、サーバー欄）の上も 24px＋12px。→ どのマークも、ほかのマーク・文字から **36px 以上**離れる（`share.css` の `.share-btn`）。
- スマホ（40rem 以下）は 1 段に 7 個並べると 36px が取れないので、4 個＋3 個の 2 段（幅 228px）。
- ボタンに枠は付けない（枠も「ほかの要素」になるため）。ホバー・選択中はうすい灰の地（#f0f0f0）だけ。
- 余白の決まりとの照合（令和8年10月3日、390px と 1280px で計測。いちばん近いほかの要素までの距離。はてなを公式ボタンにする前の計測）：
  - Mastodon「全方向 36px 以上」：36px（満たす）
  - Facebook「ロゴの幅の 1/4（6px）」「ほかの要素からロゴの幅の半分（12px）以上」：36px（満たす）。最小 16px に対しマーク 24px
  - はてなブックマーク：公式ボタン（青い四角 24px）をそのまま置く。ほかのマークと同じく、四角の縁から となりのマーク・見出しまで 36px
  - X・LINE（ソーシャルプラグイン）・Misskey：数値の決まりなし（36px 空いている）

## 各社の出典と使い方の決まり

### X
- 出典：X ブランドツールキット https://about.x.com/ja/who-we-are/brand-toolkit → 「Xロゴ」のダウンロード https://about.x.com/content/dam/about-twitter/x/brand-toolkit/x-logo.zip
- 決まり：ページには「ロゴの使用方法に細心の注意を払っています」「使用によって X のブランドガイドライン中の商標ガイドライン・利用規約・X ルールに従うことに同意したものとみなす」とあるだけで、余白・最小サイズの数値は今のページに載っていない（英語ページの PDF は旧 Twitter のもの）。配られている色は黒と白だけ。→ 白地なので黒版、形を変えない、効果をつけない、を守る。
- 名前（aria-label・title）：X の用語は「ポスト」。「X でポスト」。

### LINE
- 出典：LINE Developers「デザインガイド」（LINE Social Plugins）https://developers.line.biz/ja/docs/line-social-plugins/resources/design-guide/ の「サンプル画像」日本語（https://developers.line.biz/media/line-social-plugins/ja/buttons_ja_v3.zip ）
- 決まり：「LINE Social Plugins 利用ガイドライン」https://developers.line.biz/ja/docs/line-social-plugins/general/guidelines/
  - ソーシャルプラグインボタンを置くときは**専用アイコン**を使う（代わりに当社指定のテキストでもよい）。専用アイコンを変更・改変しない。可読性を損なうデザインの上に置かない。LINE が公認しているような誤解を招かない。
  - カスタムアイコンのデザインガイド：緑 #06C755（ホバー #05B34D）または灰 #555555、アイコンと文字は白。→ 公式のサンプル画像（緑の角丸）をそのまま使う。ボタン地は白なので、アイコンの緑と白は崩れない。
  - LINE ブランドアイコンのガイドライン（https://line.me/ja/logo 、最小 PC 20px・モバイル 40px、アイソレーションあり）は「LINE」そのものを表すブランドアイコンの決まり。ソーシャルプラグインは別の規定（上の2つ）を見るよう同ページに書いてあり、ここではブランドアイコンは使っていない。
- 名前：ガイドの推奨テキストは「LINEで送る」（日本語）。

### Facebook（Meta）
- 出典：Meta Brand Resource Center「Facebook brand resources and guidelines」https://www.meta.com/brand/resources/facebook/logo/ の Logo pack（`Facebook-Brand-Asset-Pack.zip`、Primary Logo）。ダウンロードにはガイドラインと利用条件への同意（チェック）が前提。
- 決まり：
  - 主の色は Facebook Blue の円に白い「f」。白地では青のロゴを使う。色を変えない、3D・縁取り・影・効果をつけない、「f」だけを抜き出さない、ロゴは完全で改変しない。
  - 余白はロゴの幅の 1/4。ほかの要素からロゴの幅の半分以上離す。最小はデジタルで 16px 幅。
  - **ロゴの横に「Facebook」と書かない（ほかの語をロゴにつなげない）**。ワードマークをロゴの代わりに使わない。
- 名前：「Facebook でシェア」。ボタンに見える文字は置かないので「ロゴの横に Facebook と書かない」も満たす（title のツールチップはブラウザが出すもの）。

### はてなブックマーク（公式のボタンを使う。アイコン素材は置かない）
- 使うもの：はてなブックマークボタン https://b.hatena.ne.jp/guide/bbutton の作成フォームで「デザイン：basic」「ボタンのラベル：非表示」「ブックマーク数：非表示」「保存するURL：記事の URL」「Width・Height：24」を選んで出たコード。`seo.py` の `HATENA_BUTTON`（a 要素）と `HATENA_SCRIPT`（`https://b.st-hatena.com/js/bookmark_button.js`、1ページ1回）に、フォームが出したとおりに書いてある。記事ごとに変わるのは href の URL の部分だけ（フォームに URL を入れたときと同じ `https://b.hatena.ne.jp/entry/s/<ホスト>/<パス>` の形）。
- 動き：スクリプトが a を 24×24 の iframe（`b.hatena.ne.jp/entry/button/?url=…&layout=basic`、title「このエントリーをはてなブックマークに追加」）に置き換え、押すと新しいタブで `https://b.hatena.ne.jp/entry/panel/?url=<記事の URL>#bbutton`（追加画面）が開く。
- 押せる範囲：公式ボタンは 24px なので、置き場（li、48×48）の下に自前のリンク `.share-hatena-hit`（`seo.py` の `HATENA_HIT`）を敷き、公式ボタンと同じ追加画面（スクリプトの `makePanelURL` と同じ URL）を新しいタブで開く。公式ボタンはその上に重ねるだけで、中身・画像には手を加えない。このリンクは `aria-hidden`・`tabindex="-1"`（読み上げ・Tab は公式ボタンの側）。ホバーのときはほかのボタンと同じうすい灰の地。
- JS が動かないとき：公式コードの a（20px の画像）がそのまま残り、`share.css` で a を 48×48 に広げて上に重ねる。リンク先は公式コードどおり `/entry/s/…`（まだ誰もブックマークしていない記事だと、はてな側でサイトのエントリー一覧へ移る）。
- 見た目は 24px でほかのマークとそろえ、押せる範囲は 48×48 にしている（44px 以上）。
- 決まり：ボタンの利用には、はてなの利用規約（https://policies.hatena.ne.jp/rule ）とプライバシーポリシー（https://policies.hatena.ne.jp/privacypolicy-ja ）への同意が要る（作成ページの注記）。ボタンの中身（iframe）には CSS などで手を加えない。外部の読み込み先は `b.st-hatena.com`（スクリプト・CSS・画像）と `b.hatena.ne.jp`（ボタンの iframe）。
- 公式のボタンを使うので、ロゴの商用利用の問い合わせ（Hatena Brand Resources の「商用利用のガイドラインはフォームから問い合わせ」）は要らない、という判断（令和8年10月3日）。以前置いていたシンボルマークの素材（`hatena-bookmark.svg` と `originals/hatena-bookmark/`）は消した。

### Misskey
- 出典：Misskey Hub「アセット集」https://misskey-hub.net/ja/brand-assets/ の「アイコン フルカラー (PNG)」https://assets.misskey-hub.net/public/icon.png （同じファイルが GitHub misskey-dev/assets の `public/icon.png`）。`originals/misskey/icon-mono.svg` は同ページの「単色 (SVG)」。
- 決まり：**CC BY-SA 4.0**（https://creativecommons.org/licenses/by-sa/4.0/deed.ja ）で自由に使える。色・余白・最小サイズの決まりは書かれていない。→ 改変せずに使い、クレジット「Misskey のアイコン © syuilo and Misskey Project（CC BY-SA 4.0）」を共有ボタンの下に出す（ページの著作権表記「© syuilo and Misskey Project」による。JS が動かず Misskey のボタンが出ないときはクレジットも出さない）。
- 名前：Misskey の投稿は「ノート」。「Misskey でノート」。

### Mastodon
- 出典：Mastodon「Brand Toolkit」https://joinmastodon.org/branding の Mark only（紫）https://joinmastodon.org/logos/logo-purple.svg
- 決まり：
  - Brand Toolkit：ロゴは趣味よく使う。マークだけの版は「デザインの中で Mastodon のブランドがはっきりしているときだけ」、余白が取れないときに使う。余白は「少なくとも全方向 36px」。色 #6364FF ほか。
  - Trademark Policy https://joinmastodon.org/trademark ：マークを変更・改変しない。Mastodon GmbH が承認・保証したように見せない。語の「Mastodon」は "for" "compatible with" のような参照の言い回しで使える。
  - Mastodon 公式の共有ボタン作成ツール https://share.joinmastodon.org/ （ソース https://github.com/mastodon/share ）は、ロゴを使う設定にすると「Share on [ロゴ]」と「Mastodon」の語の代わりにロゴを置く（`role="img" aria-label="Mastodon"`）。
  - 36px の余白は上の「並べ方」のとおり満たしている。
- 名前：Mastodon の日本語 UI の用語は「投稿」。「Mastodon で投稿」。
