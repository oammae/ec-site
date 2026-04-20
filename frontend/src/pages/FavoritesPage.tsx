import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Cards from '@cloudscape-design/components/cards'
import Header from '@cloudscape-design/components/header'
import Button from '@cloudscape-design/components/button'
import Box from '@cloudscape-design/components/box'
import SpaceBetween from '@cloudscape-design/components/space-between'
import ContentLayout from '@cloudscape-design/components/content-layout'

type FavoriteItem = {
  id: number
  product: {
    id: number; name: string; description: string
    price: number; image_url: string | null
    category: { id: number; name: string }
  }
}

const API_URL = import.meta.env.VITE_API_URL
const HEADERS: Record<string, string> = { 'X-User-Id': 'test-user-1' }

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const fetchFavorites = () => {
    setLoading(true)
    fetch(`${API_URL}/favorites`, { headers: HEADERS })
      .then(r => r.json())
      .then((data: FavoriteItem[]) => { setFavorites(data); setLoading(false) })
  }

  useEffect(fetchFavorites, [])

  const removeFavorite = async (favoriteId: number) => {
    await fetch(`${API_URL}/favorites/${favoriteId}`, { method: 'DELETE', headers: HEADERS })
    fetchFavorites()
  }

  return (
    <ContentLayout
      header={
        <Header variant="h1" actions={<Button onClick={() => navigate('/')}>← 商品一覧に戻る</Button>}>
          お気に入り
        </Header>
      }
    >
      <Cards
        loading={loading}
        loadingText="読み込み中..."
        items={favorites}
        cardDefinition={{
          header: item => (
            <SpaceBetween direction="horizontal" size="xs">
              <Button variant="inline-link" onClick={() => navigate(`/products/${item.product.id}`)}>{item.product.name}</Button>
              <Button
                data-testid={`remove-favorite-${item.id}`}
                iconName="heart-filled"
                variant="icon"
                onClick={() => removeFavorite(item.id)}
              />
            </SpaceBetween>
          ),
          sections: [
            { id: 'image', content: item => item.product.image_url ? <img src={item.product.image_url} alt={item.product.name} style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '4px' }} /> : null },
            { id: 'description', content: item => item.product.description },
            { id: 'price', header: '価格', content: item => <Box fontWeight="bold">¥{item.product.price.toLocaleString()}</Box> },
            { id: 'category', header: 'カテゴリ', content: item => item.product.category.name },
          ],
        }}
        cardsPerRow={[{ cards: 1 }, { minWidth: 500, cards: 3 }]}
        empty={<Box textAlign="center" padding="l">お気に入りはありません</Box>}
      />
    </ContentLayout>
  )
}
