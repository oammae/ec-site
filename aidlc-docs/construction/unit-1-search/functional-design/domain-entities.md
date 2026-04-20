# ドメインエンティティ — Unit 1: 商品検索・フィルタリング・ソート

## エンティティ変更

### Product（拡張）

既存フィールドに変更なし。スコープを追加。

#### 新規スコープ

```ruby
# キーワード検索（name, description の ILIKE 部分一致）
scope :search, ->(keyword) {
  return all if keyword.blank?
  where("name ILIKE :q OR description ILIKE :q", q: "%#{keyword}%")
}

# 価格帯フィルタ
scope :by_price_range, ->(min_price, max_price) {
  result = all
  result = result.where("price >= ?", [min_price.to_i, 0].max) if min_price.present?
  result = result.where("price <= ?", max_price.to_i) if max_price.present?
  result
}

# ソート
scope :sorted_by, ->(sort_key) {
  case sort_key
  when "price_asc"  then order(price: :asc)
  when "price_desc" then order(price: :desc)
  when "newest"     then order(created_at: :desc)
  when "name"       then order(name: :asc)
  else                   order(id: :asc)
  end
}
```

## データベース変更

### インデックス追加
- `products.name` にインデックス追加（検索パフォーマンス向上）

### マイグレーション
```ruby
add_index :products, :name
```
