class Order < ApplicationRecord
  has_many :order_items, dependent: :destory
  has_many :products, through: :order_items
end
