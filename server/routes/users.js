import { Router } from 'express'
import db from '../db/index.js'
import { authenticate, requireRole } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

const PUBLIC_COLUMNS = 'id, name, email, role, pharmacy_id, created_at'

router.get(
  '/',
  authenticate,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(`SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY id`)
    res.json(rows)
  }),
)

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [req.user.id])
    if (!rows[0]) return res.status(404).json({ error: 'User not found.' })
    res.json(rows[0])
  }),
)

router.get(
  '/:id',
  authenticate,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [req.params.id])
    if (!rows[0]) return res.status(404).json({ error: 'User not found.' })
    res.json(rows[0])
  }),
)

router.put(
  '/:id',
  authenticate,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { rows: currentRows } = await db.query('SELECT * FROM users WHERE id = $1', [req.params.id])
    const current = currentRows[0]
    if (!current) return res.status(404).json({ error: 'User not found.' })

    const { name, role, pharmacy_id } = req.body || {}
    const { rows } = await db.query(
      `UPDATE users SET name = $1, role = $2, pharmacy_id = $3 WHERE id = $4
       RETURNING ${PUBLIC_COLUMNS}`,
      [name ?? current.name, role ?? current.role, pharmacy_id ?? current.pharmacy_id, req.params.id],
    )
    res.json(rows[0])
  }),
)

router.delete(
  '/:id',
  authenticate,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const result = await db.query('DELETE FROM users WHERE id = $1', [req.params.id])
    if (result.rowCount === 0) return res.status(404).json({ error: 'User not found.' })
    res.status(204).end()
  }),
)

export default router
