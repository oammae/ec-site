class Api::Admin::CategoriesController < ApplicationController
  def index
    render json: Category.all
  end

  def create
    category = Category.create!(name: params[:name])
    render json: category, status: :created
  end

  def update
    category = Category.find(params[:id])
    category.update!(name: params[:name])
    render json: category
  end

  def destroy
    Category.find(params[:id]).destroy!
    head :no_content
  end
end
