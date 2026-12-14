import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/tokens.css'
import './styles/base.css'
import AppRoutes from './App.jsx'

document.documentElement.classList.add('js')

createRoot(document.getElementById('root')).render(
  <StrictMode><BrowserRouter><AppRoutes /></BrowserRouter></StrictMode>
)
