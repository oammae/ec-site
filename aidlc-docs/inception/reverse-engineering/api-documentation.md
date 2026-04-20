# API ドキュメント

## REST API

### 公開API（顧客向け）

#### カテゴリ一覧
- **メソッド**: GET
- **パス**: `/api/categories`
- **目的**: 全カテゴリを取得
- **認証**: 不要
- **レスポンス**: `[{ id, name, created_at, updated_at }]`

#### 商品一覧
- **メソッド**: GET
- **パス**: `/api/products`
- **目的**: 全商品を取得（カテゴリフィルタ可能）
- **認証**: 不要
- **パラメータ**: `category_id`（任意）
- **レスポンス**: `[{ id, name, description, price, image_url, category: { id, name } }]`

#### 商品詳細
- **メソッド**: GET
- **パス**: `/api/products/:id`
- **目的**: 商品の詳細情報を取得
- **認証**: 不要
- **レスポンス**: `{ id, name, description, price, image_url, category: { id, name } }`

#### カート表示
- **メソッド**: GET
- **パス**: `/api/cart`
- **目的**: 現在のユーザーのカートを取得（存在しなければ作成）
- **認証**: X-User-Id ヘッダー（開発用）
- **レスポンス**: `{ id, cart_items: [{ id, quantity, product: { id, name, price } }] }`

#### カートアイテム追加
- **メソッド**: POST
- **パス**: `/api/cart/items`
- **目的**: 商品をカートに追加（既存なら数量加算）
- **認証**: X-User-Id ヘッダー
- **リクエスト**: `{ product_id, quantity }`
- **レスポンス**: `{ id, quantity, product: { ... } }` (201 Created)

#### カートアイテム更新
- **メソッド**: PATCH
- **パス**: `/api/cart/items/:id`
- **目的**: カートアイテムの数量を更新
- **認証**: X-User-Id ヘッダー
- **リクエスト**: `{ quantity }`
- **レスポンス**: `{ id, quantity, product: { ... } }`

#### カートアイテム削除
- **メソッド**: DELETE
- **パス**: `/api/cart/items/:id`
- **目的**: カートからアイテムを削除
- **認証**: X-User-Id ヘッダー
- **レスポンス**: 204 No Content

#### 注文一覧
- **メソッド**: GET
- **パス**: `/api/orders`
- **目的**: 現在のユーザーの注文一覧を取得（新しい順）
- **認証**: X-User-Id ヘッダー
- **レスポンス**: `[{ id, total_price, status, created_at }]`

#### 注文詳細
- **メソッド**: GET
- **パス**: `/api/orders/:id`
- **目的**: 注文の詳細情報を取得
- **認証**: X-User-Id ヘッダー
- **レスポンス**: `{ id, total_price, status, created_at, order_items: [{ id, quantity, unit_price, product: { id, name } }] }`

#### 注文作成
- **メソッド**: POST
- **パス**: `/api/orders`
- **目的**: カートの内容から注文を作成し、カートを空にする
- **認証**: X-User-Id ヘッダー
- **ビジネスルール**:
  - カートが空の場合は 422 エラー
  - ステータスは `pending` で作成
  - 合計金額は各アイテムの `price * quantity` の合計
  - 注文作成後、カートアイテムを全削除
- **レスポンス**: `{ id, total_price, status, order_items: [...] }` (201 Created)

### 管理者API

#### 管理者カテゴリ一覧
- **メソッド**: GET
- **パス**: `/api/admin/categories`
- **目的**: 全カテゴリを取得
- **認証**: なし（現状）

#### 管理者カテゴリ作成
- **メソッド**: POST
- **パス**: `/api/admin/categories`
- **リクエスト**: `{ name }`
- **レスポンス**: `{ id, name }` (201 Created)

#### 管理者カテゴリ更新
- **メソッド**: PATCH
- **パス**: `/api/admin/categories/:id`
- **リクエスト**: `{ name }`
- **レスポンス**: `{ id, name }`

#### 管理者カテゴリ削除
- **メソッド**: DELETE
- **パス**: `/api/admin/categories/:id`
- **レスポンス**: 204 No Content

#### 管理者商品一覧
- **メソッド**: GET
- **パス**: `/api/admin/products`
- **レスポンス**: `[{ id, name, description, price, image_url, category: { ... } }]`

#### 管理者商品詳細
- **メソッド**: GET
- **パス**: `/api/admin/products/:id`
- **レスポンス**: `{ id, name, description, price, image_url, category: { ... } }`

#### 管理者商品作成
- **メソッド**: POST
- **パス**: `/api/admin/products`
- **リクエスト**: `{ name, description, price, category_id, image_url }`
- **レスポンス**: `{ ... }` (201 Created)

#### 管理者商品更新
- **メソッド**: PATCH
- **パス**: `/api/admin/products/:id`
- **リクエスト**: `{ name, description, price, category_id, image_url }`
- **レスポンス**: `{ ... }`

#### 管理者商品削除
- **メソッド**: DELETE
- **パス**: `/api/admin/products/:id`
- **レスポンス**: 204 No Content

#### Presigned URL 取得
- **メソッド**: GET
- **パス**: `/api/admin/presigned_url`
- **目的**: S3への画像アップロード用Presigned URLを生成
- **パラメータ**: `filename`, `content_type`（任意、デフォルト: image/jpeg）
- **レスポンス**: `{ upload_url, image_url }`
- **備考**: ファイル名は `products/{UUID}_{filename}` 形式で保存。有効期限300秒。

### ヘルスチェック
- **メソッド**: GET
- **パス**: `/up`
- **目的**: Rails ヘルスチェック（ALBから使用）

## データモデル

### Category
| フィールド | 型 | 説明 |
|-----------|------|------|
| id | bigint | 主キー |
| name | string | カテゴリ名 |
| created_at | datetime | 作成日時 |
| updated_at | datetime | 更新日時 |
| **リレーション** | | has_many :products |

### Product
| フィールド | 型 | 説明 |
|-----------|------|------|
| id | bigint | 主キー |
| name | string | 商品名 |
| description | text | 商品説明 |
| price | integer | 価格（円） |
| image_url | string | 画像URL（CloudFront経由） |
| category_id | bigint | カテゴリ外部キー（NOT NULL） |
| created_at | datetime | 作成日時 |
| updated_at | datetime | 更新日時 |
| **リレーション** | | belongs_to :category |

### Cart
| フィールド | 型 | 説明 |
|-----------|------|------|
| id | bigint | 主キー |
| user_id | string | ユーザーID（Cognito sub または X-User-Id） |
| created_at | datetime | 作成日時 |
| updated_at | datetime | 更新日時 |
| **リレーション** | | has_many :cart_items (dependent: :destroy) |
| | | has_many :products (through: :cart_items) |

### CartItem
| フィールド | 型 | 説明 |
|-----------|------|------|
| id | bigint | 主キー |
| cart_id | bigint | カート外部キー（NOT NULL） |
| product_id | bigint | 商品外部キー（NOT NULL） |
| quantity | integer | 数量 |
| created_at | datetime | 作成日時 |
| updated_at | datetime | 更新日時 |
| **リレーション** | | belongs_to :cart, belongs_to :product |

### Order
| フィールド | 型 | 説明 |
|-----------|------|------|
| id | bigint | 主キー |
| user_id | string | ユーザーID |
| total_price | integer | 合計金額（円） |
| status | string | ステータス（pending/paid/shipped） |
| created_at | datetime | 作成日時 |
| updated_at | datetime | 更新日時 |
| **リレーション** | | has_many :order_items (dependent: :destroy) |
| | | has_many :products (through: :order_items) |

### OrderItem
| フィールド | 型 | 説明 |
|-----------|------|------|
| id | bigint | 主キー |
| order_id | bigint | 注文外部キー（NOT NULL） |
| product_id | bigint | 商品外部キー（NOT NULL） |
| quantity | integer | 数量 |
| unit_price | integer | 注文時単価（円） |
| created_at | datetime | 作成日時 |
| updated_at | datetime | 更新日時 |
| **リレーション** | | belongs_to :order, belongs_to :product |
