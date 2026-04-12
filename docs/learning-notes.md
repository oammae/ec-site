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
