# 要件 → ユニット マッピング

## マッピング表

| 要件ID | 要件名 | ユニット | 備考 |
|--------|--------|---------|------|
| FR-1.1 | キーワード検索 | Unit 1 | Product スコープ + UI |
| FR-1.2 | 価格帯フィルタ | Unit 1 | Product スコープ + UI |
| FR-1.3 | ソート機能 | Unit 1 | Product スコープ + UI |
| FR-1.4 | 検索バックエンドAPI | Unit 1 | ProductsController 拡張 |
| FR-2.1 | レビュー投稿 | Unit 2 | Review モデル + Controller + UI |
| FR-2.2 | レビュー表示 | Unit 2 | ReviewsController#index + UI |
| FR-2.3 | 商品一覧での評価表示 | Unit 2 | ProductsController レスポンス拡張 + UI |
| FR-2.4 | レビューデータモデル | Unit 2 | マイグレーション |
| FR-2.5 | レビューバックエンドAPI | Unit 2 | ReviewsController |
| FR-3.1 | お気に入り登録・解除 | Unit 3 | Favorite モデル + Controller + UI |
| FR-3.2 | お気に入り一覧 | Unit 3 | FavoritesPage + FavoritesController |
| FR-3.3 | お気に入りデータモデル | Unit 3 | マイグレーション |
| FR-3.4 | お気に入りバックエンドAPI | Unit 3 | FavoritesController |
| NFR-1 | パフォーマンス（検索500ms以内） | Unit 1 | インデックス追加 |
| NFR-2 | ユーザビリティ（Cloudscape統一） | Unit 1, 2, 3 | 全ユニット共通 |
| NFR-3 | データ整合性（ユニーク制約） | Unit 2, 3 | マイグレーションで対応 |
| NFR-4 | 互換性（後方互換） | Unit 1, 2, 3 | 全ユニット共通 |

## カバレッジ確認

- **全機能要件（FR-1.1〜FR-3.4）**: ✅ すべてユニットに割り当て済み
- **全非機能要件（NFR-1〜NFR-4）**: ✅ すべてユニットに割り当て済み
- **未割り当て要件**: なし
