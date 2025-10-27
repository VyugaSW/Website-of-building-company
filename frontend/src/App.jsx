import React, { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useTheme } from './context/ThemeContext'
import { useApi } from './hooks/useApi'
import { apiService } from './services/api'
import Header from './components/common/Header/Header'
import Footer from './components/common/Footer/Footer'
import Loading from './components/common/Loading/Loading'

// Lazy loading for pages
const Home = React.lazy(() => import('./pages/Home/Home'))
const About = React.lazy(() => import('./pages/About/About'))
const Services = React.lazy(() => import('./pages/Services/Services'))
const Projects = React.lazy(() => import('./pages/Projects/Projects'))
const Clients = React.lazy(() => import('./pages/Clients/Clients'))
const Investors = React.lazy(() => import('./pages/Investors/Investors'))
const Partners = React.lazy(() => import('./pages/Partners/Partners'))
const Contact = React.lazy(() => import('./pages/Contact/Contact'))
const Admin = React.lazy(() => import('./pages/Admin/Admin'))
const Login = React.lazy(() => import('./pages/Login/Login'))
const News = React.lazy(() => import('./pages/News/News'))

const DocumentTitle = () => {
  const { data: settings } = useApi(apiService.getSettings, {})
  
  useEffect(() => {
    if (settings.site_title) {
      document.title = settings.site_title
    } else {
      document.title = 'MyCompany - Construction'
    }
  }, [settings.site_title])
  
  return null
}

function App() {
  const { theme } = useTheme()

  return (
    <>
    <DocumentTitle />
    <div className={`app ${theme}`}>
      <Header />
      <main className="main-content">
        <React.Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/investors" element={<Investors />} />
            <Route path="/partners" element={<Partners />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin/*" element={<Admin />} />
            <Route path="/login" element={<Login />} />
            <Route path="/news" element={<News />} />
          </Routes>
        </React.Suspense>
      </main>
      <Footer />
    </div>
    </>
  )
}

export default App