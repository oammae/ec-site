# サービス層設計

## サービス層の方針

現在のアーキテクチャは Rails の標準的な MVC パターンに従っており、ビジネスロジックはコントローラーに直接記述されている（Fat Controller パターン）。今回の機能追加でも、デモ目的であることを考慮し、この方針を維持する。

ただし、商品検索のクエリ構築は複雑になる可能性があるため、Product モデルにスコープとして実装し、コントローラーをシンプルに保つ。

## オーケストレーションパターン

### 商品検索フロー
```
ProductsController#index
  → Product.search(keyword)        # キーワード検索スコープ
  → Product.by_price_range(min, max) # 価格帯フィルタスコープ
  → Product.where(category_id:)    # カテゴリフィルタ（既存）
  → Product.sorted_by(sort_key)    # ソートスコープ
  → レスポンスに average_rating, review_count, is_favorited を付加
```

### レビュー投稿フロー
```
ReviewsController#create
  → Review.new(user_id:, product_id:, rating:, comment:)
  → review.save!  # バリデーション（rating 範囲、ユニーク制約）
  → レスポンス返却
```

### お気に入りトグルフロー
```
FavoritesController#create
  → Favorite.create!(user_id:, product_id:)
  → レスポンス返却

FavoritesController#destroy
  → Favorite.find(id) で取得（user_id スコープ付き）
  → favorite.destroy!
  → 204 返却
```

## サービスクラスの必要性

現時点では専用のサービスクラスは不要。理由：
- 各機能のビジネスロジックがシンプル
- トランザクション管理が不要（レビュー・お気に入りは単一テーブル操作）
- 既存コードベースがサービスクラスパターンを使っていない（CognitoAuthenticator のみ）
- デモ目的のため、過度な抽象化は避ける

将来的に複雑化した場合（例: レビュー投稿時の通知、お気に入り数に基づくレコメンド）にサービスクラスを導入する。
