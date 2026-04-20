# ドメインエンティティ — Unit 3: お気に入り・ウィッシュリスト

## 新規エンティティ

### Favorite

```ruby
class Favorite < ApplicationRecord
  belongs_to :product

  validates :user_id, presence: true
  validates :user_id, uniqueness: { scope: :product_id, message: "この商品はすでにお気に入りに登録されています" }
end
```

| フィールド | 型 | 制約 |
|-----------|------|------|
| id | bigint | PK |
| user_id | string | NOT NULL |
| product_id | bigint | FK → products, NOT NULL |
| created_at | datetime | |
| updated_at | datetime | |

### Product（拡張）

```ruby
class Product < ApplicationRecord
  belongs_to :category
  has_many :reviews, dependent: :destroy    # Unit 2 で追加
  has_many :favorites, dependent: :destroy  # 追加
end
```

## データベース変更

### マイグレーション: favorites テーブル作成

```ruby
create_table :favorites do |t|
  t.string :user_id, null: false
  t.references :product, null: false, foreign_key: true

  t.timestamps
end

add_index :favorites, [:user_id, :product_id], unique: true
```
