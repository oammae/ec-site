import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'

type Product = {
  id: number
  name: string
  description: string
  price: number
  image_url: string | null
  category: { id: number; name: string }
}

const API_URL = 'http://localhost:3000/api'

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState<Product | null>(null)

  useEffect(() => {
    fetch(`${API_URL}/products/${id}`)
      .then(res => res.json())
      .then(data => setProduct(data))
  }, [id])

  if (!product) return <p>読み込み中...</p>

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <Link to="/">← 商品一覧に戻る</Link>
      <h1>{product.name}</h1>
      <p style={{ color: '#666' }}>{product.category.name}</p>
      <p>{product.description}</p>
      <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>¥{product.price.toLocaleString()}</p>
      <button style={{ padding: '12px 24px', fontSize: '1rem', cursor: 'pointer' }}>
        カートに追加
      </button>
    </div>
  )
}
