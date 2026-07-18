import { Router } from 'express'
import db from '../db/index.js'
import { authenticate, requireRole } from '../middleware/auth.js'
import { haversineDistanceKm } from '../utils/geo.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

function canManagePharmacy(user, pharmacyId) {
  if (!user) return false
  if (user.role === 'admin') return true
  return user.role === 'pharmacist' && Number(user.pharmacy_id) === Number(pharmacyId)
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { rows: pharmacies } = await db.query('SELECT * FROM pharmacies ORDER BY name')

    const { lat, lng } = req.query
    if (lat && lng) {
      const userLat = Number(lat)
      const userLng = Number(lng)
      const withDistance = pharmacies
        .map((p) => ({
          ...p,
          distance_km: Math.round(haversineDistanceKm(userLat, userLng, p.latitude, p.longitude) * 10) / 10,
        }))
        .sort((a, b) => a.distance_km - b.distance_km)
      return res.json(withDistance)
    }

    res.json(pharmacies)
  }),
)

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { rows } = await db.query('SELECT * FROM pharmacies WHERE id = $1', [req.params.id])
    if (!rows[0]) return res.status(404).json({ error: 'Pharmacy not found.' })
    res.json(rows[0])
  }),
)

router.get(
  '/:id/stock',
  asyncHandler(async (req, res) => {
    const { rows: pharmacyRows } = await db.query('SELECT id FROM pharmacies WHERE id = $1', [req.params.id])
    if (!pharmacyRows[0]) return res.status(404).json({ error: 'Pharmacy not found.' })

    const { rows } = await db.query(
      `SELECT m.id AS medicine_id, m.brand_name, m.generic_name,
              ps.id AS stock_id, COALESCE(ps.availability_status, 'out_of_stock') AS availability_status,
              ps.price, ps.last_updated
       FROM medicines m
       LEFT JOIN pharmacy_stock ps ON ps.medicine_id = m.id AND ps.pharmacy_id = $1
       ORDER BY m.brand_name`,
      [req.params.id],
    )
    res.json(rows)
  }),
)

router.post(
  '/',
  authenticate,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { name, address, latitude, longitude, phone, opening_hours, services } = req.body || {}
    if (!name || !address || latitude == null || longitude == null) {
      return res.status(400).json({ error: 'Name, address, latitude, and longitude are required.' })
    }

    const { rows } = await db.query(
      `INSERT INTO pharmacies (name, address, latitude, longitude, phone, opening_hours, services)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, address, latitude, longitude, phone ?? null, opening_hours ?? null, services ?? null],
    )

    res.status(201).json(rows[0])
  }),
)

router.put(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const { rows: pharmacyRows } = await db.query('SELECT * FROM pharmacies WHERE id = $1', [req.params.id])
    const pharmacy = pharmacyRows[0]
    if (!pharmacy) return res.status(404).json({ error: 'Pharmacy not found.', error_code: 'NOT_FOUND' })
    if (!canManagePharmacy(req.user, req.params.id)) {
      return res
        .status(403)
        .json({ error: "You don't have permission to update this pharmacy.", error_code: 'FORBIDDEN' })
    }

    const { name, address, latitude, longitude, phone, opening_hours, services } = req.body || {}
    const { rows } = await db.query(
      `UPDATE pharmacies
       SET name = $1, address = $2, latitude = $3, longitude = $4, phone = $5, opening_hours = $6, services = $7
       WHERE id = $8
       RETURNING *`,
      [
        name ?? pharmacy.name,
        address ?? pharmacy.address,
        latitude ?? pharmacy.latitude,
        longitude ?? pharmacy.longitude,
        phone ?? pharmacy.phone,
        opening_hours ?? pharmacy.opening_hours,
        services ?? pharmacy.services,
        req.params.id,
      ],
    )

    res.json(rows[0])
  }),
)

router.delete(
  '/:id',
  authenticate,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const result = await db.query('DELETE FROM pharmacies WHERE id = $1', [req.params.id])
    if (result.rowCount === 0) return res.status(404).json({ error: 'Pharmacy not found.' })
    res.status(204).end()
  }),
)

export default router
