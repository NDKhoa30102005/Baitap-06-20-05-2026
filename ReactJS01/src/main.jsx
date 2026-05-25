import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

import {
  createBrowserRouter,
  RouterProvider,
} from 'react-router-dom'
import RegisterPage from './pages/register.jsx'
import UserPage from './pages/user.jsx'
import HomePage from './pages/home.jsx'
import LoginPage from './pages/login.jsx'
import { AuthWrapper } from './components/context/auth.context.jsx'
import ProductDetailPage from './pages/ProductDetail.jsx'
import ProductsPage from './pages/ProductsPage.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <HomePage />
      },
      {
        path: 'product/:productId',
        element: <ProductDetailPage />
      },
      {
        path: 'products',
        element: <ProductsPage />
      },
      {
        path: 'user',
        element: <UserPage />
      }
    ]
  },
  {
    path: 'login',
    element: <LoginPage />
  },
  {
    path: 'register',
    element: <RegisterPage />
  },
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthWrapper>
      <RouterProvider router={router} />
    </AuthWrapper>
  </React.StrictMode>,
)
