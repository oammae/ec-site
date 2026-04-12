import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Container from '@cloudscape-design/components/container'
import Header from '@cloudscape-design/components/header'
import Cards from '@cloudscape-design/components/cards'
import SpaceBetween from '@cloudscape-design/components/space-between'
import Button from '@cloudscape-design/components/button'
import Box from '@cloudscape-design/components/box'
import ContentLayout from '@cloudscape-design/components/content-layout'

type Category = { id: number; name: string }
type Product = {
  id: number; name: string; description: string; price: number
  image_url: string | null; category: Category
}

const API_URL = import.meta.env.VITE_API_URL

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetch(`${API_URL}/categories`).then(r => r.json()).then(setCategories)
  }, [])

  useEffect(() => {
    setLoading(true)
    const url = selectedCategory
      ? `${API_URL}/products?category_id=${selectedCategory}`
      : `${API_URL}/products`
    fetch(url).then(r => r.json()).then(data => { setProducts(data); setLoading(false) })
  }, [selectedCategory])

  return (
    <ContentLayout header={<Header variant="h1">EC サイト</Header>}>
      <SpaceBetween size="l">
        <Container>
          <SpaceBetween direction="horizontal" size="xs">
            <Button variant={selectedCategory === null ? 'primary' : 'normal'} onClick={() => setSelectedCategory(null)}>
              すべて
            </Button>
            {categories.map(cat => (
              <Button key={cat.id} variant={selectedCategory === cat.id ? 'primary' : 'normal'} onClick={() => setSelectedCategory(cat.id)}>
                {cat.name}
              </Button>
            ))}
          </SpaceBetween>
        </Container>

        <Cards
          loading={loading}
          loadingText="読み込み中..."
          items={products}
          cardDefinition={{
            header: item => <Button variant="inline-link" onClick={() => navigate(`/products/${item.id}`)}>{item.name}</Button>,
            sections: [
              { id: 'image', content: item => item.image_url ? <img src={item.image_url} alt={item.name} style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '4px' }} /> : null },
              { id: 'description', content: item => item.description },
              { id: 'price', header: '価格', content: item => <Box fontWeight="bold">¥{item.price.toLocaleString()}</Box> },
              { id: 'category', header: 'カテゴリ', content: item => item.category.name },
            ],
          }}
          cardsPerRow={[{ cards: 1 }, { minWidth: 500, cards: 3 }]}
          empty={<Box textAlign="center">商品がありません</Box>}
        />
      </SpaceBetween>
    </ContentLayout>
  )
}
