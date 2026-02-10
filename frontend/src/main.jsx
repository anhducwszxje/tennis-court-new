import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import viVN from 'antd/locale/vi_VN'
import App from './App.jsx'
import { AppProvider } from './context/AppContext.jsx'
import './index.css'

// config theme Ant Design theo style Fuzio
const theme = {
  token: {
    // màu chính - xanh lá tennis
    colorPrimary: '#c9f31d',
    colorPrimaryHover: '#b8e019',

    // màu nền - dark theme
    colorBgBase: '#0a0a0a',
    colorBgContainer: '#141414',
    colorBgElevated: '#1a1a1a',

    // màu chữ
    colorText: '#ffffff',
    colorTextSecondary: '#a0a0a0',
    colorTextTertiary: '#666666',

    // border
    colorBorder: '#333333',
    colorBorderSecondary: '#222222',

    // font
    fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontSize: 14,

    // bo góc
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 6,

    // spacing
    padding: 16,
    paddingLG: 24,
    paddingSM: 12,
  },
  components: {
    Button: {
      primaryColor: '#0a0a0a',
      colorPrimaryHover: '#b8e019',
      fontWeight: 600,
    },
    Input: {
      colorBgContainer: '#1a1a1a',
      colorBorder: '#333333',
    },
    Card: {
      colorBgContainer: '#141414',
    },
    Menu: {
      colorBgContainer: 'transparent',
      colorText: '#ffffff',
    },
  },
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ConfigProvider theme={theme} locale={viVN}>
        <AppProvider>
          <App />
        </AppProvider>
      </ConfigProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
