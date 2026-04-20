class Api::ProductsController < ApplicationController
  def index
    products = Product.includes(:category)
    products = products.where(category_id: params[:category_id]) if params[:category_id]
    products = products.search(params[:search]) if params[:search]
    products = products.by_price_range(params[:min_price], params[:max_price])
    products = products.sorted_by(params[:sort])

    user_id = current_user_id
    favorite_product_ids = user_id ? Favorite.where(user_id: user_id).pluck(:product_id) : []
    favorite_map = user_id ? Favorite.where(user_id: user_id).pluck(:product_id, :id).to_h : {}

    render json: products.map { |product|
      product.as_json(include: :category).merge(
        average_rating: product.reviews.average(:rating)&.round(1),
        review_count: product.reviews.count,
        is_favorited: favorite_product_ids.include?(product.id),
        favorite_id: favorite_map[product.id]
      )
    }
  end

  def show
    product = Product.find(params[:id])
    user_id = current_user_id
    favorite = user_id ? Favorite.find_by(user_id: user_id, product_id: product.id) : nil

    render json: product.as_json(include: :category).merge(
      average_rating: product.reviews.average(:rating)&.round(1),
      review_count: product.reviews.count,
      is_favorited: favorite.present?,
      favorite_id: favorite&.id
    )
  end
end
