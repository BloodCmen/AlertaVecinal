import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App.jsx'
import 'leaflet/dist/leaflet.css'
import './styles.css'
import { registerOfflineShell } from '../public/register.js'

registerOfflineShell()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
