# フロントエンドコンポーネント — Unit 3: お気に入り・ウィッシュリスト

## コンポーネント構造

### FavoritesPage.tsx（新規）

お気に入り商品一覧ページ。

#### UI レイアウト

```
ContentLayout
├── Header "お気に入り"
│   └── actions: Button "← 商品一覧に戻る"
├── Cards
│   ├── cardDefinition
│   │   ├── header: 商品名（リンク）
│   │   ├── sections:
│   │   │   ├── image: 商品画像
│   │   │   ├── price: 価格
│   │   │   ├── category: カテゴリ
│   │   │   └── actions: Button "お気に入りから削除"（ハートアイコン）
│   └── empty: "お気に入りはありません"
```

#### State

```typescript
const [favorites, setFavorites] = useState<FavoriteItem[]>([])
const [loading, setLoading] = useState(true)
```

#### 型定義

```typescript
type FavoriteItem = {
  id: number
  product: {
    id: number; name: string; description: string
    price: number; image_url: string | null
    category: { id: number; name: string }
  }
}
```

#### API 呼び出し

```typescript
// お気に入り一覧取得
const fetchFavorites = () => {
  fetch(`${API_URL}/favorites`, { headers: { 'X-User-Id': 'test-user-1' } })
    .then(r => r.json())
    .then(data => { setFavorites(data); setLoading(false) })
}

// お気に入り解除
const removeFavorite = async (favoriteId: number) => {
  await fetch(`${API_URL}/favorites/${favoriteId}`, {
    method: 'DELETE',
    headers: { 'X-User-Id': 'test-user-1' },
  })
  fetchFavorites()
}
```

---

### ProductList.tsx（拡張）

商品カードにお気に入りボタンを追加。

#### 追加 State

```typescript
const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set())
```

#### お気に入りボタン

```typescript
// カード定義に追加
{
  id: 'favorite',
  content: item => (
    <Button
      iconName={favoriteIds.has(item.id) ? 'heart-filled' : 'heart'}
      variant="icon"
      onClick={() => toggleFavorite(item.id)}
    />
  )
}
```

#### トグルロジック

```typescript
const toggleFavorite = async (productId: number) => {
  if (favoriteIds.has(productId)) {
    // 解除: まず favorites API から該当の favorite を見つけて DELETE
    // → favoriteIds から削除
  } else {
    // 追加: POST /api/favorites
    // → favoriteIds に追加
  }
}
```

**注意**: お気に入り解除には favorite の id が必要。商品一覧では is_favorited フラグのみ返すため、解除時は別途 favorites API を呼ぶか、商品一覧レスポンスに favorite_id も含める設計が必要。

**推奨**: ProductsController のレスポンスに `favorite_id`（null or integer）を追加し、解除時にそのまま DELETE に使用する。

---

### ProductDetail.tsx（拡張）

商品詳細ページにお気に入りボタンを追加。

#### 追加 UI

```
Header（既存）
├── actions:
│   ├── Button "← 商品一覧に戻る"（既存）
│   └── Button（ハートアイコン、お気に入りトグル — 新規）
```

#### 追加 State

```typescript
const [isFavorited, setIsFavorited] = useState(false)
const [favoriteId, setFavoriteId] = useState<number | null>(null)
```

---

### App.tsx（拡張）

#### ルート追加

```typescript
<Route path="/favorites" element={<FavoritesPage />} />
```

#### TopNavigation 追加

```typescript
{
  type: 'button',
  iconName: 'heart',
  text: 'お気に入り',
  onClick: () => navigate('/favorites'),
}
```
