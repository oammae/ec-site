# コード品質評価

## テストカバレッジ

| 項目 | 状態 |
|------|------|
| **全体** | 低い（インフラテストのみ） |
| **ユニットテスト** | なし（Backend、Frontend ともに未作成） |
| **インテグレーションテスト** | なし |
| **インフラテスト** | あり（infra/test/infra.test.ts — Jest） |

## コード品質指標

### リンティング
- **Backend**: RuboCop 設定あり（`.rubocop.yml`、rubocop-rails-omakase）
- **Frontend**: ESLint 設定あり（`eslint.config.js`、react-hooks、react-refresh プラグイン）
- **状態**: 設定済み

### コードスタイル
- **Backend**: 一貫性あり。Rails 規約に従っている。日本語コメント使用。
- **Frontend**: 一貫性あり。Cloudscape コンポーネントを統一的に使用。
- **状態**: 一貫性あり

### ドキュメント
- **Backend**: 最小限（コード内コメントのみ、日本語）
- **Frontend**: 最小限（型定義はあるが JSDoc なし）
- **Infrastructure**: 最小限（セクションコメントあり）
- **状態**: 最小限

## セキュリティ分析

### 良い点
- Brakeman（Rails セキュリティ静的解析）が設定済み
- bundler-audit（Gem 脆弱性チェック）が設定済み
- Cognito JWT 検証が実装済み
- S3 Presigned URL でサーバー経由のファイルアップロードを回避
- CORS が適切に設定されている
- 本番 Dockerfile でマルチステージビルド + 非 root ユーザー

### 懸念点
- **管理者APIに認証なし**: `/api/admin/*` エンドポイントに `require_authentication!` フィルタが適用されていない
- **ハードコードされたユーザーID**: フロントエンドで `X-User-Id: 'test-user-1'` がハードコードされている（開発用）
- **current_user_id の重複定義**: `ApplicationController` と各コントローラーで `current_user_id` が重複定義されている（CartsController、CartItemsController、OrdersController）
- **入力バリデーション不足**: モデルにバリデーション（validates）が定義されていない
- **Strong Parameters 不完全**: 一部のコントローラーで `params.permit` が使われていない

## 技術的負債

| 問題 | 場所 | 影響 |
|------|------|------|
| テストなし | backend/, frontend/ | 回帰バグのリスク |
| 管理者API認証なし | admin コントローラー | セキュリティリスク |
| ハードコードされたユーザーID | フロントエンド各ページ | Cognito 統合が不完全 |
| current_user_id 重複定義 | 複数コントローラー | メンテナンス性低下 |
| モデルバリデーションなし | 全モデル | データ整合性リスク |
| インラインCSS | フロントエンド | スタイル管理の一貫性 |
| 在庫管理なし | 全体 | ビジネスロジック不足 |
| 決済機能なし | 全体 | 注文は pending のまま |

## パターンとアンチパターン

### 良いパターン
- Rails API モードの適切な使用
- React Context による状態管理
- Cloudscape Design System の統一的な使用
- Presigned URL パターンによる効率的な画像アップロード
- Docker Compose によるローカル開発環境の統一
- CDK によるインフラのコード化
- CloudWatch アラームによる監視設定
- マルチステージ Docker ビルド（本番用）

### アンチパターン
- **Fat Controller**: ビジネスロジック（注文作成、合計計算）がコントローラーに直接記述されている
- **認証の不一致**: ApplicationController に認証ロジックがあるが、各コントローラーで上書きされている
- **環境変数の直接参照**: フロントエンドで `import.meta.env` が各ファイルに散在
- **エラーハンドリング不足**: API呼び出しのエラーハンドリングが最小限
