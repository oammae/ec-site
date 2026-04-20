# ビジネスロジックモデル — Unit 3: お気に入り・ウィッシュリスト

## 概要
商品のお気に入り登録・解除・一覧表示機能。1ユーザー1商品1お気に入りの制約付き。

## ビジネスロジックフロー

### お気に入り一覧取得

```mermaid
flowchart TD
    Request["GET /api/favorites"]
    Auth["user_id 取得（X-User-Id ヘッダー）"]
    Query["Favorite.where(user_id:)\n.includes(:product)\n.order(created_at: :desc)"]
    Response["JSON: お気に入り配列（product 情報含む）"]

    Request --> Auth
    Auth --> Query
    Query --> Response
```

### お気に入り追加

```mermaid
flowchart TD
    Request["POST /api/favorites"]
    Auth["user_id 取得"]
    DupCheck{"重複チェック\nuser_id + product_id"}
    Create["Favorite.create!"]
    Error422["422 エラー"]
    Response["201 Created"]

    Request --> Auth
    Auth --> DupCheck
    DupCheck -->|重複なし| Create
    DupCheck -->|重複あり| Error422
    Create --> Response
```

### お気に入り解除

```mermaid
flowchart TD
    Request["DELETE /api/favorites/:id"]
    Auth["user_id 取得"]
    Find["Favorite.where(user_id:).find(id)"]
    Destroy["favorite.destroy!"]
    Response["204 No Content"]

    Request --> Auth
    Auth --> Find
    Find --> Destroy
    Destroy --> Response
```

### 商品一覧での is_favorited

```
ProductsController#index のレスポンスに追加:
- is_favorited: boolean（ログインユーザーがお気に入り登録済みかどうか）
- X-User-Id ヘッダーがない場合は false
```
