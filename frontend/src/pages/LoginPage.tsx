import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthProvider'
import Container from '@cloudscape-design/components/container'
import Header from '@cloudscape-design/components/header'
import Form from '@cloudscape-design/components/form'
import FormField from '@cloudscape-design/components/form-field'
import Input from '@cloudscape-design/components/input'
import Button from '@cloudscape-design/components/button'
import SpaceBetween from '@cloudscape-design/components/space-between'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Flashbar from '@cloudscape-design/components/flashbar'
import Tabs from '@cloudscape-design/components/tabs'

export default function LoginPage() {
  const { signIn, signUp, confirmSignUp } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmCode, setConfirmCode] = useState('')
  const [needsConfirm, setNeedsConfirm] = useState(false)
  const [flash, setFlash] = useState<{ type: 'success' | 'error'; content: string }[]>([])

  const handleSignIn = async () => {
    try {
      await signIn(email, password)
      navigate('/')
    } catch (err: any) {
      setFlash([{ type: 'error', content: err.message }])
    }
  }

  const handleSignUp = async () => {
    try {
      await signUp(email, password)
      setNeedsConfirm(true)
      setFlash([{ type: 'success', content: '確認コードをメールに送信しました' }])
    } catch (err: any) {
      setFlash([{ type: 'error', content: err.message }])
    }
  }

  const handleConfirm = async () => {
    try {
      await confirmSignUp(email, confirmCode)
      setFlash([{ type: 'success', content: '登録完了！ログインしてください' }])
      setNeedsConfirm(false)
    } catch (err: any) {
      setFlash([{ type: 'error', content: err.message }])
    }
  }

  return (
    <ContentLayout header={<Header variant="h1">アカウント</Header>}>
      <SpaceBetween size="l">
        {flash.length > 0 && (
          <Flashbar items={flash.map((f, i) => ({ ...f, id: String(i), dismissible: true, onDismiss: () => setFlash([]) }))} />
        )}
        {needsConfirm ? (
          <Container header={<Header>メール確認</Header>}>
            <Form actions={<Button variant="primary" onClick={handleConfirm}>確認</Button>}>
              <SpaceBetween size="m">
                <FormField label="確認コード">
                  <Input value={confirmCode} onChange={({ detail }) => setConfirmCode(detail.value)} />
                </FormField>
              </SpaceBetween>
            </Form>
          </Container>
        ) : (
          <Tabs tabs={[
            {
              id: 'signin', label: 'ログイン',
              content: (
                <Container>
                  <Form actions={<Button variant="primary" onClick={handleSignIn}>ログイン</Button>}>
                    <SpaceBetween size="m">
                      <FormField label="メールアドレス">
                        <Input value={email} onChange={({ detail }) => setEmail(detail.value)} type="email" />
                      </FormField>
                      <FormField label="パスワード">
                        <Input value={password} onChange={({ detail }) => setPassword(detail.value)} type="password" />
                      </FormField>
                    </SpaceBetween>
                  </Form>
                </Container>
              ),
            },
            {
              id: 'signup', label: '新規登録',
              content: (
                <Container>
                  <Form actions={<Button variant="primary" onClick={handleSignUp}>登録</Button>}>
                    <SpaceBetween size="m">
                      <FormField label="メールアドレス">
                        <Input value={email} onChange={({ detail }) => setEmail(detail.value)} type="email" />
                      </FormField>
                      <FormField label="パスワード（8文字以上、大文字・数字含む）">
                        <Input value={password} onChange={({ detail }) => setPassword(detail.value)} type="password" />
                      </FormField>
                    </SpaceBetween>
                  </Form>
                </Container>
              ),
            },
          ]} />
        )}
      </SpaceBetween>
    </ContentLayout>
  )
}
