import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../../../lib/db'

const SECRET = process.env.JWT_SECRET || 'dev-secret'

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { username, password } = JSON.parse(req.body || '{}')
    if (!username || !password) return res.status(400).json({ error: 'username/password required' })

    const user = await db.get('SELECT * FROM users WHERE username = ?', [username])
    if (!user) return res.status(401).json({ error: 'invalid' })
    const ok = bcrypt.compareSync(password, user.password)
    if (!ok) return res.status(401).json({ error: 'invalid' })
    const token = jwt.sign({ sub: user.id, role: user.role, username: user.username }, SECRET, { expiresIn: '8h' })
    return res.json({ token })
  }
  res.status(405).end()
}
