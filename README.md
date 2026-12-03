# task-app

プライベートと仕事のタスクを分けて管理できる、シンプルなタスク管理アプリです。
iPhone のホーム画面に追加してアプリのように使えます（PWA・オフライン対応）。

## 機能

- タスクの追加・編集・完了・削除
- 分類: **プライベート / 仕事**（タブで切り替え）
- 期限（期限切れは赤表示）と優先度（高・中・低）
- 自由タグ（例: 買い物, 会議）とタグでの絞り込み
- キーワード検索（タイトル・メモ・タグ）、状態・優先度での絞り込み、並び替え
- データはブラウザ（localStorage）に保存。サーバー不要

## iPhone で使う

1. Safari で https://ryot825.github.io/task-app/ を開く
2. 共有ボタン →「ホーム画面に追加」
3. ホーム画面のアイコンから起動すると全画面で動作し、オフラインでも使えます

> 注意: データはその端末のブラウザ内にだけ保存されます。ホーム画面のアプリと Safari のタブではデータが別々になります。
> また iOS では長期間使わないとブラウザのデータが消去される場合があります。

## 公開（GitHub Pages）

`main` ブランチに push すると GitHub Actions（`.github/workflows/deploy.yml`）でテスト・ビルドして自動公開します。
初回のみ、リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にしてください。

## 開発

```bash
npm install
npm run dev      # 開発サーバー (http://localhost:5173/task-app/)
npm test         # テスト
npm run build    # 本番ビルド (dist/)
npm run preview  # ビルド結果の確認 (PWA の動作確認はこちら)
```

技術スタック: React 18 / TypeScript / Vite / vite-plugin-pwa / Vitest
