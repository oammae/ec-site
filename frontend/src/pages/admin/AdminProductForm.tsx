import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Container from '@cloudscape-design/components/container'
import Header from '@cloudscape-design/components/header'
import Form from '@cloudscape-design/components/form'
import FormField from '@cloudscape-design/components/form-field'
import Input from '@cloudscape-design/components/input'
import Textarea from '@cloudscape-design/components/textarea'
import Select from '@cloudscape-design/components/select'
import Button from '@cloudscape-design/components/button'
import SpaceBetween from '@cloudscape-design/components/space-between'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Box from '@cloudscape-design/components/box'

type Category = { id: number; name: string }

const API_URL = `${import.meta.env.VITE_API_URL}/admin`

export default function AdminProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    fetch(`${API_URL}/categories`).then(r => r.json()).then(setCategories)
    if (isEdit) {
      fetch(`${API_URL}/products/${id}`).then(r => r.json()).then(p => {
        setName(p.name)
        setDescription(p.description)
        setPrice(String(p.price))
        setCategoryId(String(p.category.id))
        setImageUrl(p.image_url)
      })
    }
  }, [id])

  const handleImageUpload = async (file: File) => {
    setUploading(true)
    // 1. Presigned URL を取得
    const res = await fetch(`${API_URL}/presigned_url?filename=${file.name}&content_type=${file.type}`)
    const { upload_url, image_url } = await res.json()

    // 2. S3 に直接アップロード
    await fetch(upload_url, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
    })

    setImageUrl(image_url)
    setUploading(false)
  }

  const handleSubmit = async () => {
    const body = { name, description, price: Number(price), category_id: Number(categoryId), image_url: imageUrl }
    const url = isEdit ? `${API_URL}/products/${id}` : `${API_URL}/products`
    const method = isEdit ? 'PATCH' : 'POST'
    const res = await fetch(url, {
      method, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (res.ok) navigate('/admin/products')
  }

  return (
    <ContentLayout header={<Header variant="h1">{isEdit ? '商品を編集' : '商品を追加'}</Header>}>
      <Container>
        <Form actions={
          <SpaceBetween direction="horizontal" size="xs">
            <Button variant="link" onClick={() => navigate('/admin/products')}>キャンセル</Button>
            <Button variant="primary" onClick={handleSubmit}>保存</Button>
          </SpaceBetween>
        }>
          <SpaceBetween size="l">
            <FormField label="商品名">
              <Input value={name} onChange={({ detail }) => setName(detail.value)} />
            </FormField>
            <FormField label="説明">
              <Textarea value={description} onChange={({ detail }) => setDescription(detail.value)} />
            </FormField>
            <FormField label="価格">
              <Input value={price} onChange={({ detail }) => setPrice(detail.value)} type="number" />
            </FormField>
            <FormField label="カテゴリ">
              <Select
                selectedOption={categoryId ? { value: categoryId, label: categories.find(c => c.id === Number(categoryId))?.name ?? '' } : null}
                onChange={({ detail }) => setCategoryId(detail.selectedOption.value ?? null)}
                options={categories.map(c => ({ value: String(c.id), label: c.name }))}
                placeholder="カテゴリを選択"
              />
            </FormField>
            <FormField label="商品画像">
              <SpaceBetween size="s">
                <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0])} />
                {uploading && <Box>アップロード中...</Box>}
                {imageUrl && <img src={imageUrl} alt="プレビュー" style={{ maxWidth: '200px', borderRadius: '8px' }} />}
              </SpaceBetween>
            </FormField>
          </SpaceBetween>
        </Form>
      </Container>
    </ContentLayout>
  )
}
