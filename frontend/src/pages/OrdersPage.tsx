import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Table from '@cloudscape-design/components/table'
import Header from '@cloudscape-design/components/header'
import Button from '@cloudscape-design/components/button'
import Box from '@cloudscape-design/components/box'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Badge from '@cloudscape-design/components/badge'

type Order = {
  id: number
  total_price: number
  status: string
  created_at: string
}

const API_URL = import.meta.env.VITE_API_URL
const HEADERS = { 'X-User-Id': 'test-user-1' }

const STATUS_MAP: Record<string, 'blue' | 'green' | 'grey'> = {
  pending: 'blue',
  paid: 'green',
  shipped: 'grey',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetch(`${API_URL}/orders`, { headers: HEADERS })
      .then(r => r.json())
      .then(data => { setOrders(data); setLoading(false) })
  }, [])

  return (
    <ContentLayout header={<Header variant="h1" actions={<Button onClick={() => navigate('/')}>← 商品一覧に戻る</Button>}>注文履歴</Header>}>
      <Table
        loading={loading}
        loadingText="読み込み中..."
        items={orders}
        columnDefinitions={[
          { id: 'id', header: '注文番号', cell: item => `#${item.id}` },
          { id: 'date', header: '注文日', cell: item => new Date(item.created_at).toLocaleDateString('ja-JP') },
          { id: 'total', header: '合計', cell: item => `¥${item.total_price.toLocaleString()}` },
          { id: 'status', header: 'ステータス', cell: item => <Badge color={STATUS_MAP[item.status]}>{item.status}</Badge> },
          { id: 'detail', header: '', cell: item => <Button variant="inline-link" onClick={() => navigate(`/orders/${item.id}`)}>詳細</Button> },
        ]}
        empty={<Box textAlign="center" padding="l">注文履歴がありません</Box>}
      />
    </ContentLayout>
  )
}
