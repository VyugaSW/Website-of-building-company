console.log('?? main.jsx загружен!');

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { LanguageProvider } from './context/LanguageContext'
import { AuthProvider } from './context/AuthContext'
import App from './App.jsx'
import './styles/globals.css'

console.log('? React библиотеки загружены');

const rootElement = document.getElementById('root');
console.log('?? Найден root элемент:', rootElement);

if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  console.log('?? React root создан');
  
  root.render(
    <React.StrictMode>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </BrowserRouter>
    </React.StrictMode>
  );
  console.log('? React приложение отрисовано');
} else {
  console.error('? Элемент с id="root" не найден!');
}