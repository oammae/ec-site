# コード構造

## ビルドシステム

### Backend
- **種別**: Bundler（Ruby）
- **設定ファイル**: `backend/Gemfile`, `backend/Gemfile.lock`
- **フレームワーク**: Rails 8.1.3（API モード）

### Frontend
- **種別**: npm + Vite
- **設定ファイル**: `frontend/package.json`, `frontend/vite.config.ts`
- **フレームワーク**: React 19 + TypeScript 6

### Infrastructure
- **種別**: npm + AWS CDK
- **設定ファイル**: `infra/package.json`, `infra/cdk.json`
- **フレームワーク**: AWS CDK 2.248+

## 主要クラス・モジュール

### Backend モデル階層
```mermaid
classDiagram
    class ApplicationRecord {
        <<abstract>>
    }
    class Category {
        +string name
        +has_many products
    }
    class Product {
        +string name
        +text description
        +integer price
        +string image_url
        +belongs_to category
    }
    class Cart {
        +string user_id
        +has_many cart_items
        +has_many products through cart_items
    }
    class CartItem {
        +integer quantity
        +belongs_to cart
        +belongs_to product
    }
    class Order {
        +string user_id
        +integer total_price
        +string status
        +has_many order_items
        +has_many products through order_items
    }
    class OrderItem {
        +integer quantity
        +integer unit_price
        +belongs_to order
        +belongs_to product
    }

    ApplicationRecord <|-- Category
    ApplicationRecord <|-- Product
    ApplicationRecord <|-- Cart
    ApplicationRecord <|-- CartItem
    ApplicationRecord <|-- Order
    ApplicationRecord <|-- OrderItem
    Category "1" --> "*" Product
    Cart "1" --> "*" CartItem
    CartItem "*" --> "1" Product
    Order "1" --> "*" OrderItem
    OrderItem "*" --> "1" Product
```

## 既存ファイル一覧

### Backend ソースファイル
- `backend/app/models/application_record.rb` — 基底モデルクラス
- `backend/app/models/category.rb` — カテゴリモデル（has_many :products）
- `backend/app/models/product.rb` — 商品モデル（belongs_to :category）
- `backend/app/models/cart.rb` — カートモデル（has_many :cart_items, dependent: :destroy）
- `backend/app/models/cart_item.rb` — カートアイテムモデル（belongs_to :cart, :product）
- `backend/app/models/order.rb` — 注文モデル（has_many :order_items, dependent: :destroy）
- `backend/app/models/order_item.rb` — 注文アイテムモデル（belongs_to :order, :product）
- `backend/app/controllers/application_controller.rb` — 基底コントローラー（JWT認証、current_user_id）
- `backend/app/controllers/api/categories_controller.rb` — カテゴリ一覧API
- `backend/app/controllers/api/products_controller.rb` — 商品一覧・詳細API（カテゴリフィルタ対応）
- `backend/app/controllers/api/carts_controller.rb` — カート表示API（find_or_create_by）
- `backend/app/controllers/api/cart_items_controller.rb` — カートアイテムCRUD API
- `backend/app/controllers/api/orders_controller.rb` — 注文一覧・詳細・作成API
- `backend/app/controllers/api/admin/categories_controller.rb` — 管理者カテゴリCRUD API
- `backend/app/controllers/api/admin/products_controller.rb` — 管理者商品CRUD API
- `backend/app/controllers/api/admin/presigned_url_controller.rb` — S3 Presigned URL生成API
- `backend/app/services/cognito_authenticator.rb` — Cognito JWT検証サービス
- `backend/config/routes.rb` — APIルーティング定義
- `backend/db/seeds.rb` — 初期データ（5カテゴリ、10商品）

### Frontend ソースファイル
- `frontend/src/main.tsx` — エントリーポイント（BrowserRouter, ThemeProvider, AuthProvider）
- `frontend/src/App.tsx` — ルーティング定義、TopNavigation
- `frontend/src/AuthProvider.tsx` — Cognito認証コンテキスト（signIn, signUp, confirmSignUp, signOut）
- `frontend/src/ThemeProvider.tsx` — ダーク/ライトモード切替コンテキスト
- `frontend/src/pages/ProductList.tsx` — 商品一覧ページ（カテゴリフィルタ、Cards表示）
- `frontend/src/pages/ProductDetail.tsx` — 商品詳細ページ（カート追加機能）
- `frontend/src/pages/CartPage.tsx` — カートページ（数量変更、削除、注文）
- `frontend/src/pages/OrdersPage.tsx` — 注文履歴一覧ページ
- `frontend/src/pages/OrderDetailPage.tsx` — 注文詳細ページ
- `frontend/src/pages/LoginPage.tsx` — ログイン/サインアップページ（タブ切替）
- `frontend/src/pages/admin/AdminProducts.tsx` — 管理者商品一覧ページ
- `frontend/src/pages/admin/AdminProductForm.tsx` — 管理者商品追加/編集フォーム（画像アップロード）

### Infrastructure ソースファイル
- `infra/bin/infra.ts` — CDKアプリエントリーポイント
- `infra/lib/infra-stack.ts` — メインインフラスタック（EcSiteStack）
- `infra/lib/devops-agent-stack.ts` — DevOps Agent スタック

### 設定ファイル
- `docker-compose.yml` — ローカル開発環境（db, backend, frontend）
- `backend/Dockerfile` — 開発用Dockerfile
- `backend/Dockerfile.prod` — 本番用マルチステージDockerfile
- `frontend/Dockerfile` — 本番用Dockerfile（ビルド + Nginx）
- `frontend/.env.development` — フロントエンド開発環境変数

## デザインパターン

### MVC パターン（Backend）
- **場所**: backend/app/（models, controllers）
- **目的**: ビジネスロジックとプレゼンテーションの分離
- **実装**: Rails API モード（View層なし、JSONレスポンス）

### コンテキストプロバイダーパターン（Frontend）
- **場所**: AuthProvider.tsx, ThemeProvider.tsx
- **目的**: グローバル状態の管理（認証、テーマ）
- **実装**: React Context API + useState + useEffect

### リポジトリパターン（暗黙的）
- **場所**: ActiveRecord モデル
- **目的**: データアクセスの抽象化
- **実装**: Rails ActiveRecord ORM

### Presigned URL パターン
- **場所**: presigned_url_controller.rb, AdminProductForm.tsx
- **目的**: クライアントからS3への直接アップロード（サーバー負荷軽減）
- **実装**: AWS SDK Presigner → クライアントPUT

## 重要な依存関係

### Backend
| 依存関係 | バージョン | 用途 |
|----------|-----------|------|
| rails | ~> 8.1.3 | Webフレームワーク |
| pg | ~> 1.1 | PostgreSQLアダプタ |
| puma | >= 5.0 | Webサーバー |
| rack-cors | - | CORS対応 |
| aws-sdk-s3 | - | S3 Presigned URL |
| jwt | - | JWT トークン検証 |
| solid_cache | - | キャッシュ |
| solid_queue | - | ジョブキュー |

### Frontend
| 依存関係 | バージョン | 用途 |
|----------|-----------|------|
| react | ^19.2.4 | UIライブラリ |
| react-router-dom | ^7.14.0 | ルーティング |
| @cloudscape-design/components | ^3.0.1272 | UIコンポーネント |
| amazon-cognito-identity-js | ^6.3.16 | Cognito認証 |
| vite | ^8.0.4 | ビルドツール |
| typescript | ~6.0.2 | 型システム |

### Infrastructure
| 依存関係 | バージョン | 用途 |
|----------|-----------|------|
| aws-cdk-lib | ^2.248.0 | CDKライブラリ |
| constructs | ^10.5.0 | CDK Constructs |
| aws-cdk (CLI) | 2.1118.0 | CDK CLI |
