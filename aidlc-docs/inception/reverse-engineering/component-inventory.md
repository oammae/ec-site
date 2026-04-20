# コンポーネント一覧

## アプリケーションパッケージ
- **backend** — Ruby on Rails 8.1.3 API サーバー（商品管理、カート、注文処理）
- **frontend** — React 19 + TypeScript SPA（Cloudscape Design System、Vite ビルド）

## インフラストラクチャパッケージ
- **infra/lib/infra-stack.ts** — AWS CDK — メインインフラ（VPC、ECS、RDS、S3、CloudFront、Cognito、ALB、CloudWatch）
- **infra/lib/devops-agent-stack.ts** — AWS CDK — DevOps Agent 監視設定

## 共有パッケージ
- なし（モノリシック構成のため、共有ライブラリは存在しない）

## テストパッケージ
- **infra/test** — CDK インフラテスト（Jest）
- **backend** — テストファイルなし（テストフレームワーク未設定）
- **frontend** — テストファイルなし（テストフレームワーク未設定）

## 合計

| 種別 | 数 |
|------|-----|
| アプリケーション | 2 |
| インフラストラクチャ | 2（スタック） |
| 共有 | 0 |
| テスト | 1（infra のみ） |
| **合計パッケージ** | **3** |
