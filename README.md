# ソロ版 修正済み一式（wh-cache-v140 案）

- `index.html` — マスター（可読版）に重大S1・S2＋中項目パッチを適用したもの。原本は `../solo-before/index.html`。
- `pwa/sw.js` — `CACHE_NAME="wh-cache-v140"`＋BGMキャッシュ分離（M5）。原本は `../solo-before/pwa/sw.js`。
- `pwa/manifest.json` — 変更なし（原本とハッシュ一致）。

## 配布前に必須の作業（未実施）

1. `pwa/index.html`（難読化済み納品物）はこのフォルダに含めていない。旧版（v139）のままでは修正が入らないため、修正済みマスター `index.html` から再難読化して `pwa/index.html` を作り直し、タイトル版数が `wh-cache-v140` になっていることを確認すること。
2. 立ち絵・BGM・アイコン等のバイナリアセットは変更がないため複製していない。配布時は既存 `pwa/` の `portraits/`・`bgm/`・アイコン・`trailer-title.png` をそのまま使うこと。
3. parity_test 全スイートを修正版に対して実行すること（コマンドは `../solo-changes.md` 参照）。
4. 公開・アップロードは未実施。実施前にユーザーの承認を取ること。
