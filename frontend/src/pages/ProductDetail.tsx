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
import Textarea from '@cloudscape-design/components/textarea'
import FormField from '@cloudscape-design/components/form-field'
import Form from '@cloudscape-design/components/form'

type Product = {
  id: number; name: string; description: string; price: number
  image_url: string | null; category: { id: number; name: string }
  average_rating: number | null; review_count: number
  is_favorited: boolean; favorite_id: number | null
}

type Review = {
  id: number; user_id: string; rating: number
  comment: string | null; created_at: string
}

const API_URL = import.meta.env.VITE_API_URL
const HEADERS: Record<string, string> = { 'X-User-Id': 'test-user-1' }

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState<Product | null>(null)
  const [flash, setFlash] = useState<{ type: 'success' | 'error'; content: string }[]>([])

  // レビュー state
  const [reviews, setReviews] = useState<Review[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')

  // お気に入り state
  const [isFavorited, setIsFavorited] = useState(false)
  const [favoriteId, setFavoriteId] = useState<number | null>(null)

  useEffect(() => {
    fetch(`${API_URL}/products/${id}`, { headers: HEADERS })
      .then(r => r.json())
      .then((data: Product) => {
        setProduct(data)
        setIsFavorited(data.is_favorited)
        setFavoriteId(data.favorite_id)
      })
  }, [id])

  const fetchReviews = (offset = 0) => {
    fetch(`${API_URL}/products/${id}/reviews?limit=5&offset=${offset}`)
      .then(r => r.json())
      .then(data => {
        if (offset === 0) setReviews(data.reviews)
        else setReviews(prev => [...prev, ...data.reviews])
        setTotalCount(data.total_count)
      })
  }

  useEffect(() => { fetchReviews() }, [id])

  const addToCart = async () => {
    const res = await fetch(`${API_URL}/cart/items`, {
      method: 'POST',
      headers: { ...HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: product!.id, quantity: 1 }),
    })
    if (res.ok) {
      setFlash([{ type: 'success', content: 'カートに追加しました' }])
    } else {
      setFlash([{ type: 'error', content: 'エラーが発生しました' }])
    }
  }

  const submitReview = async () => {
    if (rating === 0) {
      setFlash([{ type: 'error', content: '評価を選択してください' }])
      return
    }
    const res = await fetch(`${API_URL}/products/${id}/reviews`, {
      method: 'POST',
      headers: { ...HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating, comment }),
    })
    if (res.ok) {
      setRating(0)
      setComment('')
      setFlash([{ type: 'success', content: 'レビューを投稿しました' }])
      fetchReviews()
      // 平均評価を更新
      fetch(`${API_URL}/products/${id}`, { headers: HEADERS })
        .then(r => r.json())
        .then(setProduct)
    } else {
      const data = await res.json()
      setFlash([{ type: 'error', content: data.errors?.join(', ') || 'エラーが発生しました' }])
    }
  }

  const toggleFavorite = async () => {
    if (isFavorited && favoriteId) {
      await fetch(`${API_URL}/favorites/${favoriteId}`, { method: 'DELETE', headers: HEADERS })
      setIsFavorited(false)
      setFavoriteId(null)
    } else {
      const res = await fetch(`${API_URL}/favorites`, {
        method: 'POST',
        headers: { ...HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: product!.id }),
      })
      if (res.ok) {
        const fav = await res.json()
        setIsFavorited(true)
        setFavoriteId(fav.id)
      }
    }
  }

  const renderStars = (value: number, interactive = false) => {
    return (
      <SpaceBetween direction="horizontal" size="xxxs">
        {[1, 2, 3, 4, 5].map(i => (
          <span
            key={i}
            data-testid={interactive ? `rating-star-${i}` : undefined}
            onClick={interactive ? () => setRating(i) : undefined}
            style={{ cursor: interactive ? 'pointer' : 'default', fontSize: '20px', color: i <= value ? '#f5a623' : '#ccc' }}
          >
            {i <= value ? '★' : '☆'}
          </span>
        ))}
      </SpaceBetween>
    )
  }

  if (!product) return <Box textAlign="center" padding="l">読み込み中...</Box>

  return (
    <ContentLayout
      header={
        <Header
          variant="h1"
          actions={
            <SpaceBetween direction="horizontal" size="xs">
              <Button onClick={() => navigate('/')}>← 商品一覧に戻る</Button>
              <Button
                data-testid="favorite-toggle-button"
                iconName={isFavorited ? 'heart-filled' : 'heart'}
                onClick={toggleFavorite}
              >
                {isFavorited ? 'お気に入り解除' : 'お気に入り'}
              </Button>
            </SpaceBetween>
          }
        >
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
              {product.average_rating && (
                <div>
                  <Box variant="awsui-key-label">平均評価</Box>
                  <SpaceBetween direction="horizontal" size="xs">
                    {renderStars(Math.round(product.average_rating))}
                    <Box>{product.average_rating} / 5.0（{product.review_count}件）</Box>
                  </SpaceBetween>
                </div>
              )}
              <Button data-testid="add-to-cart-button" variant="primary" iconName="add-plus" onClick={addToCart}>カートに追加</Button>
            </SpaceBetween>
          </ColumnLayout>
        </Container>

        <Container header={<Header>レビューを投稿</Header>}>
          <Form actions={<Button data-testid="submit-review-button" variant="primary" onClick={submitReview}>投稿する</Button>}>
            <SpaceBetween size="m">
              <FormField label="評価">
                {renderStars(rating, true)}
              </FormField>
              <FormField label="コメント">
                <Textarea
                  data-testid="review-comment-input"
                  value={comment}
                  onChange={({ detail }) => setComment(detail.value)}
                  placeholder="レビューコメントを入力..."
                />
              </FormField>
            </SpaceBetween>
          </Form>
        </Container>

        <Container header={<Header>レビュー（{totalCount}件）</Header>}>
          {reviews.length === 0 ? (
            <Box textAlign="center" padding="l">まだレビューはありません</Box>
          ) : (
            <SpaceBetween size="m">
              {reviews.map(review => (
                <div key={review.id} data-testid={`review-item-${review.id}`}>
                  <SpaceBetween size="xxs">
                    <SpaceBetween direction="horizontal" size="xs">
                      {renderStars(review.rating)}
                      <Box color="text-status-inactive">{review.user_id}</Box>
                      <Box color="text-status-inactive">{new Date(review.created_at).toLocaleDateString('ja-JP')}</Box>
                    </SpaceBetween>
                    {review.comment && <Box>{review.comment}</Box>}
                  </SpaceBetween>
                </div>
              ))}
              {reviews.length < totalCount && (
                <Box textAlign="center">
                  <Button data-testid="load-more-reviews-button" onClick={() => fetchReviews(reviews.length)}>もっと見る</Button>
                </Box>
              )}
            </SpaceBetween>
          )}
        </Container>
      </SpaceBetween>
    </ContentLayout>
  )
}
