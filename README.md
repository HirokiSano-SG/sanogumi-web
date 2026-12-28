# 株式会社佐野組 — 会社サイト（私家の源）

ここ（`HirokiSano-SG/sanogumi` の `web/`）が会社ホームページの**正本**です。社内レビュー用。公開しません。

`www.sanogumi.biz` と公開リポジトリ `HirokiSano-SG/sanogumi-web` は**出すときだけ**の器です。発注者が「出せ」と言うまで写さない。公開リポジトリへ push も PR も出さない。

ビルド手順はありません。静的な HTML / CSS / JS です。`CNAME` は置きません（この私家の木を生きたドメインに指させない）。

ローカル確認は同一オリジンの静的サーバで行ってください。`file://` では JSON を読めません。

```bash
cd web
python3 -m http.server
```

文面・運用のノウハウ（ブログ／お知らせ／電子公告の切り分け、外向けの口）は社内紙 `kogyo/shiryo/web_blog_news_knowhow.md`。題目は `kogyo/shiryo/blog_daimoku.md`。電子公告の年次は `kogyo/shiryo/denshi-koukoku.md`。

## 構成

| パス | 役割 |
| --- | --- |
| `index.html` | トップ。切り替わるバナー・お知らせ・作品のサムネ・社風・電子公告（法定）。見た目は `assets/css/home.css`、バナーの動きは `assets/js/home-carousel.js`、スクロールで出す動きとカードの傾きは `assets/js/home-motion.js`（動きを減らす設定のときと JS が動かないときは、最初から全部見せる） |
| `news/` | お知らせ（お客向け。電子公告と別） |
| `events/` | イベント出展の一覧。個別は `events/<slug>/`。主催イベントは回ごとに `events/kansai-indie-shiyukai-<回>/`（ハブ）と、その下の `visit/`（来場者）・`exhibit/`（出展者）。告知記事 `/news/indie-expo-20260925/` はお知らせとして残す |
| `blog/` | ブログ記事 |
| `works/` | 作品一覧・詳細 |
| `creators/` | 所属クリエイター一覧・詳細 |
| `privacy/` | プライバシー |
| `security/` | 情報セキュリティ基本方針 |
| `publishing/` | パブリッシングのご相談。日本語は手書き。英・繁・簡は `build.py`（`PAGES` に入っている） |
| `publishing/ironwake/` | IRONWAKE（Enunion Team）の作品ページ。佐野組は日本・アジア マーケティングパートナー（「パブリッシャー」とは書かない）。サイト共通の型にはめず、作品の世界観で作り込む。見た目と動きは `assets/publishing/ironwake/`（CSS・JS・画像・書体）に置き、このページからだけ読む。日本語は手書き、英・繁・簡は `build.py`（英語は手訳で、自動翻訳の注記を出さない。韓国語版は作らない）。素材は開発元のプレスキットだけを使う。公開の前に開発元に見せて確認をもらう |
| `assets/publishing/<作品>/` | マーケティングパートナーとして預かる作品ごとの CSS・JS・画像・書体。作品ごとにフォルダを分け、ほかのページから読まない。入口のカードの見た目は `assets/css/publishing.css` |
| `card/` | 名刺QR（嗚呼タマ・佐野弘樹）。日本語のみ。`seo.py` が noindex にし、sitemap に入れない |
| `form3/` | 租税条約に関する届出書（様式3）。翻訳者が画面で記入して PDF を作るか、手元の PDF を提出する。日本語の1ページに韓国語と英語の文も載せる。`seo.py` が noindex にし、sitemap に入れない。ナビには出さない。`build.py` の訳ページには入れない。提出先の URL は `form3/config.js`。用紙・書体・pdf-lib は `form3/` 配下。受け取る処理の正本は `tools/form3-upload/`（公開側へは写さない） |
| `careers/` | 採用の一覧。個別の募集本文は日付付きのパス |
| `careers/dev-intern-20260922/` | ゲーム開発メンバー募集（レベニューシェア・業務委託）。URL は旧名のまま |
| `careers/intern/` | 学生インターン・アルバイト（雇用・時給。締切中） |
| `works.json` | 作品の正本（使うページがあるとき） |
| `assets/data/topics.json` | トップ「お知らせ」帯の生成結果（手で直さない）。正本は各お知らせ記事。サムネの元絵は `assets/img/topics/`（`generate.py` で 1200×630 を再生成） |
| `assets/data/blog-popular.json` | ブログ「人気の記事」の正本（slug を上から順に）。`tools/analytics/ga4_popular.py` が GA4 の閲覧数から毎週作り直す（GitHub Actions `blog-popular`。鍵の設定は `tools/analytics/README.md`）。手で直しても次の実行で上書きされる。直したら `seo.py` を流す |
| `assets/data/blog-views.json` | 記事ごとの閲覧数（GA4）。同じスクリプトが作る。`seo.py` が記事と一覧の日付の横に「閲覧 1,234（28日）」と出す。無ければ何も出ない |
| `creators.json` | 所属クリエイターの正本 |
| `assets/css/site.css` | 共通の見た目 |
| `assets/css/blog.css` | ブログ |
| `assets/css/news.css` | お知らせ |
| `assets/css/creators.css` | 所属クリエイター |
| `assets/css/card.css` | 名刺 |
| `assets/js/` | 一覧フィルタ等 |
| `assets/logo/` | 丸はアイコン、漢字は常用 |
| `en/` `zh-hant/` `zh-hans/` `ko/` | 自動翻訳ページ（生成物。手で直さない。`tools/web-i18n/` で作る。韓国語は入口4ページだけ） |
| `assets/img/share/` | ブログ記事とお知らせの共有ボタンのアイコン（各社の公式素材。出典・決まりは中の README.md、元ファイルは originals/。originals/ と README.md は公開側へ写さなくてよい） |
| `assets/css/i18n.css` | 言語の切り替え・自動翻訳の注記・中国語フォント |
| `sitemap.xml` `robots.txt` `404.html` `blog/feed.xml` | `seo.py` が書き出す |
| `pagefind/` | ブログ一覧の検索索引（Pagefind。静的ファイル、外部への通信なし）。`tools/web-i18n/pagefind.py` が記事から作る。手で直さない。公開側へも `pagefind/` ごと写す |

ナビは日本語（会社概要／お問い合わせ／作品／所属クリエイター／ブログ／お知らせ／イベント出展／パブリッシング／採用）。公告・プライバシー・情報セキュリティはフッター。電子公告はトップ `#notice`（末尾）に残し、会社概要（/company/）の表に公告方法の行を置く。会社ニュースは `/news/`。採用のナビは `/careers/`（一覧）。今回の募集本文は `/careers/dev-intern-20260922/`。ブログとお知らせの索引は各 `index.html`。ブログの RSS は `blog/feed.xml`（`seo.py` が記事から書き出す。全ページの head から `link rel="alternate"` で指し、ブログ一覧にリンクがある）。ブログ記事とお知らせ（`news/<slug>/index.html` と、その下の exhibit / visit / terms など）の末尾の共有ボタン（X・LINE・Facebook・はてなブックマーク・Misskey・Mastodon・リンクをコピー）も `seo.py` が入れる。記事を足したら `python3 tools/web-i18n/seo.py web` を流し、ブログ記事なら続けて `python3 tools/web-i18n/pagefind.py web` で検索索引（`pagefind/`）を作り直す（Node.js が要る）。お知らせ一覧（`news/index.html`）の共有ボタンは入れない。同じ `seo.py` が、お知らせの新着カードと一覧も記事から作り直す（下の「お知らせを足すとき」）。

## 多言語（自動翻訳）

固定ページだけを英語（米国）・繁体字・簡体字に自動翻訳しています。お知らせ・ブログ・名刺の本文は日本語のみです。トップの新着カードの見出しだけ、記事の `news-meta` に訳を書けます。日本語の固定ページを直したら、`python3 tools/web-i18n/build.py web` を実行して訳ページも作り直してください（詳しくは `tools/web-i18n/README.md`）。`build.py` は最後に `seo.py` を呼ぶので、新着カードもいっしょに作り直されます。

## お知らせを足すとき

正本は `news/<slug>/index.html` の1か所です。見出しは `h1`、日付は「掲載」の `<time>`（令和の表記も、そこに書いた文字）、記事の OGP は `assets/og/news/<slug>.png` で、`python3 tools/ogp/news_ogp.py --slug <slug>` で作ります（作り方は `tools/ogp/news.json`、詳しくは `tools/ogp/README.md`）。カードの絵は、`seo.py` の `TOPICS_OG` に行があればそれ、無ければ記事の OGP です。同じ絵の WebP があればそちらを使います（OGP の meta は PNG のまま）。分類と、英語・繁体字・簡体字・韓国語の見出しは、記事の `<!-- news-meta -->` に書きます。4言語とも必ず書きます（訳か OGP が欠けると GitHub Actions「News cards」が止まります）。

```html
<!-- news-meta
{
  "category": "work",
  "imageAlt": "画像の説明",
  "titles": {
    "en": "English title",
    "zh-hant": "繁體中文の見出し",
    "zh-hans": "简体中文の見出し",
    "ko": "한국어 제목"
  }
}
-->
```

`category` は `work`（作品）・`event`（イベント）・`company`（会社）・`recruit`（採用）です。

書き足したら、次のどちらかを実行します。新着（日付の新しい順に4件。日本語・英語・繁体字・簡体字・韓国語のトップと、お知らせ一覧の新着）と、お知らせ一覧、`assets/data/topics.json` が同じ記事から作り直されます。

```bash
python3 tools/web-i18n/news_cards.py web
# 検索用の head も直すときは、こちら（中で news_cards.py を呼ぶ）
python3 tools/web-i18n/seo.py web
```

時限公開（`web-releases/`）で、まだ公開していない記事（下書き・取消・指定時刻の前）は新着に出ません。公開時刻を過ぎた予約を公開側へ足すのは、これまでどおり `tools/web/` の時限公開です。

生成結果を手で直すと、次の実行で上書きされます。GitHub Actions「News cards」が、生成結果の古さを見ます。手元で確かめるときは `python3 tools/web-i18n/news_cards.py web --check` です。

## トップのバナーと作品のサムネ

- バナーは `index.html` の `.hero-carousel` に手で書きます。1枚が1つの `<li class="hero-slide">` で、リンク・絵・種類・題名を持ちます。送りの帯（`.hero-dot`）も同じ数だけ同じ順に並べます。
- 韓国語版に出さないスライド（採用）は、`li` と帯の `button` の両方に `data-ja-only` を付けます。`build.py` の `ko_prepare` が外します。
- 6秒ごとに切り替わります。動きを減らす設定のときは自動で切り替えません。JS が動かないときは1枚目だけが出ます。
- 絵はリポにある素材だけを使います。生成AIの画像は使いません。素材の無いスライドは紙の地と社章で組みます（`.hero-slide-paper`）。
- 作品のサムネは `works.json` の `"home": true` の作品から作ります。手で直しません。`works.json` を直したら `python3 tools/web-i18n/build.py web` を流します（中で `seo.py` が `works_cards.py` を呼びます）。手元で確かめるときは `python3 tools/web-i18n/works_cards.py web --check` です。古いと GitHub Actions「News cards」が止まります。

## ロゴ

使い分け。印の形は変えない。新しい社章は描かない。ヘッダーに丸と漢字を並べない。

| ファイル | 用途 |
| --- | --- |
| `assets/logo/s-logo-mark.svg` | **アイコン**（favicon / タブ）。ニムラさん SNS 白地の円マーク（社名なし）。検索結果用の PNG と `favicon.ico`、ホーム画面用の `apple-touch-icon.png` もこの形から書き出す |
| `assets/logo/kanji-logo.svg` | **常用**（ヘッダー）。漢字ロゴ。枠はデザインのまま残す |
| `assets/logo/kanji-logo-left.svg` | 左寄り spare。ページからは参照しない |
| `assets/logo/s-logo-color.svg` | 原本カラー。ページからは参照しない |

正本は rin-sano の Google Drive。切り取らない（`object-fit: contain`）。

## イベント一覧

複数日の催しは、カードに開始日 `data-date` と終了日 `data-end-date` を書く。1日だけの催しは `data-date` だけでよい。終了日は、ページに書いてある日だけ足す。

終わった催しは、ページを開いたときに自動で「過去のイベント」へ移る（`assets/js/events-timeline.js`。日付は日本時間）。カードは新しい順。年月の案内に、その月が無ければ見出しを足す。上部の出展スケジュールは、終了日が今日より後の予定が無いときだけ、最後に「To Be Continued...」のカードを1枚出す。今日より後の予定を足すと、そのカードは出なくなる。

公開の前に次を実行し、HTML 側も同じ並びにそろえる。2回目は変化しない。

```bash
python3 tools/events/sort_past.py
```

## サイトのアイコン

検索結果とブラウザのタブ用。元は `assets/logo/s-logo-mark.svg` で、形は変えない。地はサイトの紙色（`#ffffff`）。

- `favicon.ico`（16、32、48 を1つにまとめたもの）
- `assets/logo/favicon-48.png`、`favicon-96.png`、`favicon-192.png`
- `assets/logo/apple-touch-icon.png`（180。地は白で、透過にしない）

各ページの先頭から、これまでの印とあわせて指す。`robots.txt` は全体を許可しているので、アイコンは検索に渡る。

作り直し:

```bash
python3 tools/web/make_favicon.py
```

要るものは rsvg-convert（librsvg）と Pillow。

## 出し方（短く）

1. 正本 `web/` を直す（このリポジトリ）。訳ページ・sitemap・RSS・`pagefind/`・新着カードなどの生成物も、ここで作り直してコミットする
2. ローカルで静的サーバ確認。PR を main にマージする
3. 城主の「出せ」のあと、公開リポ `sanogumi-web` を正本 main の `web/` で**丸ごと置き換える**（`web/` プレフィックスを外す）。公開側にしか無いファイルは消える。ファイルを選んで写す部分パッチはしない
4. 写すのは `tools/web/publish_to_sanogumi_web.py`（gh の Git Data API。クローンしない）か、GitHub Actions「Publish website (full copy)」の手動実行。どちらも先に dry-run で、足す・変わる・消えるファイルの一覧を見る

```bash
python3 tools/web/publish_to_sanogumi_web.py --dry-run                 # 一覧だけ
python3 tools/web/publish_to_sanogumi_web.py --branch publish/<名前>   # 公開側にブランチを作り、PR で見てからマージ
python3 tools/web/publish_to_sanogumi_web.py                           # 公開側 main を直接更新（main が変わった時点で公開）
```

- 公開側 `main` は GitHub Pages（`www.sanogumi.biz`）の元。PR のマージも直接の更新も、その時点で公開になる
- 写すのは、正本の `origin/main` と `web/`・`web-releases/` が同じときだけ（未マージの変更は写さない）
- 写さないもの（除外リスト。スクリプトの `EXCLUDE_*`）: `web/README.md`、`assets/img/share/README.md`、`assets/img/share/originals/`。拡張子でまとめて外さない（`blog/press-20260831/` の記事が CSV を配っているので、`.csv` も写す）
- 写すページの `href` / `src` が除外リストのファイルを指していたら、スクリプトは dry-run でも止まる。公開してはいけないファイルは、個別のパスで除外リストに足し、ページからのリンクも外す
- 公開側にだけ置くもの（`KEEP_PUBLIC`。正本には置かない）: `CNAME`、`.nojekyll`。全コピーでも公開側のものを残す
- 公開するときにビルドはしない。正本にコミットされた生成物をそのまま写す。生成物を作り直すのは手順 1
- 時限公開（`tools/web/TIMED_RELEASE.md`）は別の経路で、承認済みで時刻を過ぎた予約だけを公開側へ足す（消さない）。全コピーのときも、時刻を過ぎた承認済みの予約は残す

## 枚方の来場者LP・ぱずホロ（2026-10-05 公開）

- `/events/kansai-indie-shiyukai-1/visit/`（一般来場者向けLP。2026-10-16 に `/news/indie-expo-20260925/visit/` から移した）と `/works/pazuholo/`（ぱずホロの作品ページ）。日本語のみ。どちらも `build.py` の `PAGES` に入っていない。
- 来場者LPの8作品は同じ大きさ・同じ書式で、並びは五十音順。佐野組の作品だけを目立たせない（城主の決まり）。他社作品のリンクはストア（Steam・unityroom）、佐野組の3作品は sanogumi.biz の作品ページ。
- ぱずホロは、出すところすべてに「『ぱずホロ』は非公式の二次創作作品です」を付ける（トップ・作品一覧は works.json の `blurb`）。© COVER Corp. は書かない。フッターは「© 2026 株式会社佐野組」だけ。販売・価格は載せない。「holo Indie タイトル」「ホロライブプロダクション作品」と誤認される書き方をしない。
- 残っている TODO（ページからは印を外した）
  - ハブ・来場者LP・出展者募集・出展規約の og:image は `assets/og/events/kansai-indie-shiyukai-1.png`（`tools/ogp/make_event_ogp.py`）／ジャンル名の作者確認（チラシ v2 と同じ表記）
  - ぱずホロ: 対応機種・発売時期（holo Indie の審査結果しだい）／クレジット表記／DREAMSCAPE5（10/24）を載せるか／英・繁・簡のページ

## 主催イベントの URL（2026-10-16）

- `/events/kansai-indie-shiyukai-1/`（第1回のハブ）、`visit/`、`exhibit/`、`exhibitor/`（出展者のみなさまへ。公開ページ。Wi-Fiなどは載せない）。次の回は `-2`。催し名から「inひらかた」が外れても URL は変えない
- 旧 `/news/indie-expo-20260925/visit/`・`exhibit/`・`terms/` は転送ページ（meta refresh＋canonical＋`location.replace`、noindex。チラシ・メールで配った URL）。`seo.py` は転送ページを触らず sitemap にも入れない
- 出展規約も `/events/kansai-indie-shiyukai-1/terms/` へ移した（旧 `/news/indie-expo-20260925/terms/` は転送ページ）
- seo.py の `HOSTED_EVENT` で、これらのページにも共有ボタンを付ける

## 出さないもの

- 公開リポジトリへの勝手な PR
- 生きたドメインをこの私家の木へ向ける `CNAME`
- 案件（Siro）の名簿・席への追記
- 社内紙（`kogyo/shiryo/`）の本番への写し
