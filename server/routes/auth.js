import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../db/index.js'
import { JWT_SECRET } from '../middleware/auth.js'

const router = Router()

function toPublicUser(user) {
  const { password_hash, ...publicUser } = user
  return publicUser
}

router.post('/register', (req, res) => {
  const { name, email, password, role } = req.body || {}
  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ error: 'Name, email, and password are all required.', error_code: 'VALIDATION_REQUIRED_FIELDS' })
  }
  const allowedRole = role === 'pharmacist' ? 'pharmacist' : 'customer'

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
  if (existing) {
    return res
      .status(409)
      .json({ error: 'An account with that email already exists.', error_code: 'EMAIL_TAKEN' })
  }

  const password_hash = bcrypt.hashSync(password, 10)
  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name, email, password_hash, allowedRole)

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid)
  const token = jwt.sign({ id: user.id, role: user.role, pharmacy_id: user.pharmacy_id }, JWT_SECRET, {
    expiresIn: '7d',
  })
  res.status(201).json({ token, user: toPublicUser(user) })
})

router.post('/login', (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    return res
      .status(400)
      .json({ error: 'Email and password are required.', error_code: 'VALIDATION_REQUIRED_FIELDS' })
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Incorrect email or password.', error_code: 'INVALID_CREDENTIALS' })
  }

  const token = jwt.sign({ id: user.id, role: user.role, pharmacy_id: user.pharmacy_id }, JWT_SECRET, {
    expiresIn: '7d',
  })
  res.json({ token, user: toPublicUser(user) })
})

export default router
