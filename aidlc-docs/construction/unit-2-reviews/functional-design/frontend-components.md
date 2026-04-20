# フロントエンドコンポーネント — Unit 2: 商品レビュー・評価

## コンポーネント構造

### ProductDetail.tsx（拡張）

商品詳細ページにレビューセクションを追加。

#### 追加 UI レイアウト

```
ContentLayout（既存）
├── Flashbar（既存）
├── Container（商品情報 — 既存）
├── Container（平均評価 — 新規）
│   ├── Box "平均評価"
│   ├── 星アイコン表示（★★★★☆ 形式）
│   └── Box "X.X / 5.0（N件のレビュー）"
├── Container（レビュー投稿フォーム — 新規）
│   ├── Header "レビューを投稿"
│   ├── FormField "評価"
│   │   └── SpaceBetween（★ボタン x5、クリックで rating 設定）
│   ├── FormField "コメント"
│   │   └── Textarea
│   └── Button "投稿する"（variant="primary"）
├── Container（レビュー一覧 — 新規）
│   ├── Header "レビュー（N件）"
│   ├── SpaceBetween
│   │   └── 各レビュー
│   │       ├── 星表示 + ユーザーID + 日付
│   │       └── コメントテキスト
│   └── Button "もっと見る"（残りがある場合のみ表示）
```

#### 新規 State

```typescript
// レビュー一覧
const [reviews, setReviews] = useState<Review[]>([])
const [totalCount, setTotalCount] = useState(0)
const [reviewsLoading, setReviewsLoading] = useState(false)

// レビュー投稿フォーム
const [rating, setRating] = useState(0)
const [comment, setComment] = useState('')

// 平均評価
const [averageRating, setAverageRating] = useState<number | null>(null)
```

#### 型定義

```typescript
type Review = {
  id: number
  user_id: string
  rating: number
  comment: string | null
  created_at: string
}
```

#### API 呼び出し

```typescript
// レビュー一覧取得（初期 + もっと見る）
const fetchReviews = (offset = 0) => {
  fetch(`${API_URL}/products/${id}/reviews?limit=5&offset=${offset}`)
    .then(r => r.json())
    .then(data => {
      if (offset === 0) setReviews(data.reviews)
      else setReviews(prev => [...prev, ...data.reviews])
      setTotalCount(data.total_count)
    })
}

// レビュー投稿
const submitReview = async () => {
  const res = await fetch(`${API_URL}/products/${id}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-User-Id': 'test-user-1' },
    body: JSON.stringify({ rating, comment }),
  })
  if (res.ok) {
    setRating(0); setComment('')
    fetchReviews()  // 一覧を再取得
  }
}
```

#### 星評価 UI

- 5つの星ボタン（★/☆）を横並びに表示
- クリックで rating を設定（1〜5）
- 表示用: rating 値に応じて ★ と ☆ を組み合わせ

### ProductList.tsx（拡張）

商品カードに平均評価と件数を表示。

#### カード定義への追加セクション

```typescript
{
  id: 'rating',
  header: '評価',
  content: item => item.average_rating
    ? `${'★'.repeat(Math.round(item.average_rating))}${'☆'.repeat(5 - Math.round(item.average_rating))} ${item.average_rating} (${item.review_count}件)`
    : 'レビューなし'
}
```

#### 型定義の拡張

```typescript
type Product = {
  // 既存フィールド...
  average_rating: number | null  // 追加
  review_count: number           // 追加
}
```
