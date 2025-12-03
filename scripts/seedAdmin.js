const db = require('../lib/db')
const bcrypt = require('bcryptjs')

;(async function seed() {
  const username = process.env.SEED_ADMIN_USER || 'admin'
  const pass = process.env.SEED_ADMIN_PASS || 'password'
  const role = 'admin'
  const hashed = bcrypt.hashSync(pass, 8)
  try {
    const exists = await db.get('SELECT * FROM users WHERE username = ?', [username])
    if (exists) {
      console.log('Admin user already exists')
      return
    }
    await db.run('INSERT INTO users (username, password, role) VALUES (?,?,?)', [username, hashed, role])
    console.log('Seeded admin user:', username)
  } catch (e) {
    console.error(e)
  }
})()
