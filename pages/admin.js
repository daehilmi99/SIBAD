import { useEffect, useState } from 'react'

export default function Admin() {
  const [list, setList] = useState([])
  const [msg, setMsg] = useState('')

  useEffect(() => { fetchList() }, [])

  function getAuthOpts() {
    const token = typeof window !== 'undefined' ? localStorage.getItem('sibad_token') : null
    return token ? { headers: { Authorization: 'Bearer ' + token } } : {}
  }

  async function fetchList() {
    const opts = getAuthOpts()
    const res = await fetch('/api/usulan/queue', opts)
    if (!res.ok) {
      setMsg('Unauthorized. Silakan login di /login')
      setList([])
      return
    }
    const data = await res.json()
    setList(data.items || [])
  }

  async function download(format) {
    const opts = getAuthOpts()
    const res = await fetch('/api/usulan/download?format=' + format, { headers: opts.headers })
    if (!res.ok) {
      setMsg('Download forbidden. Pastikan Anda user admin.')
      return
    }
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `usulan.${format === 'excel' ? 'xlsx' : 'pdf'}`
    a.click()
  }

  return (
    <div className="container">
      <h2>Admin - Daftar Antri Usulan</h2>
      <p>{msg}</p>
      <div className="card" style={{ marginTop: 12 }}>
        <h3>Buat User / Operator</h3>
        <form onSubmit={async (e) => {
          e.preventDefault()
          const username = e.target.username.value
          const password = e.target.password.value
          const role = e.target.role.value
          const token = localStorage.getItem('sibad_token')
          const res = await fetch('/api/auth/register', { method: 'POST', body: JSON.stringify({ username, password, role }), headers: token ? { 'Content-Type':'application/json', Authorization: 'Bearer ' + token } : { 'Content-Type':'application/json' } })
          if (res.ok) { alert('created') } else { const d = await res.json(); alert('error: ' + (d.error||'failed')) }
        }}>
          <label>Username<input name="username" required /></label>
          <label>Password<input name="password" type="password" required /></label>
          <label>Role<select name="role"><option value="user">user</option><option value="operator">operator</option><option value="admin">admin</option></select></label>
          <button type="submit">Buat</button>
        </form>
      </div>
      <div style={{ marginBottom: 12 }}>
        <a href="/login">Login</a>
        <button onClick={() => download('excel')}>Download Excel</button>
        <button onClick={() => download('pdf')}>Download PDF</button>
      </div>
      <table>
        <thead><tr><th>ID</th><th>Nama</th><th>NIK</th><th>KK</th><th>Status</th></tr></thead>
        <tbody>
          {list.map(r => (
            <tr key={r.id}><td>{r.id}</td><td>{r.nama}</td><td>{r.nik}</td><td>{r.kk}</td><td>{r.status}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
