import { Router } from 'express'
import db from '../db/index.js'
import { authenticate, requireRole } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

function canManageReservation(user, pharmacyId) {
  if (!user) return false
  if (user.role === 'admin') return true
  return user.role === 'pharmacist' && Number(user.pharmacy_id) === Number(pharmacyId)
}

async function getReservationWithDetails(id) {
  const { rows } = await db.query(
    `SELECT r.*, m.brand_name, m.generic_name, p.name AS pharmacy_name
     FROM reservations r
     JOIN medicines m ON m.id = r.medicine_id
     JOIN pharmacies p ON p.id = r.pharmacy_id
     WHERE r.id = $1`,
    [id],
  )
  return rows[0]
}

// Pharmacist/admin: view all reservations for their pharmacy.
router.get(
  '/',
  authenticate,
  requireRole('pharmacist', 'admin'),
  asyncHandler(async (req, res) => {
    const pharmacyId = req.user.role === 'admin' ? req.query.pharmacy_id : req.user.pharmacy_id
    if (!pharmacyId) {
      return res
        .status(400)
        .json({ error: 'pharmacy_id is required.', error_code: 'VALIDATION_REQUIRED_FIELDS' })
    }

    const { rows } = await db.query(
      `SELECT r.*, m.brand_name, m.generic_name
       FROM reservations r
       JOIN medicines m ON m.id = r.medicine_id
       WHERE r.pharmacy_id = $1
       ORDER BY r.created_at DESC`,
      [pharmacyId],
    )
    res.json(rows)
  }),
)

// Customer: submit a reservation request. No login required — identified by name + phone.
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { pharmacy_id, medicine_id, customer_name, customer_phone } = req.body || {}
    if (!pharmacy_id || !medicine_id || !customer_name?.trim() || !customer_phone?.trim()) {
      return res.status(400).json({
        error: 'Please provide your name, phone number, pharmacy, and medicine.',
        error_code: 'VALIDATION_REQUIRED_FIELDS',
      })
    }

    const { rows: stockRows } = await db.query(
      'SELECT availability_status FROM pharmacy_stock WHERE pharmacy_id = $1 AND medicine_id = $2',
      [pharmacy_id, medicine_id],
    )
    const stock = stockRows[0]
    if (!stock || stock.availability_status === 'out_of_stock') {
      return res
        .status(409)
        .json({ error: 'This medicine is currently out of stock at this pharmacy.', error_code: 'OUT_OF_STOCK' })
    }

    const { rows } = await db.query(
      `INSERT INTO reservations (pharmacy_id, medicine_id, customer_name, customer_phone)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [pharmacy_id, medicine_id, customer_name.trim(), customer_phone.trim()],
    )

    res.status(201).json(await getReservationWithDetails(rows[0].id))
  }),
)

// Customer: check the status of their own reservation. The phone number they
// entered acts as a lightweight proof of ownership since there's no login.
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { phone } = req.query
    const reservation = await getReservationWithDetails(req.params.id)

    if (!reservation || !phone || reservation.customer_phone !== phone) {
      return res.status(404).json({ error: 'Reservation not found.', error_code: 'NOT_FOUND' })
    }
    res.json(reservation)
  }),
)

// Customer: cancel their own reservation while it's still pending.
router.put(
  '/:id/cancel',
  asyncHandler(async (req, res) => {
    const { phone } = req.body || {}
    const { rows: reservationRows } = await db.query('SELECT * FROM reservations WHERE id = $1', [req.params.id])
    const reservation = reservationRows[0]

    if (!reservation || !phone || reservation.customer_phone !== phone) {
      return res.status(404).json({ error: 'Reservation not found.', error_code: 'NOT_FOUND' })
    }
    if (reservation.status !== 'pending') {
      return res.status(409).json({
        error: "This reservation has already been processed and can't be cancelled.",
        error_code: 'ALREADY_PROCESSED',
      })
    }

    await db.query("UPDATE reservations SET status = 'cancelled' WHERE id = $1", [req.params.id])
    res.json(await getReservationWithDetails(req.params.id))
  }),
)

// Pharmacist/admin: accept or reject a pending reservation.
router.put(
  '/:id/status',
  authenticate,
  requireRole('pharmacist', 'admin'),
  asyncHandler(async (req, res) => {
    const { status } = req.body || {}
    if (!['accepted', 'rejected'].includes(status)) {
      return res
        .status(400)
        .json({ error: "Status must be 'accepted' or 'rejected'.", error_code: 'INVALID_STATUS' })
    }

    const { rows: reservationRows } = await db.query('SELECT * FROM reservations WHERE id = $1', [req.params.id])
    const reservation = reservationRows[0]
    if (!reservation) return res.status(404).json({ error: 'Reservation not found.', error_code: 'NOT_FOUND' })
    if (!canManageReservation(req.user, reservation.pharmacy_id)) {
      return res
        .status(403)
        .json({ error: "You don't have permission to manage this reservation.", error_code: 'FORBIDDEN' })
    }
    if (reservation.status !== 'pending') {
      return res
        .status(409)
        .json({ error: 'This reservation has already been processed.', error_code: 'ALREADY_PROCESSED' })
    }

    await db.query('UPDATE reservations SET status = $1 WHERE id = $2', [status, req.params.id])
    res.json(await getReservationWithDetails(req.params.id))
  }),
)

export default router
