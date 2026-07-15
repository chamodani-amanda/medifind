import { Router } from 'express'
import db from '../db/index.js'
import { authenticate, requireRole } from '../middleware/auth.js'

const router = Router()

const PUBLIC_COLUMNS = 'id, name, email, role, pharmacy_id, created_at'

router.get('/', authenticate, requireRole('admin'), (req, res) => {
  res.json(db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY id`).all())
})

router.get('/me', authenticate, (req, res) => {
  const user = db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ?`).get(req.user.id)
  if (!user) return res.status(404).json({ error: 'User not found.' })
  res.json(user)
})

router.get('/:id', authenticate, requireRole('admin'), (req, res) => {
  const user = db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ?`).get(req.params.id)
  if (!user) return res.status(404).json({ error: 'User not found.' })
  res.json(user)
})

router.put('/:id', authenticate, requireRole('admin'), (req, res) => {
  const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'User not found.' })

  const { name, role, pharmacy_id } = req.body || {}
  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id)

  db.prepare('UPDATE users SET name = ?, role = ?, pharmacy_id = ? WHERE id = ?').run(
    name ?? current.name,
    role ?? current.role,
    pharmacy_id ?? current.pharmacy_id,
    req.params.id,
  )
  res.json(db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ?`).get(req.params.id))
})

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id)
  if (result.changes === 0) return res.status(404).json({ error: 'User not found.' })
  res.status(204).end()
})

export default router
