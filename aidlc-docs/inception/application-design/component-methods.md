# コンポーネントメソッド定義

## Backend API メソッド

### Api::ProductsController（拡張）

#### index（拡張）
- **シグネチャ**: `GET /api/products`
- **パラメータ**:
  - `category_id` (integer, 任意) — 既存
  - `search` (string, 任意) — キーワード検索（name, description の ILIKE 部分一致）
  - `min_price` (integer, 任意) — 最低価格フィルタ
  - `max_price` (integer, 任意) — 最高価格フィルタ
  - `sort` (string, 任意) — ソート基準: `price_asc`, `price_desc`, `newest`, `name`
- **レスポンス**: 商品配列（既存フィールド + `average_rating`, `review_count`, `is_favorited`）
- **備考**: `is_favorited` は X-User-Id ヘッダーがある場合のみ含む

### Api::ReviewsController（新規）

#### index
- **シグネチャ**: `GET /api/products/:product_id/reviews`
- **パラメータ**:
  - `product_id` (integer, 必須) — URLパス
  - `limit` (integer, 任意, デフォルト: 5) — 取得件数
  - `offset` (integer, 任意, デフォルト: 0) — オフセット
- **レスポンス**: `{ reviews: [...], total_count: integer }`
- **備考**: 新しい順にソート

#### create
- **シグネチャ**: `POST /api/products/:product_id/reviews`
- **パラメータ**:
  - `product_id` (integer, 必須) — URLパス
  - `rating` (integer, 必須, 1〜5)
  - `comment` (text, 任意)
- **認証**: X-User-Id ヘッダー必須
- **レスポンス**: 作成されたレビュー (201 Created)
- **エラー**: 重複投稿時 422、rating 範囲外時 422

### Api::FavoritesController（新規）

#### index
- **シグネチャ**: `GET /api/favorites`
- **認証**: X-User-Id ヘッダー必須
- **レスポンス**: お気に入り商品配列（product 情報を include）

#### create
- **シグネチャ**: `POST /api/favorites`
- **パラメータ**: `product_id` (integer, 必須)
- **認証**: X-User-Id ヘッダー必須
- **レスポンス**: 作成されたお気に入り (201 Created)
- **エラー**: 重複登録時 422

#### destroy
- **シグネチャ**: `DELETE /api/favorites/:id`
- **認証**: X-User-Id ヘッダー必須
- **レスポンス**: 204 No Content

---

## Backend モデルメソッド

### Product モデル（拡張）

#### スコープ
- `search(keyword)` — name, description の ILIKE 部分一致検索
- `by_price_range(min, max)` — 価格帯フィルタ
- `sorted_by(sort_key)` — ソート（price_asc, price_desc, newest, name）

#### リレーション追加
- `has_many :reviews, dependent: :destroy`
- `has_many :favorites, dependent: :destroy`

### Review モデル（新規）

#### バリデーション
- `validates :rating, presence: true, inclusion: { in: 1..5 }`
- `validates :user_id, presence: true`
- `validates :user_id, uniqueness: { scope: :product_id }`

### Favorite モデル（新規）

#### バリデーション
- `validates :user_id, presence: true`
- `validates :user_id, uniqueness: { scope: :product_id }`

---

## Frontend コンポーネントインターフェース

### ProductList.tsx（拡張）
- **新規 state**: `searchKeyword`, `minPrice`, `maxPrice`, `sortKey`
- **新規 UI 要素**: 検索 Input、価格帯 Input x2、ソート Select
- **API 呼び出し変更**: クエリパラメータに検索・フィルタ・ソートを追加

### ProductDetail.tsx（拡張）
- **新規セクション**: ReviewSection（レビュー一覧 + 投稿フォーム）
- **新規 UI 要素**: お気に入りボタン（ハートアイコン）、平均評価表示

### FavoritesPage.tsx（新規）
- **props**: なし
- **state**: `favorites` (Favorite[]), `loading` (boolean)
- **API 呼び出し**: `GET /api/favorites`
- **UI**: Cards コンポーネントで商品カード表示、各カードにお気に入り解除ボタン

### ReviewSection（ProductDetail 内、新規）
- **props**: `productId: number`
- **state**: `reviews` (Review[]), `totalCount` (number), `rating` (number), `comment` (string)
- **API 呼び出し**: `GET /api/products/:id/reviews`, `POST /api/products/:id/reviews`
- **UI**: レビュー一覧（Container）、投稿フォーム（Form）、「もっと見る」ボタン
