# Monitor Platform - Cursor セットアップ手順

## プロジェクト概要

プロフェッショナルなクラウドソーシング・案件マッチングプラットフォーム

**技術スタック**：
- フロントエンド: React 19 + TypeScript + Vite
- バックエンド: Express + tRPC
- データベース: MySQL（TiDB互換）
- スタイリング: Tailwind CSS 4
- 認証: OAuth（カスタマイズ可能）

---

## 1. 前提条件

以下をインストールしてください：
- Node.js 18以上
- pnpm（推奨）または npm
- MySQL 8.0以上（ローカル開発用）
- Cursor エディタ

---

## 2. プロジェクトのセットアップ

### 2.1 プロジェクトを開く

```bash
# Cursorでプロジェクトフォルダを開く
cursor /path/to/monitor-platform
```

### 2.2 依存関係のインストール

```bash
pnpm install
```

### 2.3 環境変数の設定

`.env`ファイルをプロジェクトルートに作成：

```env
# データベース接続
DATABASE_URL=mysql://user:password@localhost:3306/monitor_platform

# JWT認証
JWT_SECRET=your-secret-key-here-change-in-production

# OAuth設定（本番環境用に変更）
OAUTH_SERVER_URL=https://your-oauth-server.com
VITE_OAUTH_PORTAL_URL=https://your-oauth-portal.com
VITE_APP_ID=your-app-id

# オーナー情報
OWNER_OPEN_ID=your-owner-id
OWNER_NAME=Your Name

# その他の設定
NODE_ENV=development
PORT=3000
```

---

## 3. データベースのセットアップ

### 3.1 MySQLデータベースの作成

```sql
CREATE DATABASE monitor_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3.2 スキーマのマイグレーション

```bash
pnpm db:push
```

### 3.3 テストデータの投入（オプション）

```bash
pnpm exec tsx scripts/seed.mjs
```

---

## 4. 開発サーバーの起動

```bash
pnpm dev
```

ブラウザで `http://localhost:3000` を開いてください。

---

## 5. ビルドとデプロイ

### 5.1 本番ビルド

```bash
pnpm build
```

### 5.2 本番サーバーの起動

```bash
pnpm start
```

---

## 6. デプロイオプション

### Option A: Vercel（推奨）

1. Vercelアカウントを作成
2. プロジェクトをGitHubにプッシュ
3. Vercelで「New Project」→リポジトリを選択
4. 環境変数を設定
5. デプロイ

**必要な環境変数**：
- `DATABASE_URL`
- `JWT_SECRET`
- その他の環境変数

### Option B: Railway

1. Railwayアカウントを作成
2. 「New Project」→「Deploy from GitHub repo」
3. 環境変数を設定
4. MySQLデータベースを追加
5. デプロイ

### Option C: AWS/GCP/Azure

標準的なNode.jsアプリケーションとしてデプロイ可能です。

---

## 7. 認証システムのカスタマイズ

現在はManus OAuth認証を使用していますが、以下に変更可能：

### 7.1 Supabase認証に変更

```bash
pnpm add @supabase/supabase-js
```

`client/src/lib/supabase.ts`を作成：

```typescript
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.VITE_SUPABASE_ANON_KEY!
)
```

### 7.2 NextAuth.jsに変更

```bash
pnpm add next-auth
```

認証ロジックを`server/_core/auth.ts`で実装してください。

---

## 8. データベーススキーマ

主要なテーブル：

- `users` - ユーザー情報（プロフィール、地域、年齢、性別、職業、趣向）
- `offers` - 案件情報（タイトル、説明、報酬、ターゲット属性）
- `applications` - 応募情報（ユーザーID、案件ID、ステータス）
- `rewards` - 報酬履歴（ユーザーID、案件ID、金額）

詳細は`drizzle/schema.ts`を参照してください。

---

## 9. 主要な機能

### 実装済み機能

- ✅ ユーザー認証・登録
- ✅ プロフィール管理（地域、年齢、性別、職業、趣向）
- ✅ 案件一覧・詳細表示
- ✅ レコメンデーション機能（ユーザー属性マッチング）
- ✅ 案件応募システム
- ✅ 応募管理（承認・却下）
- ✅ 報酬管理・履歴表示
- ✅ 管理者ダッシュボード
- ✅ レスポンシブデザイン

### 今後の拡張候補

- [ ] 2段階認証（2FA）
- [ ] カテゴリフィルタリング
- [ ] 通知機能
- [ ] メッセージ機能
- [ ] 決済システム統合（Stripe等）

---

## 10. トラブルシューティング

### データベース接続エラー

```bash
# MySQLが起動しているか確認
mysql -u root -p

# データベースが存在するか確認
SHOW DATABASES;
```

### ポート競合エラー

```bash
# ポート3000を使用しているプロセスを確認
lsof -i :3000

# プロセスを終了
kill -9 <PID>
```

### ビルドエラー

```bash
# node_modulesを削除して再インストール
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

---

## 11. サポート

質問や問題がある場合は、以下を確認してください：

- `drizzle/schema.ts` - データベーススキーマ
- `server/routers.ts` - バックエンドAPI
- `client/src/App.tsx` - ルーティング設定
- `client/src/pages/` - 各ページコンポーネント

---

## 12. ライセンス

MIT License

---

**重要な注意事項**：

1. **環境変数を必ず設定してください**（特に`DATABASE_URL`と`JWT_SECRET`）
2. **本番環境では必ず強力なJWT_SECRETを使用してください**
3. **データベースのバックアップを定期的に取ってください**
4. **認証システムを本番環境用に適切に設定してください**

---

**開発を始める準備ができました！**

何か問題があれば、このドキュメントを参照するか、プロジェクトのコードを確認してください。
