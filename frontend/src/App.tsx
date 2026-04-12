import { Routes, Route, useNavigate } from 'react-router-dom'
import '@cloudscape-design/global-styles/index.css'
import TopNavigation from '@cloudscape-design/components/top-navigation'
import { useTheme } from './ThemeProvider'
import ProductList from './pages/ProductList'
import ProductDetail from './pages/ProductDetail'
import CartPage from './pages/CartPage'
import OrdersPage from './pages/OrdersPage'
import OrderDetailPage from './pages/OrderDetailPage'
import AdminProducts from './pages/admin/AdminProducts'
import AdminProductForm from './pages/admin/AdminProductForm'

export default function App() {
  const { darkMode, toggleTheme } = useTheme()
  const navigate = useNavigate()

  return (
    <>
      <TopNavigation
        identity={{ title: 'EC サイト', href: '/', onFollow: (e) => { e.preventDefault(); navigate('/') } }}
        utilities={[
          {
            type: 'button',
            iconName: 'share',
            text: 'カート',
            onClick: () => navigate('/cart'),
          },
          {
            type: 'button',
            iconName: 'file',
            text: '注文履歴',
            onClick: () => navigate('/orders'),
          },
          {
            type: 'button',
            iconName: 'settings',
            text: '管理',
            onClick: () => navigate('/admin/products'),
          },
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
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/products/new" element={<AdminProductForm />} />
          <Route path="/admin/products/:id/edit" element={<AdminProductForm />} />
        </Routes>
      </div>
    </>
  )
}
