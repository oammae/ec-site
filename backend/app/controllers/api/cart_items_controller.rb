class Api::CartItemsController < ApplicationController
  # POST /api/cart/items
  def create
    cart = find_or_create_cart
    item = cart.cart_items.find_by(product_id: params[:product_id])

    if item
      # 既にカートにある場合は数量を加算
      item.update!(quantity: item.quantity + (params[:quantity] || 1).to_i)
    else
      item = cart.cart_items.create!(product_id: params[:product_id], quantity: params[:quantity] || 1)
    end

    render json: item, include: :product, status: :created
  end

  # PATCH /api/cart/items/:id
  def update
    item = find_cart_item
    item.update!(quantity: params[:quantity])
    render json: item, include: :product
  end

  # DELETE /api/cart/items/:id
  def destroy
    item = find_cart_item
    item.destroy!
    head :no_content
  end

  private

  def find_or_create_cart
    Cart.find_or_create_by!(user_id: current_user_id)
  end

  def find_cart_item
    find_or_create_cart.cart_items.find(params[:id])
  end

  def current_user_id
    request.headers['X-User-Id'] || 'anonymous'
  end
end
