class Cart < ApplicationRecord
  has_many :cart_items, dependent: :destory
  has_many :products, through: :cart_items
end
