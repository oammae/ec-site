# コンポーネント定義

## 既存コンポーネント（拡張対象）

### Backend

#### Api::ProductsController（拡張）
- **目的**: 商品一覧・詳細API
- **拡張内容**: 検索（search）、価格帯フィルタ（min_price, max_price）、ソート（sort）パラメータの追加。レスポンスに average_rating, review_count を追加。ログインユーザーの場合 is_favorited を追加。
- **責務**: 商品データの取得・フィルタリング・ソート

#### Product モデル（拡張）
- **目的**: 商品データモデル
- **拡張内容**: has_many :reviews, has_many :favorites のリレーション追加。検索スコープの追加。
- **責務**: 商品データの永続化とリレーション管理

### Frontend

#### ProductList.tsx（拡張）
- **目的**: 商品一覧ページ
- **拡張内容**: 検索バー、価格帯フィルタ、ソートセレクト、お気に入りボタンの追加
- **責務**: 商品一覧の表示とフィルタリングUI

#### ProductDetail.tsx（拡張）
- **目的**: 商品詳細ページ
- **拡張内容**: レビュー一覧セクション、レビュー投稿フォーム、お気に入りボタン、平均評価表示の追加
- **責務**: 商品詳細情報とレビュー・お気に入りUI

#### App.tsx（拡張）
- **目的**: ルーティング定義
- **拡張内容**: お気に入りページのルート追加、TopNavigation にお気に入りリンク追加
- **責務**: アプリケーションルーティングとナビゲーション

---

## 新規コンポーネント

### Backend

#### Review モデル（新規）
- **目的**: 商品レビューデータモデル
- **責務**: レビューデータの永続化、ユニーク制約（user_id + product_id）の管理
- **リレーション**: belongs_to :product, belongs_to_user（user_id string）

#### Favorite モデル（新規）
- **目的**: お気に入りデータモデル
- **責務**: お気に入りデータの永続化、ユニーク制約（user_id + product_id）の管理
- **リレーション**: belongs_to :product

#### Api::ReviewsController（新規）
- **目的**: 商品レビューAPI
- **責務**: レビュー一覧取得、レビュー投稿
- **認証**: X-User-Id ヘッダー（既存カートと同方式）

#### Api::FavoritesController（新規）
- **目的**: お気に入りAPI
- **責務**: お気に入り一覧取得、追加、解除
- **認証**: X-User-Id ヘッダー（既存カートと同方式）

### Frontend

#### FavoritesPage.tsx（新規）
- **目的**: お気に入り一覧ページ
- **責務**: ユーザーのお気に入り商品一覧の表示、お気に入り解除
- **UI**: 既存の Cards コンポーネントを再利用

#### ReviewSection コンポーネント（新規、ProductDetail 内）
- **目的**: レビュー表示・投稿セクション
- **責務**: レビュー一覧表示（もっと見る付き）、レビュー投稿フォーム、平均評価表示
- **UI**: Cloudscape の Container, Form, FormField, SpaceBetween を使用
