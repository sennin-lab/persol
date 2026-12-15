# Persol (TypeScript + React)

アクセス許可証（デジタルカード）の登録・本人認証を行うWebアプリです。

## 起動

```bash
npm install
npm run dev      # 開発サーバー
npm run build    # 型チェック＋ビルド（dist/ に出力）
npm run preview  # ビルド結果の確認
```

## ディレクトリ構成

```
src/
├─ main.tsx              エントリ（Store / Router の登録）
├─ App.tsx               ルーティング
├─ pages/                画面単位（Home / Register / Auth / Settings / Account）
├─ components/
│  ├─ layout/            AppLayout / AppHeader / BrandMenu / BottomNav
│  ├─ common/            Snackbar / Switch / PageHeader
│  ├─ card/              AccessCard / CardQR / CardListItem / CardPickerSheet
│  ├─ pin/               PinPad（PIN入力の表示とキーパッド）
│  └─ register/          ScanStep / PinSetupStep / PresetQrList
├─ store/                reducer と Context（状態管理）
├─ middleware/           dispatch の横取り処理（効果音・振動・設定保存・ログ）
├─ hooks/                useCardTilt / useQrScanner / useGyroSync など
├─ lib/                  純粋なロジックと外部APIの薄いラッパー
├─ types/                型定義
├─ constants/            定数（PIN桁数・カード寸法・初期設定など）
└─ styles/index.css      Tailwind と M3 風の独自スタイル
```

## 状態管理とミドルウェア

`dispatch` は `src/middleware/` の関数を順に通ってから reducer に届きます。
- `feedbackMiddleware`：`feedback/play` を効果音・振動に変換（reducer には渡さない）
- `persistMiddleware`：設定変更を localStorage に保存
- `loggerMiddleware`：開発時のみ action をコンソール出力

新しい副作用はミドルウェアを1つ追加し、`middleware/index.ts` に登録してください。
