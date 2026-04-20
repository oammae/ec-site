# コンポーネント依存関係

## 依存関係マトリクス

### Backend 依存関係

| コンポーネント | 依存先 | 依存種別 |
|--------------|--------|---------|
| Review モデル | Product モデル | belongs_to |
| Favorite モデル | Product モデル | belongs_to |
| Product モデル | Review モデル | has_many |
| Product モデル | Favorite モデル | has_many |
| Product モデル | Category モデル | belongs_to（既存） |
| ReviewsController | Review モデル | データアクセス |
| ReviewsController | Product モデル | 親リソース参照 |
| FavoritesController | Favorite モデル | データアクセス |
| FavoritesController | Product モデル | include 用 |
| ProductsController | Product モデル | データアクセス（既存 + 拡張） |
| ProductsController | Review モデル | 集計（average_rating, review_count） |
| ProductsController | Favorite モデル | is_favorited 判定 |

### Frontend 依存関係

| コンポーネント | 依存先 | 依存種別 |
|--------------|--------|---------|
| ProductList.tsx | Backend API (GET /api/products) | HTTP（拡張） |
| ProductDetail.tsx | Backend API (GET /api/products/:id) | HTTP（既存） |
| ProductDetail.tsx | Backend API (GET /api/products/:id/reviews) | HTTP（新規） |
| ProductDetail.tsx | Backend API (POST /api/products/:id/reviews) | HTTP（新規） |
| ProductDetail.tsx | Backend API (POST/DELETE /api/favorites) | HTTP（新規） |
| FavoritesPage.tsx | Backend API (GET /api/favorites) | HTTP（新規） |
| FavoritesPage.tsx | Backend API (DELETE /api/favorites/:id) | HTTP（新規） |
| App.tsx | FavoritesPage.tsx | ルーティング（新規） |

## データフロー図

```mermaid
flowchart TD
    subgraph Frontend
        PL["ProductList.tsx"]
        PD["ProductDetail.tsx"]
        FP["FavoritesPage.tsx"]
        RS["ReviewSection"]
    end

    subgraph Backend_Controllers
        PC["ProductsController"]
        RC["ReviewsController"]
        FC["FavoritesController"]
    end

    subgraph Backend_Models
        PM["Product"]
        RM["Review"]
        FM["Favorite"]
        CM["Category"]
    end

    subgraph Database
        DB["PostgreSQL"]
    end

    PL -->|"GET /api/products\n?search=&min_price=&max_price=&sort="| PC
    PD -->|"GET /api/products/:id"| PC
    PD --> RS
    RS -->|"GET /api/products/:id/reviews"| RC
    RS -->|"POST /api/products/:id/reviews"| RC
    PD -->|"POST/DELETE /api/favorites"| FC
    PL -->|"POST/DELETE /api/favorites"| FC
    FP -->|"GET /api/favorites"| FC
    FP -->|"DELETE /api/favorites/:id"| FC

    PC --> PM
    PC --> RM
    PC --> FM
    RC --> RM
    RC --> PM
    FC --> FM
    FC --> PM
    PM --> CM

    PM --> DB
    RM --> DB
    FM --> DB
    CM --> DB
```

## 新規ルーティング

```ruby
# config/routes.rb への追加
namespace :api do
  resources :products, only: [:index, :show] do
    resources :reviews, only: [:index, :create]
  end
  resources :favorites, only: [:index, :create, :destroy]
end
```

## 新規マイグレーション

```
reviews テーブル:
  - user_id (string, NOT NULL, index)
  - product_id (bigint, FK, NOT NULL, index)
  - rating (integer, NOT NULL)
  - comment (text)
  - timestamps
  - unique index: [user_id, product_id]

favorites テーブル:
  - user_id (string, NOT NULL, index)
  - product_id (bigint, FK, NOT NULL, index)
  - timestamps
  - unique index: [user_id, product_id]

products テーブル（インデックス追加）:
  - index on name（検索用）
```
