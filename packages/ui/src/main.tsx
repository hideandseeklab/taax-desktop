import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles.css'

declare global {
  interface Window {
    /** Set by the desktop preload script. Other hosts use the browser's language. */
    systemLanguage?: string
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App systemLanguage={window.systemLanguage ?? navigator.language} />
  </StrictMode>,
)
