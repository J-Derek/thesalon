import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// index.html carries homepage tags for link previews, which do not run JavaScript.
// Once the app runs, each page sets its own, so drop the static copies.
document.head.querySelectorAll('[data-static-seo]').forEach((tag) => tag.remove())

// After a new deploy an open tab may ask for a page file that no longer exists: reload once.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('reloadedAt') || 0)
  if (Date.now() - last < 60_000) return
  sessionStorage.setItem('reloadedAt', String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
