import { useState } from 'react'
import { useRouter } from 'next/router'

export default function Login() {
  const [msg, setMsg] = useState('')
  const router = useRouter()

  async function submit(e) {
    e.preventDefault()
    const body = { username: e.target.username.value, password: e.target.password.value }
    setMsg('Logging in...')
    const res = await fetch('/api/auth', { method: 'POST', body: JSON.stringify(body) })
    const data = await res.json()
    if (res.ok && data.token) {
      localStorage.setItem('sibad_token', data.token)
      setMsg('Login sukses')
      router.push('/admin')
    } else setMsg('Error: ' + (data.error || 'login failed'))
  }

  return (
    <div>
      <h2 style={{marginTop:0}}>Login</h2>
      <form onSubmit={submit}>
        <label>Username<input name="username" required /></label>
        <label>Password<input name="password" type="password" required /></label>
        <button type="submit">Login</button>
      </form>
      <p className="muted">{msg}</p>
    </div>
  )
}
