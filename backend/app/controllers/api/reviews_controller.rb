class Api::ReviewsController < ApplicationController
  # GET /api/products/:product_id/reviews
  def index
    product = Product.find(params[:product_id])
    limit = [params.fetch(:limit, 5).to_i, 50].min
    offset = params.fetch(:offset, 0).to_i

    reviews = product.reviews.order(created_at: :desc)
    total_count = reviews.count

    render json: {
      reviews: reviews.limit(limit).offset(offset),
      total_count: total_count
    }
  end

  # POST /api/products/:product_id/reviews
  def create
    product = Product.find(params[:product_id])
    review = product.reviews.build(
      user_id: current_user_id,
      rating: params[:rating],
      comment: params[:comment]
    )

    if review.save
      render json: review, status: :created
    else
      render json: { errors: review.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def current_user_id
    request.headers['X-User-Id'] || 'anonymous'
  end
end
