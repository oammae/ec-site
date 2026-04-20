# ビジネスロジックモデル — Unit 2: 商品レビュー・評価

## 概要
商品に対するレビュー（星評価 + コメント）の投稿・表示機能。1ユーザー1商品1レビューの制約付き。

## ビジネスロジックフロー

### レビュー一覧取得

```mermaid
flowchart TD
    Request["GET /api/products/:product_id/reviews"]
    Validate["product_id の存在確認"]
    Query["Review.where(product_id:)\n.order(created_at: :desc)"]
    Limit["limit/offset 適用"]
    Count["total_count 取得"]
    Response["JSON: { reviews: [...], total_count }"]

    Request --> Validate
    Validate --> Query
    Query --> Limit
    Limit --> Count
    Count --> Response
```

### レビュー投稿

```mermaid
flowchart TD
    Request["POST /api/products/:product_id/reviews"]
    Auth["user_id 取得（X-User-Id ヘッダー）"]
    Validate["バリデーション"]
    DupCheck{"重複チェック\nuser_id + product_id"}
    Create["Review.create!"]
    Error422["422 エラー"]
    Response["201 Created"]

    Request --> Auth
    Auth --> Validate
    Validate -->|OK| DupCheck
    Validate -->|NG| Error422
    DupCheck -->|重複なし| Create
    DupCheck -->|重複あり| Error422
    Create --> Response
```

### 商品一覧での平均評価

```
ProductsController#index のレスポンスに追加:
- average_rating: 商品の全レビューの rating 平均（小数点1桁）
- review_count: 商品のレビュー総数
```

## 集計ロジック

### average_rating の計算
- `Review.where(product_id:).average(:rating)` → 小数点1桁に丸め
- レビューがない場合: `null`

### review_count の計算
- `Review.where(product_id:).count`
- レビューがない場合: `0`
