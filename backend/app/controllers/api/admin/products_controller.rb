class Api::Admin::ProductsController < ApplicationController
  def index
    render json: Product.all, include: :category
  end

  def show
    render json: Product.find(params[:id]), include: :category
  end

  def create
    product = Product.create!(product_params)
    render json: product, include: :category, status: :created
  end

  def update
    product = Product.find(params[:id])
    product.update!(product_params)
    render json: product, include: :category
  end

  def destroy
    Product.find(params[:id]).destroy!
    head :no_content
  end

  private

  def product_params
    params.permit(:name, :description, :price, :category_id, :image_url)
  end
end
