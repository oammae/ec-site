# ドメインエンティティ — Unit 2: 商品レビュー・評価

## 新規エンティティ

### Review

```ruby
class Review < ApplicationRecord
  belongs_to :product

  validates :user_id, presence: true
  validates :rating, presence: true, inclusion: { in: 1..5 }
  validates :user_id, uniqueness: { scope: :product_id, message: "この商品にはすでにレビューを投稿しています" }
end
```

| フィールド | 型 | 制約 |
|-----------|------|------|
| id | bigint | PK |
| user_id | string | NOT NULL |
| product_id | bigint | FK → products, NOT NULL |
| rating | integer | NOT NULL, 1〜5 |
| comment | text | 任意 |
| created_at | datetime | |
| updated_at | datetime | |

### Product（拡張）

```ruby
class Product < ApplicationRecord
  belongs_to :category
  has_many :reviews, dependent: :destroy  # 追加
end
```

## データベース変更

### マイグレーション: reviews テーブル作成

```ruby
create_table :reviews do |t|
  t.string :user_id, null: false
  t.references :product, null: false, foreign_key: true
  t.integer :rating, null: false
  t.text :comment

  t.timestamps
end

add_index :reviews, [:user_id, :product_id], unique: true
```
