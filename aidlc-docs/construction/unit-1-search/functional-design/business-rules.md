# ビジネスルール — Unit 1: 商品検索・フィルタリング・ソート

## バリデーションルール

### 検索パラメータ
| パラメータ | 型 | 必須 | バリデーション |
|-----------|------|------|--------------|
| search | string | No | 空文字列の場合はフィルタ無効。特殊文字はそのまま ILIKE に渡す（SQL インジェクションは ActiveRecord がエスケープ） |
| category_id | integer | No | 存在しない ID の場合は空結果を返す（エラーにしない） |
| min_price | integer | No | 数値以外は無視。負の値は 0 として扱う |
| max_price | integer | No | 数値以外は無視。min_price > max_price の場合は空結果を返す |
| sort | string | No | 許可値: price_asc, price_desc, newest, name。不正値はデフォルト順 |

## ビジネスルール

### BR-1: フィルタの組み合わせ
- すべてのフィルタは AND 条件で組み合わせ可能
- カテゴリ + 検索 + 価格帯 + ソートを同時に指定できる

### BR-2: 後方互換性
- 既存の `GET /api/products` と `GET /api/products?category_id=X` は動作を変えない
- 新パラメータが未指定の場合、既存と同じ結果を返す

### BR-3: レスポンス形式
- 既存のレスポンスフィールドはすべて維持
- `include: :category` は維持

### BR-4: パフォーマンス
- 検索用に products.name にインデックスを追加
- ILIKE 検索は PostgreSQL のインデックスを活用しにくいが、デモ用データ量では問題なし
