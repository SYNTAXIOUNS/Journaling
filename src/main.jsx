import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { GlowlyProvider } from './context/GlowlyContext'
import { ThemeProvider } from './context/ThemeContext'
import ErrorBoundary from './components/ErrorBoundary'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <GlowlyProvider>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </GlowlyProvider>
    </ErrorBoundary>
  </StrictMode>,
)
