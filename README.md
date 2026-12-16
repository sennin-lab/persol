# persol フロントエンド（2アプリ）

| アプリ | 対象 | 認証 | 主な機能 |
|---|---|---|---|
| `persol-admin` | 管理者 | 管理者ID＋パスワード（sessionStorage） | 認証キー発行・デザイン作成/編集・ユーザー停止・カード発行（QR表示）・発行済みカードの一時停止/失効・QR検証 |
| `persol-user` | ユーザー | ユーザーID＋パスワード＋認証キー（登録時）（localStorage） | 新規登録・ログイン・発行されたカードの表示（QR付き） |

両アプリとも API は Apps Script（`VITE_PERSOL_PROXY_URL`）経由で呼びます。秘密鍵はフロントに含めません。

## セットアップ

```bash
cd persol-admin   # または persol-user
cp .env.example .env.local   # VITE_PERSOL_PROXY_URL に Apps Script の /exec URL を設定
npm install
npm run dev       # 開発サーバー
npm run build     # 型チェック + ビルド（dist/）
```

## デプロイ（Render）

Render の「Static Site」として、それぞれを別サービスで作成します。

- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Environment: `VITE_PERSOL_PROXY_URL` を設定
- 単一ページアプリのため、Redirects/Rewrites に `/*` → `/index.html`（Rewrite）を追加してください

## 注意

- `persol-admin` の認証トークンは sessionStorage に保存されます（タブを閉じるとログアウト）。
- `persol-user` のトークンは localStorage に保存されます（端末に残る）。共有端末では注意してください。
- 401 が返ったときは自動でトークンを消し、再ログインが必要になります。
- 既存の persol（PIN 付き・端末内カード）のUIは、このアカウント方式とは別物です。既存の見た目（Liquid Glass 等）を移植する場合は次の段階で対応します。

---

## v2：サーバー接続版

- `persol-user/`：Persolの画面（デザイン・機能・Liquid Glass・オフライン対応）を、APIサーバーに接続した版です。カードは管理者が登録したHTMLデザインで表示します。
- `persol-admin/`：デザインをHTMLで登録・プレビューできるようにした管理画面です。
- `persol-api`（別リポジトリ）：PIN・本人認証・ウォレット・外部連携・管理者機能を含む API サーバーです。

ユーザー画面のビルドには `VITE_PERSOL_PROXY_URL`（Apps Script の `/exec`）が必要です（`persol-user/.env.example` を参照）。
