# ユニットテスト実行手順

## 現状
現時点ではユニットテストは未作成（既存プロジェクトにもテストなし）。デモ目的のため、テスト作成は今回のスコープ外。

## 将来的なテスト計画

### Backend（RSpec 推奨）
```bash
# Gemfile に追加
gem 'rspec-rails', group: [:development, :test]

# セットアップ
docker compose exec backend bin/rails generate rspec:install

# テスト実行
docker compose exec backend bundle exec rspec
```

#### テスト対象
- **Product モデル**: search, by_price_range, sorted_by スコープのテスト
- **Review モデル**: バリデーション（rating 範囲、ユニーク制約）のテスト
- **Favorite モデル**: バリデーション（ユニーク制約）のテスト
- **ProductsController**: 検索・フィルタ・ソートパラメータの組み合わせテスト
- **ReviewsController**: レビュー一覧（limit/offset）、投稿（成功/重複エラー）のテスト
- **FavoritesController**: お気に入り追加/解除/一覧のテスト

### Frontend（Vitest 推奨）
```bash
# package.json に追加
npm install -D vitest @testing-library/react @testing-library/jest-dom

# テスト実行
npm run test
```

#### テスト対象
- **ProductList**: 検索・フィルタ・ソートの状態管理テスト
- **ProductDetail**: レビュー投稿フォームのバリデーションテスト
- **FavoritesPage**: お気に入り一覧の表示・解除テスト

### PBT（部分的適用 — fast-check 推奨）
適用ルール: PBT-02, PBT-03, PBT-07, PBT-08, PBT-09

#### PBT 対象
- **Product.search スコープ**: 空文字列で全件返却の不変条件（PBT-03）
- **Product.by_price_range スコープ**: 結果の価格が範囲内である不変条件（PBT-03）
- **Product.sorted_by スコープ**: 結果がソート順である不変条件（PBT-03）
- **Review rating バリデーション**: 1〜5 の範囲外で拒否される不変条件（PBT-03）
