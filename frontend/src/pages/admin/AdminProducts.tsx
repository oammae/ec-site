import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Table from '@cloudscape-design/components/table'
import Header from '@cloudscape-design/components/header'
import Button from '@cloudscape-design/components/button'
import Box from '@cloudscape-design/components/box'
import SpaceBetween from '@cloudscape-design/components/space-between'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Badge from '@cloudscape-design/components/badge'

type Product = {
  id: number; name: string; description: string; price: number
  image_url: string | null; category: { id: number; name: string }
}

const API_URL = `${import.meta.env.VITE_API_URL}/admin`

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const fetchProducts = () => {
    setLoading(true)
    fetch(`${API_URL}/products`).then(r => r.json()).then(data => { setProducts(data); setLoading(false) })
  }

  useEffect(fetchProducts, [])

  const deleteProduct = async (id: number) => {
    if (!confirm('削除しますか？')) return
    await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' })
    fetchProducts()
  }

  return (
    <ContentLayout header={<Header variant="h1">商品管理</Header>}>
      <Table
        loading={loading}
        loadingText="読み込み中..."
        header={
          <Header actions={<Button variant="primary" onClick={() => navigate('/admin/products/new')}>商品を追加</Button>}>
            商品一覧
          </Header>
        }
        items={products}
        columnDefinitions={[
          { id: 'id', header: 'ID', cell: item => item.id },
          { id: 'name', header: '商品名', cell: item => item.name },
          { id: 'price', header: '価格', cell: item => `¥${item.price.toLocaleString()}` },
          { id: 'category', header: 'カテゴリ', cell: item => <Badge>{item.category.name}</Badge> },
          {
            id: 'actions', header: '', cell: item => (
              <SpaceBetween direction="horizontal" size="xs">
                <Button onClick={() => navigate(`/admin/products/${item.id}/edit`)}>編集</Button>
                <Button onClick={() => deleteProduct(item.id)}>削除</Button>
              </SpaceBetween>
            ),
          },
        ]}
        empty={<Box textAlign="center" padding="l">商品がありません</Box>}
      />
    </ContentLayout>
  )
}
