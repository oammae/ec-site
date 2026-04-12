import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Container from '@cloudscape-design/components/container'
import Header from '@cloudscape-design/components/header'
import Table from '@cloudscape-design/components/table'
import Button from '@cloudscape-design/components/button'
import Box from '@cloudscape-design/components/box'
import SpaceBetween from '@cloudscape-design/components/space-between'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Input from '@cloudscape-design/components/input'

type CartItem = {
  id: number
  quantity: number
  product: { id: number; name: string; price: number }
}

type Cart = {
  id: number
  cart_items: CartItem[]
}

const API_URL = import.meta.env.VITE_API_URL
const HEADERS = { 'Content-Type': 'application/json', 'X-User-Id': 'test-user-1' }

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const fetchCart = () => {
    setLoading(true)
    fetch(`${API_URL}/cart`, { headers: HEADERS })
      .then(r => r.json())
      .then(data => { setCart(data); setLoading(false) })
  }

  useEffect(fetchCart, [])

  const updateQuantity = async (itemId: number, quantity: number) => {
    if (quantity < 1) return
    await fetch(`${API_URL}/cart/items/${itemId}`, {
      method: 'PATCH', headers: HEADERS,
      body: JSON.stringify({ quantity }),
    })
    fetchCart()
  }

  const removeItem = async (itemId: number) => {
    await fetch(`${API_URL}/cart/items/${itemId}`, { method: 'DELETE', headers: HEADERS })
    fetchCart()
  }

  const total = cart?.cart_items.reduce((sum, item) => sum + item.product.price * item.quantity, 0) ?? 0

  return (
    <ContentLayout header={<Header variant="h1" actions={<Button onClick={() => navigate('/')}>← 買い物を続ける</Button>}>カート</Header>}>
      <SpaceBetween size="l">
        <Table
          loading={loading}
          loadingText="読み込み中..."
          items={cart?.cart_items ?? []}
          columnDefinitions={[
            { id: 'name', header: '商品名', cell: item => item.product.name },
            { id: 'price', header: '単価', cell: item => `¥${item.product.price.toLocaleString()}` },
            {
              id: 'quantity', header: '数量',
              cell: item => (
                <SpaceBetween direction="horizontal" size="xs">
                  <Button iconName="subtract-minus" variant="icon" onClick={() => updateQuantity(item.id, item.quantity - 1)} />
                  <Input value={String(item.quantity)} readOnly inputMode="numeric" type="text" />
                  <Button iconName="add-plus" variant="icon" onClick={() => updateQuantity(item.id, item.quantity + 1)} />
                </SpaceBetween>
              ),
            },
            { id: 'subtotal', header: '小計', cell: item => `¥${(item.product.price * item.quantity).toLocaleString()}` },
            { id: 'actions', header: '', cell: item => <Button iconName="close" variant="icon" onClick={() => removeItem(item.id)} /> },
          ]}
          empty={<Box textAlign="center" padding="l">カートは空です</Box>}
        />
        {cart && cart.cart_items.length > 0 && (
          <Container>
            <SpaceBetween direction="horizontal" size="l">
              <Box fontSize="heading-l" fontWeight="bold">合計: ¥{total.toLocaleString()}</Box>
              <Button variant="primary" onClick={async () => {
                const res = await fetch(`${API_URL}/orders`, { method: 'POST', headers: HEADERS })
                if (res.ok) navigate('/orders')
              }}>注文に進む</Button>
            </SpaceBetween>
          </Container>
        )}
      </SpaceBetween>
    </ContentLayout>
  )
}
