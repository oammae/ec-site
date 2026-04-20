class Favorite < ApplicationRecord
  belongs_to :product

  validates :user_id, presence: true
  validates :user_id, uniqueness: { scope: :product_id, message: "この商品はすでにお気に入りに登録されています" }
end
