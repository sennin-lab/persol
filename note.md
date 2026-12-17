D1 のデータベースは、既存のものに対して **マイグレーションファイルを1回だけ** 適用します。今回の変更に必要なのは `0003_claim_code_auth_apps.sql` です。

## 手順

**1. 事前にバックアップを取る**

```bash
cd persol-api-main
npx wrangler d1 export persol-db --remote --output=backup-before-v3.sql
```

**2. 現在のバージョンを確認する**

`cards` テーブルに `pin_hash` 列があれば、0002（PIN・OAuth）まで適用済みです。

```bash
npx wrangler d1 execute persol-db --remote \
  --command "SELECT name FROM pragma_table_info('cards') WHERE name IN ('pin_hash','claim_hash');"
```

- `pin_hash` が無い場合：先に 0002 を適用してください。
  `npx wrangler d1 execute persol-db --remote --file=./migrations/0002_wallet_pin_oauth.sql`
- `pin_hash` のみ表示される場合：0002 は適用済みで、0003 に進めます。

**3. 0003 を適用する**

```bash
npx wrangler d1 execute persol-db --remote --file=./migrations/0003_claim_code_auth_apps.sql
```

**4. 結果を確認する**

```bash
npx wrangler d1 execute persol-db --remote \
  --command "SELECT name FROM pragma_table_info('cards') WHERE name IN ('claim_hash','claim_expires_at');"
npx wrangler d1 execute persol-db --remote \
  --command "SELECT name FROM pragma_table_info('oauth_clients') WHERE name='allowed_scopes';"
npx wrangler d1 execute persol-db --remote \
  --command "SELECT name FROM pragma_table_info('consents') WHERE name='verified_at';"
```

それぞれ1行ずつ返れば成功です。

## 注意点

- **同じファイルを2回流さないでください。** `ALTER TABLE ... ADD COLUMN` は再実行すると `duplicate column name` で失敗します。失敗しても既存データは壊れませんが、適用済みかどうかは上の確認手順で判断してください。
- **既存のデータは保たれます。** 既存の連携アプリは `allowed_scopes` が `card:read` になり、従来どおり使えます。既存の同意は `verified_at` が空のままです。
- **既存カードには登録コードがありません。** 利用者のウォレットに入っているカードはそのまま使えます。ウォレットから外したカードを戻すには、管理画面で「登録コードを再発行」してください。
- **新規インストールの場合：** 空のDBには `schema.sql` を流します（0003 の内容は含まれています）。既存DBに `schema.sql` を流すのは不可です。テーブルが既にあるため失敗します。
- **テストは本番DBで実行しないでください。** `scripts/e2e-test.mjs` はテスト用のユーザーやカードを作成します。
- **ローカルDBに適用する場合：** `--remote` を `--local` に置き換えてください（`npm run db:init:local` の対象と同じです）。

## 問題があった場合

手順1で取ったバックアップから戻せます。D1 は SQL ファイルとして復元できます（`npx wrangler d1 execute persol-db --remote --file=./backup-before-v3.sql`。既存テーブルとの衝突を避けるため、先に対象テーブルを空にするか、新しいDBに流して確認してください）。
