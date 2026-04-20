class Api::FavoritesController < ApplicationController
  # GET /api/favorites
  def index
    favorites = Favorite.where(user_id: current_user_id)
                        .includes(product: :category)
                        .order(created_at: :desc)
    render json: favorites.map { |fav|
      fav.as_json.merge(product: fav.product.as_json(include: :category))
    }
  end

  # POST /api/favorites
  def create
    favorite = Favorite.new(user_id: current_user_id, product_id: params[:product_id])

    if favorite.save
      render json: favorite, status: :created
    else
      render json: { errors: favorite.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /api/favorites/:id
  def destroy
    favorite = Favorite.where(user_id: current_user_id).find(params[:id])
    favorite.destroy!
    head :no_content
  end

  private

  def current_user_id
    request.headers['X-User-Id'] || 'anonymous'
  end
end
