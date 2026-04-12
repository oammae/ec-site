# 別 PC でのセットアップ手順

## 前提ツール

- Docker Desktop
- git
- mise (https://mise.jdx.dev/)
- gh CLI (`brew install gh`)
- AWS CLI v2

## 1. リポジトリのクローン

```bash
# SSH config に github-oammae が設定されていること
git clone git@github-oammae:oammae/ec-site.git ~/dev/oammae/ec-site
cd ~/dev/oammae/ec-site
```

## 2. mise で言語をインストール

```bash
mise install
# .mise.toml に基づいて Ruby 3.4.1 + Node 22 が自動インストールされる
```

## 3. AWS 認証設定

`~/.aws/config` に `demo-stg` プロファイルを設定する。
`.mise.toml` の `AWS_PROFILE = "demo-stg"` で自動的に使われる。

## 4. SSH キー

`~/.ssh/id_ed25519_oammae` を配置し、`~/.ssh/config` に以下を追加：

```
Host github-oammae
    HostName github.com
    User git
    IdentityFile ~/.ssh/id_ed25519_oammae
```

## 5. gh CLI 認証

```bash
gh auth login --hostname github.com --git-protocol ssh
# ブラウザで oammae アカウントでログイン
```

## 6. master.key の配置

`backend/config/master.key` は git に含まれないため、手動で配置が必要。

取得方法（いずれか）：
- 前の PC から安全な方法でコピー
- SSM から取得：
  ```bash
  aws ssm get-parameter \
    --name "/ec-site-demo/production/RAILS_MASTER_KEY" \
    --with-decryption \
    --query 'Parameter.Value' \
    --output text > backend/config/master.key
  ```

## 7. ローカル開発環境の起動

```bash
# Docker Compose で起動
docker compose up -d

# DB 作成 & マイグレーション
docker compose exec backend bin/rails db:create
docker compose exec backend bin/rails db:migrate
docker compose exec backend bin/rails db:seed

# 確認
curl http://localhost:3000/up    # Backend
curl http://localhost:5173       # Frontend
```

## 8. CDK（インフラ操作が必要な場合）

```bash
cd infra
npm install
cdk synth   # テンプレート生成確認
cdk deploy  # デプロイ
```

## 9. ECR へのイメージ push（デプロイが必要な場合）

```bash
# ECR ログイン
aws ecr get-login-password --region ap-northeast-1 | \
  docker login --username AWS --password-stdin 539247479137.dkr.ecr.ap-northeast-1.amazonaws.com

# Backend
cd backend
docker build -f Dockerfile.prod -t ec-site-backend .
docker tag ec-site-backend:latest 539247479137.dkr.ecr.ap-northeast-1.amazonaws.com/ec-site-demo-backend:latest
docker push 539247479137.dkr.ecr.ap-northeast-1.amazonaws.com/ec-site-demo-backend:latest

# Frontend
cd ../frontend
docker build -t ec-site-frontend .
docker tag ec-site-frontend:latest 539247479137.dkr.ecr.ap-northeast-1.amazonaws.com/ec-site-demo-frontend:latest
docker push 539247479137.dkr.ecr.ap-northeast-1.amazonaws.com/ec-site-demo-frontend:latest
```
