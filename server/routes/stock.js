import { Router } from 'express'
import db from '../db/index.js'
import { authenticate, requireRole } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()
const VALID_STATUSES = ['in_stock', 'low_stock', 'out_of_stock']
// Matches the SQLite `datetime('now')` format the schema/client used to rely on.
const NOW_UTC_TEXT = "to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS')"

function canManageStock(user, pharmacyId) {
  if (!user) return false
  if (user.role === 'admin') return true
  return user.role === 'pharmacist' && Number(user.pharmacy_id) === Number(pharmacyId)
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { pharmacy_id, medicine_id } = req.query
    let query = `
      SELECT ps.*, p.name AS pharmacy_name, m.brand_name, m.generic_name
      FROM pharmacy_stock ps
      JOIN pharmacies p ON p.id = ps.pharmacy_id
      JOIN medicines m ON m.id = ps.medicine_id
      WHERE 1 = 1
    `
    const params = []
    if (pharmacy_id) {
      params.push(pharmacy_id)
      query += ` AND ps.pharmacy_id = $${params.length}`
    }
    if (medicine_id) {
      params.push(medicine_id)
      query += ` AND ps.medicine_id = $${params.length}`
    }
    const { rows } = await db.query(query, params)
    res.json(rows)
  }),
)

// Upsert used by the pharmacist dashboard's instant toggle: one call regardless
// of whether a stock row already exists for this pharmacy+medicine pair.
router.put(
  '/upsert',
  authenticate,
  requireRole('pharmacist', 'admin'),
  asyncHandler(async (req, res) => {
    const { pharmacy_id, medicine_id, availability_status, price } = req.body || {}
    if (!pharmacy_id || !medicine_id || !availability_status) {
      return res.status(400).json({
        error: 'pharmacy_id, medicine_id, and availability_status are required.',
        error_code: 'VALIDATION_REQUIRED_FIELDS',
      })
    }
    if (!canManageStock(req.user, pharmacy_id)) {
      return res
        .status(403)
        .json({ error: "You don't have permission to update stock for this pharmacy.", error_code: 'FORBIDDEN' })
    }
    if (!VALID_STATUSES.includes(availability_status)) {
      return res
        .status(400)
        .json({ error: `Status must be one of: ${VALID_STATUSES.join(', ')}.`, error_code: 'INVALID_STATUS' })
    }

    const { rows } = await db.query(
      `INSERT INTO pharmacy_stock (pharmacy_id, medicine_id, availability_status, price)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (pharmacy_id, medicine_id) DO UPDATE SET
         availability_status = EXCLUDED.availability_status,
         price = EXCLUDED.price,
         last_updated = ${NOW_UTC_TEXT}
       RETURNING *`,
      [pharmacy_id, medicine_id, availability_status, price ?? null],
    )

    res.json(rows[0])
  }),
)

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { rows } = await db.query('SELECT * FROM pharmacy_stock WHERE id = $1', [req.params.id])
    if (!rows[0]) return res.status(404).json({ error: 'Stock entry not found.' })
    res.json(rows[0])
  }),
)

router.post(
  '/',
  authenticate,
  requireRole('pharmacist', 'admin'),
  asyncHandler(async (req, res) => {
    const { pharmacy_id, medicine_id, availability_status, price } = req.body || {}
    if (!pharmacy_id || !medicine_id) {
      return res.status(400).json({ error: 'pharmacy_id and medicine_id are required.' })
    }
    if (!canManageStock(req.user, pharmacy_id)) {
      return res.status(403).json({ error: "You don't have permission to update stock for this pharmacy." })
    }
    if (availability_status && !VALID_STATUSES.includes(availability_status)) {
      return res.status(400).json({ error: `Status must be one of: ${VALID_STATUSES.join(', ')}.` })
    }

    try {
      const { rows } = await db.query(
        `INSERT INTO pharmacy_stock (pharmacy_id, medicine_id, availability_status, price)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [pharmacy_id, medicine_id, availability_status ?? 'out_of_stock', price ?? null],
      )
      res.status(201).json(rows[0])
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ error: 'A stock entry for this pharmacy and medicine already exists.' })
      }
      throw err
    }
  }),
)

router.put(
  '/:id',
  authenticate,
  requireRole('pharmacist', 'admin'),
  asyncHandler(async (req, res) => {
    const { rows: stockRows } = await db.query('SELECT * FROM pharmacy_stock WHERE id = $1', [req.params.id])
    const stock = stockRows[0]
    if (!stock) return res.status(404).json({ error: 'Stock entry not found.' })
    if (!canManageStock(req.user, stock.pharmacy_id)) {
      return res.status(403).json({ error: "You don't have permission to update stock for this pharmacy." })
    }

    const { availability_status, price } = req.body || {}
    if (availability_status && !VALID_STATUSES.includes(availability_status)) {
      return res.status(400).json({ error: `Status must be one of: ${VALID_STATUSES.join(', ')}.` })
    }

    const { rows } = await db.query(
      `UPDATE pharmacy_stock
       SET availability_status = $1, price = $2, last_updated = ${NOW_UTC_TEXT}
       WHERE id = $3
       RETURNING *`,
      [availability_status ?? stock.availability_status, price ?? stock.price, req.params.id],
    )

    res.json(rows[0])
  }),
)

router.delete(
  '/:id',
  authenticate,
  requireRole('pharmacist', 'admin'),
  asyncHandler(async (req, res) => {
    const { rows: stockRows } = await db.query('SELECT * FROM pharmacy_stock WHERE id = $1', [req.params.id])
    const stock = stockRows[0]
    if (!stock) return res.status(404).json({ error: 'Stock entry not found.' })
    if (!canManageStock(req.user, stock.pharmacy_id)) {
      return res.status(403).json({ error: "You don't have permission to update stock for this pharmacy." })
    }

    await db.query('DELETE FROM pharmacy_stock WHERE id = $1', [req.params.id])
    res.status(204).end()
  }),
)

export default router
