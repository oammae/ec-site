# フロントエンドコンポーネント — Unit 1: 商品検索・フィルタリング・ソート

## コンポーネント構造

### ProductList.tsx（拡張）

既存のカテゴリフィルタの上に、検索・フィルタ・ソートUIを追加。

#### 新規 State

```typescript
const [searchKeyword, setSearchKeyword] = useState('')
const [minPrice, setMinPrice] = useState('')
const [maxPrice, setMaxPrice] = useState('')
const [sortKey, setSortKey] = useState<string | null>(null)
```

#### UI レイアウト

```
ContentLayout
├── Header "EC サイト"
├── Container（検索・フィルタエリア — 新規）
│   ├── SpaceBetween (direction="vertical")
│   │   ├── Input（キーワード検索バー、placeholder="商品を検索..."）
│   │   ├── SpaceBetween (direction="horizontal")
│   │   │   ├── Input（最低価格、type="number", placeholder="最低価格"）
│   │   │   ├── Input（最高価格、type="number", placeholder="最高価格"）
│   │   │   └── Select（ソート、options=[安い順, 高い順, 新着順, 名前順]）
│   │   └── SpaceBetween (direction="horizontal")（カテゴリボタン — 既存）
│   │       ├── Button "すべて"
│   │       └── Button（各カテゴリ）
├── Cards（商品一覧 — 既存）
```

#### API 呼び出し変更

```typescript
// 既存
const url = selectedCategory
  ? `${API_URL}/products?category_id=${selectedCategory}`
  : `${API_URL}/products`

// 変更後
const params = new URLSearchParams()
if (selectedCategory) params.set('category_id', String(selectedCategory))
if (searchKeyword) params.set('search', searchKeyword)
if (minPrice) params.set('min_price', minPrice)
if (maxPrice) params.set('max_price', maxPrice)
if (sortKey) params.set('sort', sortKey)
const url = `${API_URL}/products?${params.toString()}`
```

#### ユーザーインタラクション

1. **キーワード検索**: Input に入力 → useEffect で debounce（300ms）→ API 再取得
2. **価格帯フィルタ**: Input に入力 → useEffect で debounce（300ms）→ API 再取得
3. **ソート**: Select 変更 → 即座に API 再取得
4. **カテゴリフィルタ**: Button クリック → 即座に API 再取得（既存動作維持）
5. **フィルタリセット**: 「すべて」ボタンでカテゴリリセット。検索・価格・ソートは個別にクリア可能。

#### ソートオプション

```typescript
const sortOptions = [
  { value: '', label: '並び替え（デフォルト）' },
  { value: 'price_asc', label: '価格: 安い順' },
  { value: 'price_desc', label: '価格: 高い順' },
  { value: 'newest', label: '新着順' },
  { value: 'name', label: '名前順' },
]
```
