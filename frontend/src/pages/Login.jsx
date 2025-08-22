import React, { useState } from 'react'
import { api } from '../api'
import { Link, useNavigate } from 'react-router-dom'

export default function Login({ onLogin }){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    try {
      const res = await api.post('/auth/login', {email, password})
      const token = res.data.access_token
      onLogin(token)
      navigate('/')
    } catch (err) {
      setError(err?.response?.data?.detail || 'Login failed')
    }
  }

  return (
    <div style={{maxWidth: 420, margin: '5rem auto', fontFamily: 'Inter, system-ui'}}>
      <h2>Sign in</h2>
      <form onSubmit={submit}>
        <label>Email</label>
        <input type="email" value={email} onChange={e=>setEmail(e.target.value)} style={{width:'100%'}} />
        <label>Password</label>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} style={{width:'100%'}} />
        <button type="submit" style={{marginTop: 12}}>Login</button>
      </form>
      {error && <p style={{color:'red'}}>{error}</p>}
      <p>New here? <Link to="/register">Create account</Link></p>
    </div>
  )
}
