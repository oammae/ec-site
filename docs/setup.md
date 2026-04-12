# 環境構築手順

## 前提

- Docker Desktop がインストール済み
- git がインストール済み

## プロジェクト作成

```bash
mkdir -p ~/dev/ymfj3tos/ec-site/{frontend,backend}
cd ~/dev/ymfj3tos/ec-site
git init
```

## Backend (Rails API)

### セットアップ用 Dockerfile を作成

Ruby + Rails をインストールした一時的なイメージを作り、`rails new` を実行する。

```dockerfile
# Dockerfile.setup（一時的に使うだけ。生成後は削除）
FROM ruby:3.4.1-slim

RUN apt-get update -qq && \
    apt-get install --no-install-recommends -y build-essential libpq-dev libyaml-dev git curl && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app
RUN gem install rails -v '~> 8.1'
CMD ["bash"]
```

### Rails アプリを生成

```bash
docker build -f Dockerfile.setup -t ec-site-setup .
docker run --rm -v "$(pwd)/backend:/app" ec-site-setup \
  rails new . --api --database=postgresql --skip-action-mailbox --skip-action-cable --skip-test --skip-jbuilder --skip-kamal --skip-thruster --name=ec_site
```

主なオプション:
- `--api` — API モード（ビューなし、JSON のみ返す）
- `--database=postgresql` — DB に PostgreSQL を使用
- `--skip-action-cable` — WebSocket 不要なのでスキップ
- `--skip-test` — テストフレームワークはあとで選ぶ
- `--name=ec_site` — アプリ名

生成後、`backend/.git` が自動作成されるので削除:
```bash
rm -rf backend/.git
```

### Backend 用 Dockerfile

```dockerfile
# backend/Dockerfile
FROM ruby:3.4.1-slim

RUN apt-get update -qq && \
    apt-get install --no-install-recommends -y build-essential libpq-dev libyaml-dev curl && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /rails
COPY Gemfile Gemfile.lock ./
RUN bundle install
COPY . .

EXPOSE 3000
CMD ["bin/rails", "server", "-b", "0.0.0.0"]
```

### database.yml の修正

環境変数から接続情報を読むように `config/database.yml` の default セクションを修正:

```yaml
default: &default
  adapter: postgresql
  encoding: unicode
  max_connections: <%= ENV.fetch("RAILS_MAX_THREADS") { 5 } %>
  host: <%= ENV.fetch("DATABASE_HOST", "localhost") %>
  username: <%= ENV.fetch("DATABASE_USERNAME", "postgres") %>
  password: <%= ENV.fetch("DATABASE_PASSWORD", "password") %>
```

## Frontend (React + TypeScript)

### React アプリを生成

```bash
docker run --rm -v "$(pwd)/frontend:/app" -w /app node:22-slim \
  npx -y create-vite@latest . -- --template react-ts
```

- Vite — 高速なビルドツール
- `react-ts` テンプレート — React + TypeScript

## Docker Compose

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: password
      POSTGRES_DB: ec_site_development
    volumes:
      - db-data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 3

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    depends_on:
      db:
        condition: service_healthy
    environment:
      DATABASE_HOST: db
      DATABASE_USERNAME: postgres
      DATABASE_PASSWORD: password
      RAILS_ENV: development
    volumes:
      - ./backend:/rails

  frontend:
    image: node:22-slim
    working_dir: /app
    ports:
      - "5173:5173"
    volumes:
      - ./frontend:/app
    command: sh -c "npm install && npm run dev -- --host 0.0.0.0"

volumes:
  db-data:
```

## 起動

```bash
# ビルド & 起動
docker compose up -d

# DB 作成
docker compose exec backend bin/rails db:create

# 確認
curl http://localhost:3000/up    # Rails ヘルスチェック
curl http://localhost:5173       # React 開発サーバー
```

## よく使うコマンド

```bash
# 全サービス起動
docker compose up -d

# 全サービス停止
docker compose down

# Rails コンソール
docker compose exec backend bin/rails console

# Rails マイグレーション
docker compose exec backend bin/rails db:migrate

# Rails モデル生成
docker compose exec backend bin/rails generate model Product name:string price:integer

# ログ確認
docker compose logs -f backend
docker compose logs -f frontend

# npm パッケージ追加（frontend）
docker compose exec frontend npm install <パッケージ名>

# gem 追加後（backend）
docker compose exec backend bundle install
# または backend を再ビルド
docker compose build backend
```
