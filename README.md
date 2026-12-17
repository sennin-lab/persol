
### 外部連携（OAuth 2.0）のデモ

`persol-user` の「設定 → ベータ版機能を許可 → 外部連携を体験」は、管理画面（連携アプリ）で登録したアプリで動きます。
ビルド時に `VITE_OAUTH_DEMO_CLIENT_ID`（登録した client_id）と、戻り先 `https://<ユーザー画面のURL>/oauth/callback` を設定してください。
