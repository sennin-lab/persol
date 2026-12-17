
### カードの登録（登録コード）

カードの登録は QR 読み取りではなく、**登録コード**で行います（v3）。

- 管理画面でカードを発行すると、登録コード（`CLM-XXXX-XXXX-XXXX-XXXX`）と登録URLが表示されます。メールや外部アプリで利用者へ送ってください（「メールで送る」ボタンあり）。
- 利用者は、登録画面にコードを入力するか、届いた登録URLを開くと、自動で登録されます。
- 登録URLを作るため、管理画面の `.env` に `VITE_USER_APP_URL`（この利用者画面の URL）を設定してください。

### 外部連携（OAuth 2.0）のデモ

`persol-user` の「設定 → ベータ版機能を許可 → 外部連携を体験」は、管理画面（連携アプリ）で登録したアプリで動きます。
ビルド時に `VITE_OAUTH_DEMO_CLIENT_ID`（登録した client_id）と、戻り先 `https://<ユーザー画面のURL>/oauth/callback` を設定してください。

連携の種類は2つです。
- `card:read`：カード情報を読み取る
- `card:auth`：カードの PIN で本人確認し、その結果を連携アプリに渡す（同意の前に PIN 入力が必要）

### 依存関係の掃除（v3）

QR 読み取りを外したため、不要になった `@zxing/library` は次のコマンドで外せます（`package.json` と `package-lock.json` が同時に更新されます）。
```bash
cd persol-user && npm uninstall @zxing/library
```
