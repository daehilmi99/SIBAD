const jwt = require('jsonwebtoken')
const db = require('./db')

const SECRET = process.env.JWT_SECRET || 'dev-secret'

function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '8h' })
}

function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET)
  } catch (e) {
    return null
  }
}

function getTokenFromReq(req) {
  const auth = req.headers && req.headers.authorization
  if (!auth) return null
  const parts = auth.split(' ')
  if (parts.length === 2 && parts[0] === 'Bearer') return parts[1]
  return null
}

function requireRole(req, roleNeeded) {
  const token = getTokenFromReq(req)
  if (!token) return { ok: false, status: 401, error: 'Unauthorized' }
  const payload = verifyToken(token)
  if (!payload) return { ok: false, status: 401, error: 'Invalid token' }
  // role inheritance: admin > operator > user
  const roles = ['user','operator','admin']
  const userRank = roles.indexOf(payload.role)
  const neededRank = roles.indexOf(roleNeeded)
  if (userRank < 0) return { ok: false, status: 403, error: 'Invalid role' }
  if (userRank < neededRank) return { ok: false, status: 403, error: 'Forbidden' }
  return { ok: true, payload }
}

module.exports = { signToken, verifyToken, getTokenFromReq, requireRole }
