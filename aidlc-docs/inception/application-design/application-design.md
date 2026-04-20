# アプリケーション設計（統合版）

## 概要

ECサイトに3つの新機能を追加するためのアプリケーション設計。既存の Rails MVC + React SPA アーキテクチャに沿って拡張する。

## 設計判断

| 項目 | 決定 | 理由 |
|------|------|------|
| 検索方式 | SQL ILIKE 部分一致 | デモ向け、シンプル |
| レビュー認証 | X-User-Id ヘッダー | 既存カートと同方式、デモ向け |
| お気に入り認証 | X-User-Id ヘッダー | 既存カートと同方式、デモ向け |
| 検索UI配置 | 商品一覧ページ上部 | 既存カテゴリフィルタとの統合、Cloudscape Cards との相性 |
| レビュー表示 | 「もっと見る」ボタン | UX 向上、初期表示を軽量に |
| サービスクラス | 不要 | ロジックがシンプル、既存パターンに合わせる |

---

## 新規データモデル

```mermaid
classDiagram
    class Product {
        +string name
        +text description
        +integer price
        +string image_url
        +belongs_to category
        +has_many reviews
        +has_many favorites
        +scope search(keyword)
        +scope by_price_range(min, max)
        +scope sorted_by(sort_key)
    }
    class Review {
        +string user_id
        +integer rating [1-5]
        +text comment
        +belongs_to product
        +validates uniqueness [user_id, product_id]
    }
    class Favorite {
        +string user_id
        +belongs_to product
        +validates uniqueness [user_id, product_id]
    }

    Product "1" --> "*" Review
    Product "1" --> "*" Favorite
```

---

## API 設計サマリー

### 拡張エンドポイント

| メソッド | パス | 変更内容 |
|---------|------|---------|
| GET | /api/products | search, min_price, max_price, sort パラメータ追加。レスポンスに average_rating, review_count, is_favorited 追加 |

### 新規エンドポイント

| メソッド | パス | 目的 |
|---------|------|------|
| GET | /api/products/:product_id/reviews | レビュー一覧（limit/offset 付き） |
| POST | /api/products/:product_id/reviews | レビュー投稿 |
| GET | /api/favorites | お気に入り一覧 |
| POST | /api/favorites | お気に入り追加 |
| DELETE | /api/favorites/:id | お気に入り解除 |

---

## Frontend ページ構成

### 拡張ページ

| ページ | 変更内容 |
|--------|---------|
| ProductList.tsx | 検索バー、価格帯フィルタ、ソートセレクト、お気に入りボタン追加 |
| ProductDetail.tsx | レビューセクション（一覧 + 投稿フォーム）、お気に入りボタン、平均評価表示追加 |
| App.tsx | お気に入りページルート追加、TopNavigation にお気に入りリンク追加 |

### 新規ページ

| ページ | 目的 |
|--------|------|
| FavoritesPage.tsx | お気に入り商品一覧の表示・解除 |

---

## ユニット分割（実装順序）

| ユニット | 機能 | Backend 変更 | Frontend 変更 |
|---------|------|-------------|--------------|
| Unit 1 | 商品検索・フィルタリング・ソート | ProductsController 拡張、Product スコープ追加 | ProductList.tsx 拡張 |
| Unit 2 | 商品レビュー・評価 | Review モデル/マイグレーション、ReviewsController、ProductsController レスポンス拡張 | ProductDetail.tsx 拡張（ReviewSection） |
| Unit 3 | お気に入り・ウィッシュリスト | Favorite モデル/マイグレーション、FavoritesController、ProductsController レスポンス拡張 | FavoritesPage.tsx 新規、ProductList/ProductDetail 拡張 |

---

## 詳細設計ドキュメント

- [components.md](components.md) — コンポーネント定義
- [component-methods.md](component-methods.md) — メソッドシグネチャ
- [services.md](services.md) — サービス層設計
- [component-dependency.md](component-dependency.md) — 依存関係・データフロー
