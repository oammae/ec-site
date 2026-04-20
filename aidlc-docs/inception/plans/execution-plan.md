# 実行計画

## 詳細分析サマリー

### 変更スコープ（Brownfield）
- **変更種別**: 複数コンポーネントへの機能追加
- **主な変更**: 3つの新機能（検索・フィルタリング、レビュー・評価、お気に入り）の追加
- **関連コンポーネント**: Backend（モデル、コントローラー、マイグレーション）、Frontend（ページ、コンポーネント）

### 変更影響評価
- **ユーザー向け変更**: あり — 商品一覧・詳細ページのUI拡張、新規ページ追加
- **構造変更**: 軽微 — 既存アーキテクチャ内での追加（新コントローラー、新モデル）
- **データモデル変更**: あり — reviews テーブル、favorites テーブルの新設
- **API変更**: あり — 既存エンドポイントの拡張 + 新規エンドポイント追加
- **NFR影響**: 軽微 — 検索用インデックス追加程度

### コンポーネント関係
```
Backend（主要変更対象）
├── models/ — Review, Favorite モデル新設
├── controllers/api/ — reviews, favorites コントローラー新設
├── controllers/api/products — 検索・フィルタ・ソートパラメータ追加
├── db/migrate/ — reviews, favorites テーブル + インデックス
└── config/routes.rb — 新ルート追加

Frontend（主要変更対象）
├── pages/ProductList.tsx — 検索バー、フィルタ、ソート、お気に入りボタン追加
├── pages/ProductDetail.tsx — レビュー一覧・投稿フォーム、お気に入りボタン追加
├── pages/FavoritesPage.tsx — 新規ページ
└── App.tsx — ルート追加

Infrastructure（変更なし）
└── CDK スタック変更不要（RDS 既存利用）
```

### リスク評価
- **リスクレベル**: 低
- **ロールバック複雑度**: 容易（マイグレーションのロールバック + コード削除）
- **テスト複雑度**: 中程度（3機能の統合テスト）

---

## ワークフロー可視化

```mermaid
flowchart TD
    Start(["ユーザーリクエスト"])

    subgraph INCEPTION["INCEPTION PHASE"]
        WD["Workspace Detection\nCOMPLETED"]
        RE["Reverse Engineering\nCOMPLETED"]
        RA["Requirements Analysis\nCOMPLETED"]
        US["User Stories\nSKIP"]
        WP["Workflow Planning\nIN PROGRESS"]
        AD["Application Design\nEXECUTE"]
        UG["Units Generation\nEXECUTE"]
    end

    subgraph CONSTRUCTION["CONSTRUCTION PHASE"]
        FD["Functional Design\nEXECUTE（per-unit）"]
        NFRA["NFR Requirements\nSKIP"]
        NFRD["NFR Design\nSKIP"]
        ID["Infrastructure Design\nSKIP"]
        CG["Code Generation\nEXECUTE（per-unit）"]
        BT["Build and Test\nEXECUTE"]
    end

    Start --> WD
    WD --> RE
    RE --> RA
    RA --> WP
    WP --> AD
    AD --> UG
    UG --> FD
    FD --> CG
    CG -.->|次のユニット| FD
    CG --> BT
    BT --> End(["完了"])

    style WD fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RE fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style WP fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style AD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style UG fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style US fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style FD fill:#FFA726,stroke:#E65100,stroke-width:3px,stroke-dasharray: 5 5,color:#000
    style NFRA fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style NFRD fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style ID fill:#BDBDBD,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5,color:#000
    style CG fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style BT fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style End fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style INCEPTION fill:#BBDEFB,stroke:#1565C0,stroke-width:3px,color:#000
    style CONSTRUCTION fill:#C8E6C9,stroke:#2E7D32,stroke-width:3px,color:#000

    linkStyle default stroke:#333,stroke-width:2px
```

### テキスト代替
```
INCEPTION PHASE:
  1. Workspace Detection — COMPLETED
  2. Reverse Engineering — COMPLETED
  3. Requirements Analysis — COMPLETED
  4. User Stories — SKIP
  5. Workflow Planning — IN PROGRESS
  6. Application Design — EXECUTE
  7. Units Generation — EXECUTE

CONSTRUCTION PHASE（per-unit ループ）:
  8. Functional Design — EXECUTE（各ユニット）
  9. NFR Requirements — SKIP
  10. NFR Design — SKIP
  11. Infrastructure Design — SKIP
  12. Code Generation — EXECUTE（各ユニット）
  13. Build and Test — EXECUTE
```

---

## 実行するフェーズ

### INCEPTION PHASE
- [x] Workspace Detection (COMPLETED)
- [x] Reverse Engineering (COMPLETED)
- [x] Requirements Analysis (COMPLETED)
- [x] User Stories — SKIP
  - **理由**: デモ目的のプロジェクト。要件が明確で、ペルソナ分析は不要。
- [x] Workflow Planning (IN PROGRESS)
- [ ] Application Design — EXECUTE
  - **理由**: 新しいモデル（Review, Favorite）、新しいコントローラー、新しいページの設計が必要。コンポーネント間の依存関係を明確にする。
- [ ] Units Generation — EXECUTE
  - **理由**: 3つの独立した機能があり、ユニットに分割して順次実装する方が効率的。

### CONSTRUCTION PHASE（per-unit）
- [ ] Functional Design — EXECUTE（各ユニット）
  - **理由**: 各機能のビジネスロジック（検索クエリ、レビュー制約、お気に入りトグル）の詳細設計が必要。
- [ ] NFR Requirements — SKIP
  - **理由**: デモ目的。パフォーマンス・セキュリティの詳細要件は不要。
- [ ] NFR Design — SKIP
  - **理由**: NFR Requirements をスキップするため。
- [ ] Infrastructure Design — SKIP
  - **理由**: CDK スタック変更不要。既存の RDS を使用。
- [ ] Code Generation — EXECUTE（各ユニット、ALWAYS）
  - **理由**: 実装計画の策定とコード生成が必要。
- [ ] Build and Test — EXECUTE（ALWAYS）
  - **理由**: ビルド・テスト手順の文書化が必要。

### OPERATIONS PHASE
- [ ] Operations — PLACEHOLDER

---

## ユニット分割計画（予定）

| ユニット | 機能 | 依存関係 |
|---------|------|---------|
| Unit 1 | 商品検索・フィルタリング・ソート | なし（既存 products API の拡張） |
| Unit 2 | 商品レビュー・評価 | なし（新規モデル・API） |
| Unit 3 | お気に入り・ウィッシュリスト | なし（新規モデル・API） |

**実装順序**: Unit 1 → Unit 2 → Unit 3（依存関係なし、順序は任意だが検索が最も基盤的）

---

## 成功基準
- **主目標**: 3つの新機能がデモ可能な状態で動作すること
- **主要成果物**: Backend API + Frontend UI + DB マイグレーション
- **品質ゲート**: ビルド成功、基本動作確認、既存機能への影響なし
