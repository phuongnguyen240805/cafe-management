import './styles/fonts.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { LanguageProvider } from './i18n/Language'
import './index.css'
// Global theme variables
import './styles/theme.css'
import './styles/experience.css'
import './styles/site.css'
import './styles/light-glass.css'
import './styles/ritual.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider><App /></LanguageProvider>
  </React.StrictMode>,
)

import './styles/cafe.css'

import './styles/operations.css'

import './styles/customer-account.css'
