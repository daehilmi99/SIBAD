const db = require('../../../lib/db')
const { requireRole } = require('../../../lib/auth')

export default async function handler(req, res) {
  // allow operator or admin to view queue
  const check = requireRole(req, 'operator')
  if (!check.ok) return res.status(check.status).json({ error: check.error })
  const rows = await db.all('SELECT id,nama,nik,kk,desa,kecamatan,kabupaten,propinsi,status,created_at FROM usulan ORDER BY id DESC')
  res.json({ items: rows })
}
