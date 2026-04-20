# 依存関係

## 内部依存関係

```mermaid
flowchart LR
    FE["Frontend\n（React SPA）"]
    BE["Backend\n（Rails API）"]
    INFRA["Infrastructure\n（CDK）"]
    DEVOPS["DevOps Agent\n（CDK）"]

    FE -->|HTTP API 呼び出し| BE
    INFRA -->|デプロイ先定義| BE
    INFRA -->|デプロイ先定義| FE
    DEVOPS -->|監視対象| INFRA
```

### Frontend → Backend
- **種別**: ランタイム（HTTP）
- **理由**: フロントエンドがバックエンドAPIを呼び出してデータを取得・操作する
- **エンドポイント**: `VITE_API_URL` 環境変数で設定（開発: `http://localhost:3000/api`）

### Infrastructure → Backend / Frontend
- **種別**: デプロイ
- **理由**: CDKスタックがECSサービス、ECRリポジトリ、ALBルーティングを定義

### DevOps Agent → Infrastructure
- **種別**: 監視
- **理由**: DevOps AgentがEcSiteStackのリソースを監視

## 外部依存関係

### Backend 外部依存関係

| 依存関係 | バージョン | 用途 | ライセンス |
|----------|-----------|------|-----------|
| rails | ~> 8.1.3 | Webフレームワーク | MIT |
| pg | ~> 1.1 | PostgreSQLアダプタ | BSD-2-Clause |
| puma | >= 5.0 | Webサーバー | BSD-3-Clause |
| rack-cors | - | CORS対応 | MIT |
| aws-sdk-s3 | - | S3操作 | Apache-2.0 |
| jwt | - | JWT検証 | MIT |
| solid_cache | - | DBベースキャッシュ | MIT |
| solid_queue | - | DBベースジョブキュー | MIT |
| bootsnap | - | 起動高速化 | MIT |
| image_processing | ~> 1.2 | 画像処理 | MIT |

### Frontend 外部依存関係

| 依存関係 | バージョン | 用途 | ライセンス |
|----------|-----------|------|-----------|
| react | ^19.2.4 | UIライブラリ | MIT |
| react-dom | ^19.2.4 | DOM レンダリング | MIT |
| react-router-dom | ^7.14.0 | ルーティング | MIT |
| @cloudscape-design/components | ^3.0.1272 | UIコンポーネント | Apache-2.0 |
| @cloudscape-design/global-styles | ^1.0.57 | グローバルスタイル | Apache-2.0 |
| amazon-cognito-identity-js | ^6.3.16 | Cognito認証 | Apache-2.0 |

### Infrastructure 外部依存関係

| 依存関係 | バージョン | 用途 | ライセンス |
|----------|-----------|------|-----------|
| aws-cdk-lib | ^2.248.0 | CDKライブラリ | Apache-2.0 |
| constructs | ^10.5.0 | CDK Constructs | Apache-2.0 |
| aws-cdk (CLI) | 2.1118.0 | CDK CLI | Apache-2.0 |
