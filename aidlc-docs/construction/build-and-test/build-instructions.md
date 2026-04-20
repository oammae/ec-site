# ビルド手順

## 前提条件
- **ビルドツール**: Docker Compose, Bundler (Ruby), npm (Node.js)
- **依存関係**: Docker, Docker Compose
- **環境変数**: docker-compose.yml で定義済み（変更不要）
- **システム要件**: Docker が動作する環境

## ビルド手順

### 1. コンテナ起動
```bash
docker compose up -d --build
```

### 2. データベースマイグレーション
```bash
docker compose exec backend bin/rails db:migrate
```

### 3. シードデータ投入（初回のみ）
```bash
docker compose exec backend bin/rails db:seed
```

### 4. ビルド成功の確認
- **Backend**: http://localhost:3000/up にアクセスして緑色の画面が表示される
- **Frontend**: http://localhost:5173 にアクセスして商品一覧が表示される
- **DB**: `docker compose exec backend bin/rails db:migrate:status` で全マイグレーションが `up` 状態

## フロントエンド本番ビルド（参考）
```bash
cd frontend
npm install
npm run build
```

## トラブルシューティング

### Backend が起動しない
- **原因**: gem のインストール不足
- **解決**: `docker compose up -d --build backend` で再ビルド

### マイグレーションエラー
- **原因**: DB が起動していない
- **解決**: `docker compose up -d db` で DB を先に起動し、ヘルスチェック完了後にマイグレーション実行

### Frontend が表示されない
- **原因**: npm install が完了していない
- **解決**: `docker compose logs frontend` でログを確認。コンテナ再起動で解決する場合が多い
