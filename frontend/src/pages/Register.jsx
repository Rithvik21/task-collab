import React, { useState } from 'react'
import { api } from '../api'
import { Link, useNavigate } from 'react-router-dom'

export default function Register(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/auth/register', {email, password})
      setMsg('Registered! You can now log in.')
      setError('')
      setTimeout(()=>navigate('/login'), 800)
    } catch (err) {
      setError(err?.response?.data?.detail || 'Registration failed')
    }
  }

  return (
    <div style={{maxWidth: 420, margin: '5rem auto', fontFamily: 'Inter, system-ui'}}>
      <h2>Create account</h2>
      <form onSubmit={submit}>
        <label>Email</label>
        <input type="email" value={email} onChange={e=>setEmail(e.target.value)} style={{width:'100%'}} />
        <label>Password</label>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} style={{width:'100%'}} />
        <button type="submit" style={{marginTop: 12}}>Register</button>
      </form>
      {msg && <p style={{color:'green'}}>{msg}</p>}
      {error && <p style={{color:'red'}}>{error}</p>}
      <p>Already have an account? <Link to="/login">Sign in</Link></p>
    </div>
  )
}
