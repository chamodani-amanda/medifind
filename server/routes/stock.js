import { Router } from 'express'
import db from '../db/index.js'
import { authenticate, requireRole } from '../middleware/auth.js'

const router = Router()
const VALID_STATUSES = ['in_stock', 'low_stock', 'out_of_stock']

function canManageStock(user, pharmacyId) {
  if (!user) return false
  if (user.role === 'admin') return true
  return user.role === 'pharmacist' && Number(user.pharmacy_id) === Number(pharmacyId)
}

router.get('/', (req, res) => {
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
    query += ' AND ps.pharmacy_id = ?'
    params.push(pharmacy_id)
  }
  if (medicine_id) {
    query += ' AND ps.medicine_id = ?'
    params.push(medicine_id)
  }
  res.json(db.prepare(query).all(...params))
})

// Upsert used by the pharmacist dashboard's instant toggle: one call regardless
// of whether a stock row already exists for this pharmacy+medicine pair.
router.put('/upsert', authenticate, requireRole('pharmacist', 'admin'), (req, res) => {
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

  db.prepare(
    `INSERT INTO pharmacy_stock (pharmacy_id, medicine_id, availability_status, price)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(pharmacy_id, medicine_id) DO UPDATE SET
       availability_status = excluded.availability_status,
       price = excluded.price,
       last_updated = datetime('now')`,
  ).run(pharmacy_id, medicine_id, availability_status, price ?? null)

  res.json(
    db.prepare('SELECT * FROM pharmacy_stock WHERE pharmacy_id = ? AND medicine_id = ?').get(pharmacy_id, medicine_id),
  )
})

router.get('/:id', (req, res) => {
  const stock = db.prepare('SELECT * FROM pharmacy_stock WHERE id = ?').get(req.params.id)
  if (!stock) return res.status(404).json({ error: 'Stock entry not found.' })
  res.json(stock)
})

router.post('/', authenticate, requireRole('pharmacist', 'admin'), (req, res) => {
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
    const result = db
      .prepare(
        `INSERT INTO pharmacy_stock (pharmacy_id, medicine_id, availability_status, price)
         VALUES (?, ?, ?, ?)`,
      )
      .run(pharmacy_id, medicine_id, availability_status ?? 'out_of_stock', price ?? null)
    res.status(201).json(db.prepare('SELECT * FROM pharmacy_stock WHERE id = ?').get(result.lastInsertRowid))
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'A stock entry for this pharmacy and medicine already exists.' })
    }
    throw err
  }
})

router.put('/:id', authenticate, requireRole('pharmacist', 'admin'), (req, res) => {
  const stock = db.prepare('SELECT * FROM pharmacy_stock WHERE id = ?').get(req.params.id)
  if (!stock) return res.status(404).json({ error: 'Stock entry not found.' })
  if (!canManageStock(req.user, stock.pharmacy_id)) {
    return res.status(403).json({ error: "You don't have permission to update stock for this pharmacy." })
  }

  const { availability_status, price } = req.body || {}
  if (availability_status && !VALID_STATUSES.includes(availability_status)) {
    return res.status(400).json({ error: `Status must be one of: ${VALID_STATUSES.join(', ')}.` })
  }

  db.prepare(
    `UPDATE pharmacy_stock
     SET availability_status = ?, price = ?, last_updated = datetime('now')
     WHERE id = ?`,
  ).run(availability_status ?? stock.availability_status, price ?? stock.price, req.params.id)

  res.json(db.prepare('SELECT * FROM pharmacy_stock WHERE id = ?').get(req.params.id))
})

router.delete('/:id', authenticate, requireRole('pharmacist', 'admin'), (req, res) => {
  const stock = db.prepare('SELECT * FROM pharmacy_stock WHERE id = ?').get(req.params.id)
  if (!stock) return res.status(404).json({ error: 'Stock entry not found.' })
  if (!canManageStock(req.user, stock.pharmacy_id)) {
    return res.status(403).json({ error: "You don't have permission to update stock for this pharmacy." })
  }

  db.prepare('DELETE FROM pharmacy_stock WHERE id = ?').run(req.params.id)
  res.status(204).end()
})

export default router
