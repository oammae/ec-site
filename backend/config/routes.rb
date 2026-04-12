Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    resources :categories, only: [:index]
    resources :products, only: [:index, :show]
    
    # カート（ユーザーごとに1つなので単数リソース）
    resource :cart, only: [:show] do
      resources :items, controller: 'cart_items', only: [:create, :update, :destroy]
    end

    # order
    resources :orders, only: [:index, :show, :create]
  end
end
