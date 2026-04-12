# EC サイト構築計画

## 目的

- Ruby on Rails の学習
- ECS でのコンテナ運用の学習
- モノリス → モジュラーモノリスへのリファクタリング体験
- AWS DevOps Agent での障害調査デモ環境の構築

## 最終構成

```
ALB
  ├── /* → ECS Fargate (Nginx + React)
  └── /api/* → ECS Fargate (Rails API)
                 → RDS (PostgreSQL)
                 → Cognito (認証)
                 → S3 (商品画像)
```

## フェーズ

### フェーズ 1: モノリスで EC サイトを構築

Rails API + React で基本機能を実装する。

機能:
- ユーザー認証（Cognito）
- 商品一覧・詳細
- カート機能
- 注文機能
- 簡易管理画面（商品登録）

DB 設計:
- users は Cognito 管理（DB テーブルなし）
- categories: name
- products: name, description, price, category_id, image_url
- carts: user_id
- cart_items: cart_id, product_id, quantity
- orders: user_id, total_price, status
- order_items: order_id, product_id, quantity, unit_price

AWS サービス（フェーズ 1）:
- Cognito — 認証
- S3 — 商品画像
- RDS — メイン DB

### フェーズ 2: モジュラーモノリスにリファクタリング

モジュール分割:
- Identity — Cognito 連携
- Catalog — 商品、カテゴリ
- Cart — カート、カートアイテム
- Ordering — 注文、注文アイテム
- Inventory — 在庫管理（新規追加）

### フェーズ 3: Worker 分離 + AWS サービス追加

- Worker サービス（注文処理）を ECS EC2 で分離
- SQS — 注文処理のジョブキュー
- SES — 注文確認メール
- ElastiCache — セッション/キャッシュ
- CloudFront — 画像・アセット配信

### フェーズ 4: CDK でインフラ構築 & ECS デプロイ

- CDK でインフラをコード化
- ECS Fargate (Web + API) + EC2 (Worker)
- DevOps Agent 設定

### フェーズ 5: DevOps Agent で障害デモ

- 各種障害シナリオの実施と調査

## リポジトリ構成

```
~/dev/ymfj3tos/ec-site/
  ├── frontend/          ← React + TypeScript (Vite)
  ├── backend/           ← Rails API
  ├── infra/             ← CDK（フェーズ 4 で作成）
  ├── docs/              ← ドキュメント
  ├── docker-compose.yml
  └── .gitignore
```

## 進捗

- [x] プロジェクト構成の決定
- [x] ローカル開発環境の構築（Docker Compose）
- [x] DB モデル作成（Category, Product, Cart, CartItem, Order, OrderItem）
- [x] API 実装（商品、カテゴリ、カート、注文）
- [x] React フロントエンド（商品一覧・詳細、カテゴリフィルタ、カート、注文）
- [x] Cloudscape Design System 導入 + ダーク/ライトテーマ切り替え
- [x] Cognito 連携
- [x] S3 画像アップロード
- [x] 管理画面（商品登録）


### CDK スタック分割（リファクタリング候補）

現在は 1 スタックに全リソースが入っているため、ECR にイメージがない状態で ECS サービスが起動しようとしてタイムアウトする問題がある。

本番推奨の分割：

| スタック | リソース | デプロイ順 |
|---|---|---|
| NetworkStack | VPC, セキュリティグループ | 1 番目 |
| DataStack | RDS, S3, CloudFront | 2 番目 |
| AuthStack | Cognito | 2 番目（並行可） |
| RegistryStack | ECR | 2 番目（並行可） |
| AppStack | ECS, ALB | 3 番目（イメージ push 後） |

メリット：
- ECR だけ先にデプロイしてイメージを push してから ECS をデプロイできる
- インフラ変更時に関係ないリソースを巻き込まない
- ロールバック時の影響範囲が小さい
