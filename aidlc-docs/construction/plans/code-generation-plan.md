# コード生成計画（全3ユニット）

## 概要
- **プロジェクト種別**: Brownfield
- **コード配置**: 既存構造に従う（backend/, frontend/）
- **実装順序**: Unit 1 → Unit 2 → Unit 3

---

## Unit 1: 商品検索・フィルタリング・ソート

### Step 1: Backend — マイグレーション（検索用インデックス）
- [x] `backend/db/migrate/20260420131346_add_index_to_products_name.rb` を作成
- [x] products.name にインデックス追加
- **要件**: FR-1.4, NFR-1

### Step 2: Backend — Product モデル拡張
- [x] `backend/app/models/product.rb` にスコープ追加: search, by_price_range, sorted_by
- **要件**: FR-1.1, FR-1.2, FR-1.3

### Step 3: Backend — ProductsController 拡張
- [x] `backend/app/controllers/api/products_controller.rb` の index アクションに検索・フィルタ・ソートパラメータ対応を追加
- **要件**: FR-1.4

### Step 4: Frontend — ProductList.tsx 拡張
- [x] `frontend/src/pages/ProductList.tsx` に検索バー、価格帯フィルタ、ソートセレクトを追加
- [x] data-testid 属性を追加
- **要件**: FR-1.1, FR-1.2, FR-1.3, NFR-2

---

## Unit 2: 商品レビュー・評価

### Step 5: Backend — マイグレーション（reviews テーブル）
- [x] `backend/db/migrate/20260420131347_create_reviews.rb` を作成
- [x] reviews テーブル作成（user_id, product_id, rating, comment, unique index）
- **要件**: FR-2.4

### Step 6: Backend — Review モデル
- [x] `backend/app/models/review.rb` を作成（バリデーション、ユニーク制約）
- [x] `backend/app/models/product.rb` に has_many :reviews 追加
- **要件**: FR-2.4

### Step 7: Backend — ReviewsController
- [x] `backend/app/controllers/api/reviews_controller.rb` を作成（index, create）
- [x] `backend/config/routes.rb` にレビュー・お気に入りルート追加
- **要件**: FR-2.5

### Step 8: Backend — ProductsController レスポンス拡張（レビュー）
- [x] `backend/app/controllers/api/products_controller.rb` のレスポンスに average_rating, review_count を追加
- **要件**: FR-2.3

### Step 9: Frontend — ProductDetail.tsx 拡張（レビューセクション）
- [x] `frontend/src/pages/ProductDetail.tsx` にレビュー一覧、投稿フォーム、平均評価表示を追加
- [x] data-testid 属性を追加
- **要件**: FR-2.1, FR-2.2

### Step 10: Frontend — ProductList.tsx 拡張（評価表示）
- [x] `frontend/src/pages/ProductList.tsx` の商品カードに平均評価・件数を追加
- **要件**: FR-2.3

---

## Unit 3: お気に入り・ウィッシュリスト

### Step 11: Backend — マイグレーション（favorites テーブル）
- [x] `backend/db/migrate/20260420131348_create_favorites.rb` を作成
- [x] favorites テーブル作成（user_id, product_id, unique index）
- **要件**: FR-3.3

### Step 12: Backend — Favorite モデル
- [x] `backend/app/models/favorite.rb` を作成（バリデーション、ユニーク制約）
- [x] `backend/app/models/product.rb` に has_many :favorites 追加
- **要件**: FR-3.3

### Step 13: Backend — FavoritesController
- [x] `backend/app/controllers/api/favorites_controller.rb` を作成（index, create, destroy）
- [x] `backend/config/routes.rb` にお気に入りルート追加
- **要件**: FR-3.4

### Step 14: Backend — ProductsController レスポンス拡張（お気に入り）
- [x] `backend/app/controllers/api/products_controller.rb` のレスポンスに is_favorited, favorite_id を追加
- **要件**: FR-3.1

### Step 15: Frontend — FavoritesPage.tsx 新規作成
- [x] `frontend/src/pages/FavoritesPage.tsx` を作成（お気に入り一覧ページ）
- [x] data-testid 属性を追加
- **要件**: FR-3.2

### Step 16: Frontend — ProductList.tsx 拡張（お気に入りボタン）
- [x] `frontend/src/pages/ProductList.tsx` にお気に入りボタンを追加
- **要件**: FR-3.1

### Step 17: Frontend — ProductDetail.tsx 拡張（お気に入りボタン）
- [x] `frontend/src/pages/ProductDetail.tsx` にお気に入りボタンを追加
- **要件**: FR-3.1

### Step 18: Frontend — App.tsx 拡張（ルート・ナビゲーション）
- [x] `frontend/src/App.tsx` にお気に入りページルートと TopNavigation リンクを追加
- **要件**: FR-3.2

---

## 合計: 18ステップ — すべて完了 ✅
- Backend: 10ステップ（マイグレーション x3、モデル x3、コントローラー x4）
- Frontend: 8ステップ（ページ拡張 x6、新規ページ x1、ルーティング x1）
