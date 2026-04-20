Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    resources :categories, only: [:index]
    resources :products, only: [:index, :show] do
      resources :reviews, only: [:index, :create]
    end

    resource :cart, only: [:show] do
      resources :items, controller: 'cart_items', only: [:create, :update, :destroy]
    end

    resources :orders, only: [:index, :show, :create]
    resources :favorites, only: [:index, :create, :destroy]

    # 管理画面用
    namespace :admin do
      resources :categories, only: [:index, :create, :update, :destroy]
      resources :products
      resource :presigned_url, only: [:show], controller: 'presigned_url'
    end
  end
end
