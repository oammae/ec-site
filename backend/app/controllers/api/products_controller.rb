class Api::ProductsController < ApplicationController
  def index
    products = Product.all
    products = products.where(category_id: params[:category_id]) if params[:category_id]
    render json: products, include: :category
  end

  def show
    product = Product.find(params[:id])
    render json: product, include: :category
  end
end
