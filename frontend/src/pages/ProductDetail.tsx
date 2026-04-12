import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Container from '@cloudscape-design/components/container'
import Header from '@cloudscape-design/components/header'
import SpaceBetween from '@cloudscape-design/components/space-between'
import Button from '@cloudscape-design/components/button'
import Box from '@cloudscape-design/components/box'
import ColumnLayout from '@cloudscape-design/components/column-layout'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Badge from '@cloudscape-design/components/badge'
import Flashbar from '@cloudscape-design/components/flashbar'

type Product = {
  id: number; name: string; description: string; price: number
  image_url: string | null; category: { id: number; name: string }
}

const API_URL = import.meta.env.VITE_API_URL

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState<Product | null>(null)
  const [flash, setFlash] = useState<{ type: 'success' | 'error'; content: string }[]>([])

  useEffect(() => {
    fetch(`${API_URL}/products/${id}`).then(r => r.json()).then(setProduct)
  }, [id])

  const addToCart = async () => {
    const res = await fetch(`${API_URL}/cart/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': 'test-user-1' },
      body: JSON.stringify({ product_id: product!.id, quantity: 1 }),
    })
    if (res.ok) {
      setFlash([{ type: 'success', content: 'カートに追加しました' }])
    } else {
      setFlash([{ type: 'error', content: 'エラーが発生しました' }])
    }
  }

  if (!product) return <Box textAlign="center" padding="l">読み込み中...</Box>

  return (
    <ContentLayout
      header={
        <Header variant="h1" actions={<Button onClick={() => navigate('/')}>← 商品一覧に戻る</Button>}>
          {product.name}
        </Header>
      }
    >
      <SpaceBetween size="l">
        {flash.length > 0 && (
          <Flashbar items={flash.map((f, i) => ({ ...f, id: String(i), dismissible: true, onDismiss: () => setFlash([]) }))} />
        )}
        <Container>
          <ColumnLayout columns={2}>
            <SpaceBetween size="m">
              <div>
                <Box variant="awsui-key-label">カテゴリ</Box>
                <Badge>{product.category.name}</Badge>
              </div>
              <div>
                <Box variant="awsui-key-label">説明</Box>
                <Box>{product.description}</Box>
              </div>
            </SpaceBetween>
            <SpaceBetween size="m">
              <div>
                <Box variant="awsui-key-label">価格</Box>
                <Box fontSize="heading-xl" fontWeight="bold">¥{product.price.toLocaleString()}</Box>
              </div>
              <Button variant="primary" iconName="add-plus" onClick={addToCart}>カートに追加</Button>
            </SpaceBetween>
          </ColumnLayout>
        </Container>
      </SpaceBetween>
    </ContentLayout>
  )
}
