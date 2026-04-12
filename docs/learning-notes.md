# 学習メモ

## アーキテクチャパターン

### モノリス vs モジュラーモノリス vs マイクロサービス

| パターン | コードベース | DB | デプロイ | 通信 |
|---|---|---|---|---|
| モノリス | 1つ | 1つ | 一括 | メソッド呼び出し |
| モジュラーモノリス | 1つ（モジュール分割） | 1つ（テーブル所有権で分離） | 一括 | 公開 API 経由のメソッド呼び出し |
| マイクロサービス | サービスごとに別 | サービスごとに別 | 個別 | HTTP / メッセージキュー |

- モジュラーモノリスは「マイクロサービスの境界をコード上で引くけど、デプロイは1つ」
- Shopify が Rails モジュラーモノリスの代表例。packwerk gem でモジュール間の依存違反を検出
- Rails でマイクロサービスはあまり一般的ではない。Rails はフルスタックモノリスが得意
- マイクロサービスにするなら Go, Java, Node.js など軽量な言語が向いている

### Rails の大規模事例

GitHub, Shopify, Airbnb, Basecamp, Cookpad, freee など。
大規模でもモノリス（またはモジュラーモノリス）で運用されている。

## ALB + ECS vs API Gateway + Lambda

### 役割の違い

- ALB / API Gateway = リクエストのルーティング（入口）
- ECS / Lambda = ビジネスロジックの実行（処理）

### 使い分け

| 観点 | ALB + ECS | API Gateway + Lambda |
|---|---|---|
| 向いている用途 | 常時稼働するアプリ（Web, API サーバー） | イベント駆動、不規則なトラフィック |
| 処理時間 | 長くても OK | 短い処理向き（数秒以内） |
| フレームワーク | Rails, Django 等そのまま使える | 関数単位で書く |
| スケーリング | タスク数で調整 | 自動（リクエスト単位） |
| コスト | 時間 + トラフィック課金 | リクエスト数課金 |
| レート制限 | ALB にはない（WAF で対応） | 組み込み |
| WebSocket | ALB が標準サポート | API Gateway WebSocket API |

### 判断の目安

- 常時トラフィックがある → ALB + ECS
- トラフィックが不規則 → API Gateway + Lambda
- 既存のコンテナアプリ → ALB + ECS
- 単発の処理（画像リサイズ等） → Lambda

### 混在パターン

実務ではメインの API は ALB + ECS、単発処理は API Gateway + Lambda という混在もよくある。

### 参考

- [AWS 公式: Fargate or Lambda?](https://docs.aws.amazon.com/decision-guides/latest/fargate-or-lambda/fargate-or-lambda.html)

## REST API について

- REST API はネットワーク的には普通の HTTP 通信
- HTTP メソッド（GET/POST/PUT/DELETE）に意味を持たせる規約
- 特別なプロトコルではなく、ブラウザが普段やっている HTTP と同じ

## フロントエンドの配置

| 配置 | メリット | デメリット |
|---|---|---|
| ECS (Nginx + React) | 障害デモがしやすい（リソース絞れる） | ECS のコスト |
| S3 + CloudFront | ほぼ落ちない、安い | 障害デモがしにくい |

今回は障害デモのために ECS に配置。将来 S3 + CloudFront への移行も容易。

## Docker でのアプリ生成テクニック

ローカルに Ruby や Node.js をインストールしなくても、Docker コンテナ内でアプリを生成できる。

```bash
# コンテナ内で rails new を実行し、ファイルをローカルに書き出す
docker run --rm -v "$(pwd)/backend:/app" ec-site-setup rails new . --api ...
```

- `--rm` — コマンド実行後にコンテナを自動削除（使い捨て）
- `-v "$(pwd)/backend:/app"` — ローカルの `backend/` をコンテナ内の `/app` にマウント
- コンテナ内で生成されたファイルがマウント経由でローカルに残る
- コンテナ自体は削除される（ファイルだけ手元に残る）

React も同じ考え方:
```bash
docker run --rm -v "$(pwd)/frontend:/app" -w /app node:22-slim npx -y create-vite@latest . -- --template react-ts
```

## フロントエンドとバックエンドの通信

### docker-compose 内のコンテナ間通信

同じ docker-compose 内のサービスはサービス名で通信できる:
- `backend` → `db:5432` （Rails から PostgreSQL）

### ブラウザからの通信（フロント → バック）

React はブラウザで動く JavaScript なので、docker-compose のネットワークの外にいる。

```
ブラウザ (React)
  ↓ http://localhost:3000/api/products
ホストマシン
  ↓ ポートフォワード (docker-compose の ports: "3000:3000")
backend コンテナ (Rails)
```

- React からは `localhost:3000` でアクセスする（サービス名 `backend` ではない）
- ポートが違う（5173 vs 3000）ので CORS 設定が必要

## mise（ランタイムバージョンマネージャー）

- mise は nvm, rbenv, pyenv の代替。1 つのツールで Ruby, Node.js, Python 等を管理
- パッケージマネージャー（bundler, npm, pip）とは別物
  - mise = 言語のバージョン切り替え
  - bundler/npm/pip = 言語内のパッケージ管理
- プロジェクトごとに `.mise.toml` でバージョンを指定
- グローバル設定は `~/.config/mise/config.toml`
- Ruby と Node.js はパッケージが元々プロジェクト単位で分離されるので venv 的なものは不要
- Python だけ venv が必要だが、mise で自動管理できる
- macOS のシステム Ruby（/usr/bin/ruby）は消さない。mise が PATH で優先される

## S3 + CloudFront + Presigned URL

### 画像配信の構成

```
【アップロード】ブラウザ → S3 に直接 PUT（Presigned URL で一時許可、5分間有効）
【表示】      ブラウザ → CloudFront → S3（OAC で常時アクセス可能）
```

- S3 は非公開のまま。直接アクセスすると 403
- CloudFront が OAC（Origin Access Control）で S3 にアクセスする権限を持つ
- OAC は CloudFront の機能。CDK の `withOriginAccessControl()` で自動設定

### Presigned URL

- Rails が AWS 認証情報を使って「期限付き・1ファイル限定・PUT のみ」の署名付き URL を発行
- ブラウザがその URL で S3 に直接アップロード（Rails を経由しない）
- S3 公開とは違い、URL が漏れても 5 分で無効になる

### CloudFront のメリット（S3 公開との違い）

- S3 に直接アクセスできない（CloudFront 経由のみ）
- AWS Shield Standard が無料で組み込み（DDoS 対策）
- キャッシュにより S3 へのリクエスト数が減る（コスト削減）
- WAF を付けてアクセス制御も可能

## Cognito 認証

### 仕組み

```
1. React → Cognito: ログイン（メール + パスワード）
2. Cognito → React: JWT トークンを返す
3. React → Rails: Authorization: Bearer <JWT> ヘッダーで API 呼び出し
4. Rails → Cognito の公開鍵で JWT を検証 → ユーザー ID (sub) を取得
```

### CDK での設定

- `UserPool` — ユーザー管理（メール認証、パスワードポリシー）
- `UserPoolClient` — アプリからの接続設定（認証フロー、OAuth）
- `autoVerify: { email: true }` で確認コードを自動送信（1日50通まで無料）

### Rails 側

- `app/services/cognito_authenticator.rb` — JWT を Cognito の公開鍵（JWKS）で検証
- `ApplicationController` — 全コントローラ共通の `current_user_id` メソッド
- JWT がなければ `X-User-Id` ヘッダーにフォールバック（開発用）

### React 側

- `AuthProvider` — Cognito の signIn/signUp/confirmSignUp/signOut を管理
- `amazon-cognito-identity-js` ライブラリを使用
- ブラウザで使うには `global` の polyfill が必要

## Rails のディレクトリ構成

| ディレクトリ | 責務 | 例 |
|---|---|---|
| `models/` | データの構造とルール | Product, Order |
| `controllers/` | リクエスト/レスポンスの制御 | ProductsController |
| `services/` | 外部サービス連携や複雑な処理 | CognitoAuthenticator |

- ApplicationController には全 API 共通の処理（認証、エラーハンドリング）を書く
- ビジネスロジックの詳細は services やモデルに分離する

## Rails の Convention over Configuration (CoC) で学んだこと

- コントローラ名は常に複数形（`resource :cart` でも `CartsController`）
- `resource`（単数）は URL に ID なし、`resources`（複数）は ID あり
- MVC のモデルとコントローラは 1 対 1 ではない（同じモデルを複数コントローラで使う）
- Gemfile 変更後は `bundle install` + `docker compose build` が必要

## Cognito の JWT 認証フロー

```
1. React → Cognito: ログイン
2. Cognito → React: JWT トークン
3. React → Rails: Authorization: Bearer <JWT>
4. Rails → Cognito 公開鍵で検証 → ユーザー ID 取得
```

## CloudFront + S3 + Presigned URL（まとめ）

- アップロード: ブラウザ → S3 直接（Presigned URL、5分有効）
- 表示: ブラウザ → CloudFront → S3（OAC）
- S3 を公開にしない。CloudFront 経由のみ

## ECS デプロイで学んだこと

- S3 バケット名はグローバルで一意。アカウントを変えても同名は使えない
- database.yml の環境変数名が CDK と一致していないと DB 接続エラー
- スタンドアロンタスクが失敗する場合は ECS Exec で直接実行が確実
- CORS の ALLOWED_ORIGINS は環境変数で管理し、CDK から ALB ドメインを渡す

## DevOps Agent と障害注入

- CloudWatch アラームの発火だけでは自動調査は開始されない
- 自動調査には webhook（Event Channel）の設定が必要 → 次回対応
- 手動での調査開始は DevOps Agent コンソールから可能
- 障害注入は `aws ecs update-service --desired-count 0` が一番シンプル
