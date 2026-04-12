import { Routes, Route } from 'react-router-dom'
import '@cloudscape-design/global-styles/index.css'
import TopNavigation from '@cloudscape-design/components/top-navigation'
import { useTheme } from './ThemeProvider'
import ProductList from './pages/ProductList'
import ProductDetail from './pages/ProductDetail'

export default function App() {
  const { darkMode, toggleTheme } = useTheme()

  return (
    <>
      <TopNavigation
        identity={{ title: 'EC サイト', href: '/' }}
        utilities={[
          {
            type: 'button',
            iconName: darkMode ? 'star-filled' : 'star',
            text: darkMode ? 'ライトモード' : 'ダークモード',
            onClick: toggleTheme,
          },
        ]}
      />
      <div style={{ padding: '20px' }}>
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/products/:id" element={<ProductDetail />} />
        </Routes>
      </div>
    </>
  )
}
