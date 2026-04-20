# ビジネスロジックモデル — Unit 1: 商品検索・フィルタリング・ソート

## 概要
商品一覧APIに検索・フィルタリング・ソート機能を追加する。すべてのフィルタは組み合わせ可能（AND 条件）。

## ビジネスロジックフロー

```mermaid
flowchart TD
    Request["GET /api/products リクエスト"]
    Parse["パラメータ解析"]
    Base["Product.all（基本クエリ）"]
    Cat{"category_id\nあり？"}
    Search{"search\nあり？"}
    MinP{"min_price\nあり？"}
    MaxP{"max_price\nあり？"}
    Sort{"sort\nあり？"}
    Exec["クエリ実行"]
    Response["JSON レスポンス"]

    Request --> Parse
    Parse --> Base
    Base --> Cat
    Cat -->|Yes| CatFilter["WHERE category_id = ?"]
    Cat -->|No| Search
    CatFilter --> Search
    Search -->|Yes| SearchFilter["WHERE name ILIKE '%keyword%'\nOR description ILIKE '%keyword%'"]
    Search -->|No| MinP
    SearchFilter --> MinP
    MinP -->|Yes| MinFilter["WHERE price >= min_price"]
    MinP -->|No| MaxP
    MinFilter --> MaxP
    MaxP -->|Yes| MaxFilter["WHERE price <= max_price"]
    MaxP -->|No| Sort
    MaxFilter --> Sort
    Sort -->|price_asc| SortAsc["ORDER BY price ASC"]
    Sort -->|price_desc| SortDesc["ORDER BY price DESC"]
    Sort -->|newest| SortNew["ORDER BY created_at DESC"]
    Sort -->|name| SortName["ORDER BY name ASC"]
    Sort -->|なし| SortDefault["ORDER BY id ASC（デフォルト）"]
    SortAsc --> Exec
    SortDesc --> Exec
    SortNew --> Exec
    SortName --> Exec
    SortDefault --> Exec
    Exec --> Response
```

## フィルタチェーン

すべてのフィルタは ActiveRecord スコープとしてチェーン可能に実装する：

```
Product
  .where(category_id:)     # カテゴリフィルタ（既存）
  .search(keyword)          # キーワード検索（新規スコープ）
  .by_price_range(min, max) # 価格帯フィルタ（新規スコープ）
  .sorted_by(sort_key)      # ソート（新規スコープ）
```

## 検索ロジック詳細

### キーワード検索
- **方式**: SQL ILIKE（大文字小文字を区別しない部分一致）
- **対象フィールド**: `name`, `description`
- **結合条件**: OR（name または description のいずれかにマッチ）
- **空文字列の場合**: フィルタを適用しない（全件返却）

### 価格帯フィルタ
- `min_price` のみ指定: `price >= min_price`
- `max_price` のみ指定: `price <= max_price`
- 両方指定: `price >= min_price AND price <= max_price`
- どちらも未指定: フィルタを適用しない

### ソート
- `price_asc`: 価格の安い順
- `price_desc`: 価格の高い順
- `newest`: 作成日時の新しい順
- `name`: 商品名のあいうえお順（ASC）
- 未指定: デフォルト順（id ASC）
- 不正な値: デフォルト順にフォールバック
