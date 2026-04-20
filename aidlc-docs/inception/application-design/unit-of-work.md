# ユニット定義

## ユニット一覧

| ユニット | 名前 | 種別 | 優先度 |
|---------|------|------|--------|
| Unit 1 | 商品検索・フィルタリング・ソート | 既存機能拡張 | 1（最優先） |
| Unit 2 | 商品レビュー・評価 | 新規機能 | 2 |
| Unit 3 | お気に入り・ウィッシュリスト | 新規機能 | 3 |

## レビュー方針
- 3ユニットすべて完了後にまとめてレビュー

---

## Unit 1: 商品検索・フィルタリング・ソート

### 概要
既存の商品一覧APIとUIを拡張し、キーワード検索、価格帯フィルタ、ソート機能を追加する。

### 範囲

#### Backend
- `Product` モデルにスコープ追加: `search(keyword)`, `by_price_range(min, max)`, `sorted_by(sort_key)`
- `Api::ProductsController#index` にクエリパラメータ追加: `search`, `min_price`, `max_price`, `sort`
- 検索用インデックス追加（products.name）

#### Frontend
- `ProductList.tsx` に検索バー、価格帯フィルタ、ソートセレクトを追加
- 既存のカテゴリフィルタとの統合

#### マイグレーション
- products テーブルに name インデックス追加

### 成果物
- Backend: Product モデルスコープ、ProductsController 拡張、マイグレーション
- Frontend: ProductList.tsx 拡張

---

## Unit 2: 商品レビュー・評価

### 概要
商品に対するレビュー（星評価 + コメント）の投稿・表示機能を追加する。

### 範囲

#### Backend
- `Review` モデル新規作成（バリデーション、ユニーク制約）
- `Product` モデルに `has_many :reviews` 追加
- `Api::ReviewsController` 新規作成（index, create）
- `Api::ProductsController#index` レスポンスに `average_rating`, `review_count` 追加
- ルーティング追加: `resources :reviews` (nested under products)
- マイグレーション: reviews テーブル作成

#### Frontend
- `ProductDetail.tsx` にレビューセクション追加（一覧 + 投稿フォーム + 平均評価）
- 「もっと見る」ボタンによる追加読み込み
- `ProductList.tsx` の商品カードに平均評価・件数表示

#### マイグレーション
- reviews テーブル作成（user_id, product_id, rating, comment, unique index）

### 成果物
- Backend: Review モデル、ReviewsController、マイグレーション、ルーティング
- Frontend: ProductDetail.tsx 拡張、ProductList.tsx 拡張

---

## Unit 3: お気に入り・ウィッシュリスト

### 概要
商品のお気に入り登録・解除・一覧表示機能を追加する。

### 範囲

#### Backend
- `Favorite` モデル新規作成（バリデーション、ユニーク制約）
- `Product` モデルに `has_many :favorites` 追加
- `Api::FavoritesController` 新規作成（index, create, destroy）
- `Api::ProductsController#index` レスポンスに `is_favorited` 追加
- ルーティング追加: `resources :favorites`
- マイグレーション: favorites テーブル作成

#### Frontend
- `FavoritesPage.tsx` 新規作成（お気に入り一覧ページ）
- `ProductList.tsx` にお気に入りボタン追加
- `ProductDetail.tsx` にお気に入りボタン追加
- `App.tsx` にルート追加、TopNavigation にお気に入りリンク追加

#### マイグレーション
- favorites テーブル作成（user_id, product_id, unique index）

### 成果物
- Backend: Favorite モデル、FavoritesController、マイグレーション、ルーティング
- Frontend: FavoritesPage.tsx 新規、ProductList/ProductDetail/App.tsx 拡張
