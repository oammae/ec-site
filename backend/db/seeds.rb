categories = ["家電", "衣類", "食品", "書籍", "スポーツ"].map do |name|
  Category.find_or_create_by!(name: name)
end

products = [
  { name: "ワイヤレスイヤホン", description: "ノイズキャンセリング搭載の高音質イヤホン", price: 15000, category: "家電", image_url: "https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=400" },
  { name: "スマートウォッチ", description: "健康管理もできる多機能ウォッチ", price: 32000, category: "家電", image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400" },
  { name: "Bluetooth スピーカー", description: "防水対応のポータブルスピーカー", price: 8000, category: "家電", image_url: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400" },
  { name: "コットン T シャツ", description: "肌触りの良いオーガニックコットン", price: 3500, category: "衣類", image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400" },
  { name: "デニムジャケット", description: "ヴィンテージ風のデニムジャケット", price: 12000, category: "衣類", image_url: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400" },
  { name: "スニーカー", description: "軽量で歩きやすいランニングシューズ", price: 9800, category: "衣類", image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400" },
  { name: "オーガニックコーヒー", description: "フェアトレード認証のコーヒー豆 200g", price: 1500, category: "食品", image_url: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400" },
  { name: "プロテインバー 12本入", description: "高タンパク低糖質のプロテインバー", price: 2800, category: "食品", image_url: "https://images.unsplash.com/photo-1622484212850-eb596d769edc?w=400" },
  { name: "プログラミング入門", description: "初心者向けのプログラミング解説書", price: 2500, category: "書籍", image_url: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400" },
  { name: "ヨガマット", description: "厚さ 6mm の滑りにくいヨガマット", price: 3200, category: "スポーツ", image_url: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400" },
]

products.each do |attrs|
  category = categories.find { |c| c.name == attrs[:category] }
  product = Product.find_or_initialize_by(name: attrs[:name])
  product.update!(
    description: attrs[:description],
    price: attrs[:price],
    category: category,
    image_url: attrs[:image_url]
  )
end

puts "Seeded #{Category.count} categories and #{Product.count} products"
