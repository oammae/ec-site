# 障害注入パターン

## 方法の比較

| 方法 | メリット | デメリット |
|---|---|---|
| AWS FIS (Fault Injection Service) | AWS 公式、再現性が高い、CDK で定義可能 | 対応リソースが限られる |
| 手動操作（AWS CLI） | シンプル、すぐできる | 再現性が低い |
| アプリ内フラグ | 細かい制御が可能 | コード変更が必要 |

## おすすめ: 手動操作 + FIS の組み合わせ

デモ用なら手動操作が一番手軽。FIS は再現性が必要な場合に使う。

## 障害シナリオ一覧

### 1. フロントエンドダウン（EC2 ベース）
- **方法**: ECS サービスの desiredCount を 0 にする
- **コマンド**: `aws ecs update-service --desired-count 0`
- **影響**: ページが開けない
- **DevOps Agent の調査**: ECS タスク数 0 を検知、ヘルスチェック失敗

### 2. バックエンド API エラー
- **方法**: Backend の desiredCount を 0 にする
- **コマンド**: `aws ecs update-service --desired-count 0`
- **影響**: ページは開くがデータが表示されない（API 500）
- **DevOps Agent の調査**: ALB 5xx エラー増加、Backend タスク停止

### 3. DB 接続障害
- **方法**: RDS のセキュリティグループから ECS の通信を一時的にブロック
- **コマンド**: `aws ec2 revoke-security-group-ingress`
- **影響**: API が 500 エラー、DB 接続タイムアウト
- **DevOps Agent の調査**: ログに DB 接続エラー、ALB 5xx 増加

### 4. CPU 高負荷（FIS 向き）
- **方法**: FIS で ECS タスクに CPU ストレスを注入
- **影響**: レスポンスタイム増加
- **DevOps Agent の調査**: CPU メトリクス上昇、レイテンシー増加

### 5. メモリ枯渇
- **方法**: ECS タスクのメモリ制限を極端に下げて再デプロイ
- **影響**: OOM でタスクが繰り返しクラッシュ
- **DevOps Agent の調査**: タスク再起動の繰り返し、OOM ログ

### 6. S3 アクセス障害
- **方法**: Backend タスクロールから S3 権限を一時的に削除
- **コマンド**: IAM ポリシーを変更
- **影響**: 画像アップロード失敗
- **DevOps Agent の調査**: S3 AccessDenied ログ

### 7. Cognito 障害（シミュレーション）
- **方法**: 環境変数の COGNITO_USER_POOL_ID を間違った値に変更
- **影響**: ログインできない
- **DevOps Agent の調査**: 認証エラーログ

## デモで一番インパクトがあるシナリオ

1. **シナリオ 3（DB 接続障害）** — 原因特定が難しく、DevOps Agent の調査力が見える
2. **シナリオ 2（API ダウン）** — 「フロントは見えるのに動かない」が分かりやすい
3. **シナリオ 1（フロントダウン）** — 「ページが開けない」が一番インパクト大

## FIS を使う場合

CDK で FIS の実験テンプレートを定義できる：
```typescript
import * as fis from 'aws-cdk-lib/aws-fis';

new fis.CfnExperimentTemplate(this, 'CpuStressTest', {
  description: 'CPU stress on ECS tasks',
  targets: { ... },
  actions: { ... },
  stopConditions: [{ source: 'none' }],
  roleArn: fisRole.roleArn,
});
```

ただしデモ用なら手動操作（CLI）で十分。FIS は本番環境でのカオスエンジニアリングに向いている。
