import bcrypt from 'bcryptjs'
import db from '../../../lib/db'
import { requireRole, getTokenFromReq, verifyToken } from '../../../lib/auth'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  try {
    const { username, password, role } = JSON.parse(req.body || '{}')
    if (!username || !password) return res.status(400).json({ error: 'username & password required' })

    // allow anyone to register a plain 'user', but creating operator/admin requires admin token
    if (role && role !== 'user') {
      const token = getTokenFromReq(req)
      if (!token) return res.status(401).json({ error: 'admin token required to create operator/admin' })
      const payload = verifyToken(token)
      if (!payload || payload.role !== 'admin') return res.status(403).json({ error: 'admin only' })
    }

    const hashed = bcrypt.hashSync(password, 8)
    await db.run('INSERT INTO users (username, password, role) VALUES (?,?,?)', [username, hashed, role || 'user'])
    res.json({ message: 'created' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'internal' })
  }
}
