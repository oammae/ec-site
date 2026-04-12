import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

type Category = {
  id: number
  name: string
}

type Product = {
  id: number
  name: string
  description: string
  price: number
  image_url: string | null
  category: Category
}

const API_URL = 'http://localhost:3000/api'

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then(res => res.json())
      .then(data => {
        setProducts(data)
        setLoading(false)
      })
  }, [])

  if (loading) return <p>読み込み中...</p>

  return (
    <div>
      <h1>EC サイト</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        {products.map(product => (
          <Link to={`/products/${product.id}`} key={product.id} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ border: '1px solid #ccc', padding: '16px', borderRadius: '8px' }}>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
              <p style={{ fontWeight: 'bold' }}>¥{product.price.toLocaleString()}</p>
              <p style={{ color: '#666' }}>{product.category.name}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
