# システムアーキテクチャ

## システム概要

3層構成のECサイト。React SPAフロントエンド、Rails APIバックエンド、PostgreSQLデータベースで構成される。AWS上にECS（Fargate + EC2）でデプロイされ、ALBでルーティングされる。認証はAWS Cognito、画像配信はS3 + CloudFrontを使用。

## アーキテクチャ図

```mermaid
flowchart TD
    subgraph Client["クライアント"]
        Browser["ブラウザ"]
    end

    subgraph AWS["AWS クラウド"]
        subgraph VPC["VPC（2 AZ）"]
            subgraph Public["パブリックサブネット"]
                ALB["ALB（ロードバランサー）"]
                subgraph ECS["ECS クラスター"]
                    FE["Frontend サービス\n（EC2 / Nginx）"]
                    BE["Backend サービス\n（Fargate / Rails）"]
                end
            end
            subgraph Private["プライベートサブネット"]
                RDS["RDS PostgreSQL 16\n（t3.micro）"]
            end
        end
        Cognito["Cognito User Pool"]
        S3["S3 バケット\n（商品画像）"]
        CF["CloudFront\n（CDN）"]
        CW["CloudWatch\n（アラーム）"]
        ECR["ECR\n（コンテナレジストリ）"]
    end

    Browser -->|HTTP| ALB
    ALB -->|"/api/*, /up"| BE
    ALB -->|"その他"| FE
    BE -->|SQL| RDS
    BE -->|Presigned URL| S3
    Browser -->|認証| Cognito
    Browser -->|画像取得| CF
    CF -->|オリジン| S3
    CW -->|監視| ALB
    CW -->|監視| BE
    ECR -->|イメージ| ECS
```

## コンポーネント説明

### Backend（Rails API）
- **目的**: RESTful APIサーバー
- **責務**: ビジネスロジック、データアクセス、認証検証
- **依存先**: PostgreSQL、AWS S3、AWS Cognito
- **種別**: アプリケーション

### Frontend（React SPA）
- **目的**: ユーザーインターフェース
- **責務**: UI表示、ユーザー操作、API呼び出し
- **依存先**: Backend API、AWS Cognito
- **種別**: アプリケーション

### Infrastructure（AWS CDK）
- **目的**: インフラ定義
- **責務**: AWSリソースのプロビジョニング
- **依存先**: AWS CDK ライブラリ
- **種別**: インフラストラクチャ

### DevOps Agent Stack
- **目的**: 運用監視自動化
- **責務**: DevOps Agent Space、IAMロール、ログ配信
- **依存先**: AWS DevOps Agent サービス
- **種別**: インフラストラクチャ

## データフロー

### 商品購入フロー
```mermaid
sequenceDiagram
    actor User as ユーザー
    participant FE as Frontend
    participant BE as Backend API
    participant DB as PostgreSQL
    participant Cognito as Cognito

    User->>FE: 商品一覧を表示
    FE->>BE: GET /api/products
    BE->>DB: SELECT products
    DB-->>BE: 商品データ
    BE-->>FE: JSON レスポンス
    FE-->>User: 商品カード表示

    User->>FE: カートに追加
    FE->>BE: POST /api/cart/items
    BE->>DB: INSERT/UPDATE cart_items
    DB-->>BE: OK
    BE-->>FE: カートアイテム

    User->>FE: 注文する
    FE->>BE: POST /api/orders
    BE->>DB: BEGIN TRANSACTION
    BE->>DB: INSERT order + order_items
    BE->>DB: DELETE cart_items
    BE->>DB: COMMIT
    DB-->>BE: OK
    BE-->>FE: 注文データ
```

### 管理者画像アップロードフロー
```mermaid
sequenceDiagram
    actor Admin as 管理者
    participant FE as Frontend
    participant BE as Backend API
    participant S3 as S3
    participant CF as CloudFront

    Admin->>FE: 画像ファイル選択
    FE->>BE: GET /api/admin/presigned_url?filename=xxx
    BE-->>FE: upload_url + image_url
    FE->>S3: PUT（Presigned URL で直接アップロード）
    S3-->>FE: 200 OK
    FE->>FE: image_url をフォームにセット
    Admin->>FE: 商品を保存
    FE->>BE: POST /api/admin/products
    Note over CF,S3: 画像は CloudFront 経由で配信
```

## 統合ポイント

- **外部API**: なし（自己完結型システム）
- **データベース**: PostgreSQL 16（RDS）— 全データの永続化
- **サードパーティサービス**:
  - AWS Cognito — ユーザー認証・認可
  - AWS S3 — 商品画像ストレージ
  - AWS CloudFront — 画像CDN配信
  - AWS CloudWatch — 監視・アラーム

## インフラストラクチャコンポーネント

- **CDK スタック**:
  - `EcSiteStack` (InfraStack) — メインインフラ（VPC、ECS、RDS、S3、CloudFront、Cognito、ALB）
  - `DevOpsAgentStack` — DevOps Agent 監視設定
- **デプロイモデル**: ECS（Backend: Fargate ARM64、Frontend: EC2 ARM64）+ ALB
- **ネットワーク**: VPC 2AZ、パブリック/プライベートサブネット、NAT Gateway なし
