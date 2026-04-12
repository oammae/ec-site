import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Container from '@cloudscape-design/components/container'
import Header from '@cloudscape-design/components/header'
import Table from '@cloudscape-design/components/table'
import Button from '@cloudscape-design/components/button'
import Box from '@cloudscape-design/components/box'
import SpaceBetween from '@cloudscape-design/components/space-between'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Badge from '@cloudscape-design/components/badge'
import ColumnLayout from '@cloudscape-design/components/column-layout'

type OrderItem = {
  id: number
  quantity: number
  unit_price: number
  product: { id: number; name: string }
}

type Order = {
  id: number
  total_price: number
  status: string
  created_at: string
  order_items: OrderItem[]
}

const API_URL = import.meta.env.VITE_API_URL
const HEADERS = { 'X-User-Id': 'test-user-1' }

export default function OrderDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    fetch(`${API_URL}/orders/${id}`, { headers: HEADERS })
      .then(r => r.json())
      .then(setOrder)
  }, [id])

  if (!order) return <Box textAlign="center" padding="l">読み込み中...</Box>

  return (
    <ContentLayout
      header={
        <Header variant="h1" actions={<Button onClick={() => navigate('/orders')}>← 注文履歴に戻る</Button>}>
          注文 #{order.id}
        </Header>
      }
    >
      <SpaceBetween size="l">
        <Container>
          <ColumnLayout columns={3}>
            <div>
              <Box variant="awsui-key-label">注文日</Box>
              <Box>{new Date(order.created_at).toLocaleDateString('ja-JP')}</Box>
            </div>
            <div>
              <Box variant="awsui-key-label">ステータス</Box>
              <Badge color={order.status === 'pending' ? 'blue' : 'green'}>{order.status}</Badge>
            </div>
            <div>
              <Box variant="awsui-key-label">合計</Box>
              <Box fontSize="heading-l" fontWeight="bold">¥{order.total_price.toLocaleString()}</Box>
            </div>
          </ColumnLayout>
        </Container>

        <Table
          header={<Header>注文内容</Header>}
          items={order.order_items}
          columnDefinitions={[
            { id: 'name', header: '商品名', cell: item => item.product.name },
            { id: 'price', header: '単価', cell: item => `¥${item.unit_price.toLocaleString()}` },
            { id: 'quantity', header: '数量', cell: item => item.quantity },
            { id: 'subtotal', header: '小計', cell: item => `¥${(item.unit_price * item.quantity).toLocaleString()}` },
          ]}
        />
      </SpaceBetween>
    </ContentLayout>
  )
}
