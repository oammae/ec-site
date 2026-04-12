class Api::CartsController < ApplicationController
  # GET /api/cart
  def show
    cart = find_or_create_cart
    render json: cart, include: { cart_items: { include: :product } }
  end

  private

  def find_or_create_cart
    Cart.find_or_create_by!(user_id: current_user_id)
  end

  # Cognito 導入前の仮実装。リクエストヘッダーから user_id を取得
  def current_user_id
    request.headers['X-User-Id'] || 'anonymous'
  end
end
