# Cannes Fieldnotes 27

ヤングライオンズのメディア部門に向けた作品研究・練習用の静的サイトです。

[ホーム](https://ayaka1933-glitch.github.io/cannes-fieldnotes-27/) · [練習カレンダー](https://ayaka1933-glitch.github.io/cannes-fieldnotes-27/roadmap.html#calendar) · [本戦課題](https://ayaka1933-glitch.github.io/cannes-fieldnotes-27/world-archive.html) · [Media Lions](https://ayaka1933-glitch.github.io/cannes-fieldnotes-27/media-lions.html)

## 更新と公開

1. `docs/` の中の HTML・CSS・JavaScript・画像などを編集します。トップページは `docs/index.html` です。
2. 変更を `main` にプッシュするか、プルリクエストをマージします。
3. GitHub Pages が自動で公開します。進捗は [Actions](https://github.com/ayaka1933-glitch/cannes-fieldnotes-27/actions) で確認できます。

初回のみ [Settings → Pages](https://github.com/ayaka1933-glitch/cannes-fieldnotes-27/settings/pages) で「Deploy from a branch」を選び、`main` の `/docs` を指定して保存します。ビルドは不要です。ファイルの相対リンクはプロジェクトのサブパスを維持してください。

Notion や ChatGPT Sites での編集は GitHub に同期されません。別の場所で更新した場合も、公開するファイルをこのリポジトリの `docs/` に反映してください。

## 手元での確認

```sh
python3 -m http.server 3000 --directory docs
```

ブラウザで http://localhost:3000/ を開きます。
