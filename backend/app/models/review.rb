class Review < ApplicationRecord
  belongs_to :product

  validates :user_id, presence: true
  validates :rating, presence: true, inclusion: { in: 1..5 }
  validates :user_id, uniqueness: { scope: :product_id, message: "この商品にはすでにレビューを投稿しています" }
end
