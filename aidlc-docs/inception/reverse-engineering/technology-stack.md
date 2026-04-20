# 技術スタック

## プログラミング言語

| 言語 | バージョン | 用途 |
|------|-----------|------|
| Ruby | 3.4.1 | バックエンドAPI |
| TypeScript | ~6.0.2 | フロントエンド |
| TypeScript | ~5.9.3 | インフラ（CDK） |

## フレームワーク

| フレームワーク | バージョン | 用途 |
|---------------|-----------|------|
| Ruby on Rails | ~> 8.1.3 | バックエンドWebフレームワーク（APIモード） |
| React | ^19.2.4 | フロントエンドUIライブラリ |
| React Router DOM | ^7.14.0 | クライアントサイドルーティング |
| Cloudscape Design System | ^3.0.1272 | UIコンポーネントライブラリ |
| AWS CDK | ^2.248.0 | インフラストラクチャ定義 |

## インフラストラクチャ

| サービス | 用途 |
|---------|------|
| Amazon VPC | ネットワーク分離（2 AZ、パブリック/プライベートサブネット） |
| Amazon ECS (Fargate) | バックエンドコンテナ実行（ARM64、256 CPU、512MB） |
| Amazon ECS (EC2) | フロントエンドコンテナ実行（t4g.micro ARM64） |
| Amazon ECR | コンテナイメージレジストリ |
| Amazon RDS (PostgreSQL 16) | リレーショナルデータベース（t3.micro） |
| Amazon S3 | 商品画像ストレージ |
| Amazon CloudFront | 画像CDN配信 |
| Amazon Cognito | ユーザー認証・認可 |
| Amazon ALB | ロードバランシング・ルーティング |
| Amazon CloudWatch | 監視・アラーム（CPU、5xx、レイテンシ、ヘルス） |
| AWS DevOps Agent | 運用監視自動化 |

## ビルドツール

| ツール | バージョン | 用途 |
|--------|-----------|------|
| Bundler | - | Ruby 依存関係管理 |
| Vite | ^8.0.4 | フロントエンドビルド・開発サーバー |
| npm | - | Node.js パッケージ管理 |
| AWS CDK CLI | 2.1118.0 | インフラデプロイ |
| Docker | - | コンテナ化 |
| Docker Compose | - | ローカル開発環境 |

## テストツール

| ツール | バージョン | 用途 |
|--------|-----------|------|
| Jest | ^30 | CDK インフラテスト |
| ts-jest | ^29 | TypeScript テストサポート |
| ESLint | ^9.39.4 | フロントエンドリンティング |
| RuboCop | - | バックエンドリンティング |
| Brakeman | - | Railsセキュリティ静的解析 |
| bundler-audit | - | Gem脆弱性チェック |

## 認証・セキュリティ

| 技術 | 用途 |
|------|------|
| AWS Cognito User Pool | ユーザー登録・認証 |
| JWT (RS256) | APIトークン検証 |
| CORS (rack-cors) | クロスオリジンリクエスト制御 |
| S3 Presigned URL | セキュアな画像アップロード |
| Cognito Identity JS | フロントエンド認証SDK |
