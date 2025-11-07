import React from 'react'
import MainContext from './contexts/MainContext'
import Main from './shared/pages/main/Main'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import NotFound from './shared/pages/not_found/NotFound'
import Login from './shared/pages/auth/login/Login'
import ThemeContext from './contexts/ThemeContext'
import LandingPage from './shared/pages/landing_page/LandingPage'
const App = () => {
  return (
    <ThemeContext>
      <MainContext>
        <HashRouter>
          <Routes>
            <Route exact path="/" element={<Navigate to="/login" />} />
            <Route  path="/login" element={<Login />} />
            <Route  path="/main/*" element={<Main />} />
            <Route  path="/landing-page" element={<LandingPage />} />
            <Route path="*/*" element={<Navigate to="/not-found" />} />
            <Route path="/not-found" element={<NotFound />} />
          </Routes>
        </HashRouter>
      </MainContext >
    </ThemeContext>
  )
}

export default App
