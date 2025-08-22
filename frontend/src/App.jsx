import React, { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const navigate = useNavigate()

  useEffect(() => {
    if (!token) navigate('/login')
  }, [token])

  return (
    <Routes>
      <Route path="/login" element={<Login onLogin={(t) => { localStorage.setItem('token', t); setToken(t); }} />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={token ? <Dashboard token={token} /> : <Navigate to="/login" />} />
    </Routes>
  )
}
export default App
