class CreateFavorites < ActiveRecord::Migration[8.1]
  def change
    create_table :favorites do |t|
      t.string :user_id, null: false
      t.references :product, null: false, foreign_key: true

      t.timestamps
    end

    add_index :favorites, [:user_id, :product_id], unique: true
  end
end
