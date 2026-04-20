import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Container from '@cloudscape-design/components/container'
import Header from '@cloudscape-design/components/header'
import Cards from '@cloudscape-design/components/cards'
import SpaceBetween from '@cloudscape-design/components/space-between'
import Button from '@cloudscape-design/components/button'
import Box from '@cloudscape-design/components/box'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Input from '@cloudscape-design/components/input'
import Select from '@cloudscape-design/components/select'

type Category = { id: number; name: string }
type Product = {
  id: number; name: string; description: string; price: number
  image_url: string | null; category: Category
  average_rating: number | null; review_count: number
  is_favorited: boolean; favorite_id: number | null
}

const API_URL = import.meta.env.VITE_API_URL
const HEADERS = { 'X-User-Id': 'test-user-1' }

const SORT_OPTIONS = [
  { value: '', label: '並び替え（デフォルト）' },
  { value: 'price_asc', label: '価格: 安い順' },
  { value: 'price_desc', label: '価格: 高い順' },
  { value: 'newest', label: '新着順' },
  { value: 'name', label: '名前順' },
]

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortKey, setSortKey] = useState('')
  const [favoriteIds, setFavoriteIds] = useState<Map<number, number>>(new Map())
  const navigate = useNavigate()

  useEffect(() => {
    fetch(`${API_URL}/categories`).then(r => r.json()).then(setCategories)
  }, [])

  const fetchProducts = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (selectedCategory) params.set('category_id', String(selectedCategory))
    if (searchKeyword) params.set('search', searchKeyword)
    if (minPrice) params.set('min_price', minPrice)
    if (maxPrice) params.set('max_price', maxPrice)
    if (sortKey) params.set('sort', sortKey)
    fetch(`${API_URL}/products?${params.toString()}`, { headers: HEADERS })
      .then(r => r.json())
      .then((data: Product[]) => {
        setProducts(data)
        const favMap = new Map<number, number>()
        data.forEach(p => { if (p.favorite_id) favMap.set(p.id, p.favorite_id) })
        setFavoriteIds(favMap)
        setLoading(false)
      })
  }, [selectedCategory, searchKeyword, minPrice, maxPrice, sortKey])

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300)
    return () => clearTimeout(timer)
  }, [fetchProducts])

  const toggleFavorite = async (productId: number) => {
    if (favoriteIds.has(productId)) {
      const favId = favoriteIds.get(productId)!
      await fetch(`${API_URL}/favorites/${favId}`, { method: 'DELETE', headers: HEADERS })
      setFavoriteIds(prev => { const next = new Map(prev); next.delete(productId); return next })
      setProducts(prev => prev.map(p => p.id === productId ? { ...p, is_favorited: false, favorite_id: null } : p))
    } else {
      const res = await fetch(`${API_URL}/favorites`, {
        method: 'POST', headers: { ...HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId }),
      })
      if (res.ok) {
        const fav = await res.json()
        setFavoriteIds(prev => new Map(prev).set(productId, fav.id))
        setProducts(prev => prev.map(p => p.id === productId ? { ...p, is_favorited: true, favorite_id: fav.id } : p))
      }
    }
  }

  const renderRating = (product: Product) => {
    if (!product.average_rating) return 'レビューなし'
    const filled = Math.round(product.average_rating)
    return `${'★'.repeat(filled)}${'☆'.repeat(5 - filled)} ${product.average_rating} (${product.review_count}件)`
  }

  return (
    <ContentLayout header={<Header variant="h1">EC サイト</Header>}>
      <SpaceBetween size="l">
        <Container>
          <SpaceBetween size="m">
            <Input
              data-testid="product-search-input"
              placeholder="商品を検索..."
              value={searchKeyword}
              onChange={({ detail }) => setSearchKeyword(detail.value)}
              type="search"
            />
            <SpaceBetween direction="horizontal" size="xs">
              <Input
                data-testid="product-min-price-input"
                placeholder="最低価格"
                value={minPrice}
                onChange={({ detail }) => setMinPrice(detail.value)}
                type="number"
              />
              <Input
                data-testid="product-max-price-input"
                placeholder="最高価格"
                value={maxPrice}
                onChange={({ detail }) => setMaxPrice(detail.value)}
                type="number"
              />
              <Select
                data-testid="product-sort-select"
                selectedOption={SORT_OPTIONS.find(o => o.value === sortKey) || SORT_OPTIONS[0]}
                onChange={({ detail }) => setSortKey(detail.selectedOption.value ?? '')}
                options={SORT_OPTIONS}
              />
            </SpaceBetween>
            <SpaceBetween direction="horizontal" size="xs">
              <Button
                data-testid="category-all-button"
                variant={selectedCategory === null ? 'primary' : 'normal'}
                onClick={() => setSelectedCategory(null)}
              >
                すべて
              </Button>
              {categories.map(cat => (
                <Button
                  key={cat.id}
                  data-testid={`category-${cat.id}-button`}
                  variant={selectedCategory === cat.id ? 'primary' : 'normal'}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.name}
                </Button>
              ))}
            </SpaceBetween>
          </SpaceBetween>
        </Container>

        <Cards
          loading={loading}
          loadingText="読み込み中..."
          items={products}
          cardDefinition={{
            header: item => (
              <SpaceBetween direction="horizontal" size="xs">
                <Button variant="inline-link" onClick={() => navigate(`/products/${item.id}`)}>{item.name}</Button>
                <Button
                  data-testid={`favorite-toggle-${item.id}`}
                  iconName={item.is_favorited ? 'heart-filled' : 'heart'}
                  variant="icon"
                  onClick={() => toggleFavorite(item.id)}
                />
              </SpaceBetween>
            ),
            sections: [
              { id: 'image', content: item => item.image_url ? <img src={item.image_url} alt={item.name} style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '4px' }} /> : null },
              { id: 'description', content: item => item.description },
              { id: 'price', header: '価格', content: item => <Box fontWeight="bold">¥{item.price.toLocaleString()}</Box> },
              { id: 'category', header: 'カテゴリ', content: item => item.category.name },
              { id: 'rating', header: '評価', content: item => renderRating(item) },
            ],
          }}
          cardsPerRow={[{ cards: 1 }, { minWidth: 500, cards: 3 }]}
          empty={<Box textAlign="center">商品がありません</Box>}
        />
      </SpaceBetween>
    </ContentLayout>
  )
}
