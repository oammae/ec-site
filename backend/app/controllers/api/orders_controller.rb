class Api::OrdersController < ApplicationController
  # GET /api/orders
  def index
    orders = Order.where(user_id: current_user_id).order(created_at: :desc)
    render json: orders
  end

  # GET /api/orders/:id
  def show
    order = Order.where(user_id: current_user_id).find(params[:id])
    render json: order, include: { order_items: { include: :product } }
  end

  # POST /api/orders
  def create
    cart = Cart.find_by!(user_id: current_user_id)
    items = cart.cart_items.includes(:product)

    if items.empty?
      render json: { error: 'カートが空です' }, status: :unprocessable_entity
      return
    end

    order = Order.new(
      user_id: current_user_id,
      status: 'pending',
      total_price: items.sum { |i| i.product.price * i.quantity }
    )

    items.each do |cart_item|
      order.order_items.build(
        product_id: cart_item.product_id,
        quantity: cart_item.quantity,
        unit_price: cart_item.product.price
      )
    end

    order.save!
    cart.cart_items.destroy_all  # カートを空にする

    render json: order, include: { order_items: { include: :product } }, status: :created
  end

  private

  def current_user_id
    request.headers['X-User-Id'] || 'anonymous'
  end
end
