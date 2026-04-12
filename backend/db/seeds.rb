categories = ["家電", "衣類", "食品", "書籍", "スポーツ"].map do |name|
  Category.find_or_create_by!(name: name)
end

products = [
  { name: "ワイヤレスイヤホン", description: "ノイズキャンセリング搭載の高音質イヤホン", price: 15000, category: "家電" },
  { name: "スマートウォッチ", description: "健康管理もできる多機能ウォッチ", price: 32000, category: "家電" },
  { name: "Bluetooth スピーカー", description: "防水対応のポータブルスピーカー", price: 8000, category: "家電" },
  { name: "コットン T シャツ", description: "肌触りの良いオーガニックコットン", price: 3500, category: "衣類" },
  { name: "デニムジャケット", description: "ヴィンテージ風のデニムジャケット", price: 12000, category: "衣類" },
  { name: "スニーカー", description: "軽量で歩きやすいランニングシューズ", price: 9800, category: "衣類" },
  { name: "オーガニックコーヒー", description: "フェアトレード認証のコーヒー豆 200g", price: 1500, category: "食品" },
  { name: "プロテインバー 12本入", description: "高タンパク低糖質のプロテインバー", price: 2800, category: "食品" },
  { name: "プログラミング入門", description: "初心者向けのプログラミング解説書", price: 2500, category: "書籍" },
  { name: "ヨガマット", description: "厚さ 6mm の滑りにくいヨガマット", price: 3200, category: "スポーツ" },
]

products.each do |attrs|
  category = categories.find { |c| c.name == attrs[:category] }
  Product.find_or_create_by!(name: attrs[:name]) do |p|
    p.description = attrs[:description]
    p.price = attrs[:price]
    p.category = category
  end
end

puts "Seeded #{Category.count} categories and #{Product.count} products"