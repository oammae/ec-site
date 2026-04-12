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

type Category = { id: number; name: string }

const API_URL = 'http://localhost:3000/api/admin'

export default function AdminProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])

  useEffect(() => {
    fetch(`${API_URL}/categories`).then(r => r.json()).then(setCategories)
    if (isEdit) {
      fetch(`${API_URL}/products/${id}`).then(r => r.json()).then(p => {
        setName(p.name)
        setDescription(p.description)
        setPrice(String(p.price))
        setCategoryId(String(p.category.id))
      })
    }
  }, [id])

  const handleSubmit = async () => {
    const body = { name, description, price: Number(price), category_id: Number(categoryId) }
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
          </SpaceBetween>
        </Form>
      </Container>
    </ContentLayout>
  )
}
