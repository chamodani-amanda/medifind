import { Router } from 'express'
import db from '../db/index.js'
import { authenticate, requireRole } from '../middleware/auth.js'
import { haversineDistanceKm } from '../utils/geo.js'

const router = Router()

function canManagePharmacy(user, pharmacyId) {
  if (!user) return false
  if (user.role === 'admin') return true
  return user.role === 'pharmacist' && Number(user.pharmacy_id) === Number(pharmacyId)
}

router.get('/', (req, res) => {
  const pharmacies = db.prepare('SELECT * FROM pharmacies ORDER BY name').all()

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
})

router.get('/:id', (req, res) => {
  const pharmacy = db.prepare('SELECT * FROM pharmacies WHERE id = ?').get(req.params.id)
  if (!pharmacy) return res.status(404).json({ error: 'Pharmacy not found.' })
  res.json(pharmacy)
})

router.get('/:id/stock', (req, res) => {
  const pharmacy = db.prepare('SELECT id FROM pharmacies WHERE id = ?').get(req.params.id)
  if (!pharmacy) return res.status(404).json({ error: 'Pharmacy not found.' })

  const stock = db
    .prepare(
      `SELECT m.id AS medicine_id, m.brand_name, m.generic_name,
              ps.id AS stock_id, COALESCE(ps.availability_status, 'out_of_stock') AS availability_status,
              ps.price, ps.last_updated
       FROM medicines m
       LEFT JOIN pharmacy_stock ps ON ps.medicine_id = m.id AND ps.pharmacy_id = ?
       ORDER BY m.brand_name`,
    )
    .all(req.params.id)
  res.json(stock)
})

router.post('/', authenticate, requireRole('admin'), (req, res) => {
  const { name, address, latitude, longitude, phone, opening_hours, services } = req.body || {}
  if (!name || !address || latitude == null || longitude == null) {
    return res.status(400).json({ error: 'Name, address, latitude, and longitude are required.' })
  }

  const result = db
    .prepare(
      `INSERT INTO pharmacies (name, address, latitude, longitude, phone, opening_hours, services)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(name, address, latitude, longitude, phone ?? null, opening_hours ?? null, services ?? null)

  res.status(201).json(db.prepare('SELECT * FROM pharmacies WHERE id = ?').get(result.lastInsertRowid))
})

router.put('/:id', authenticate, (req, res) => {
  const pharmacy = db.prepare('SELECT * FROM pharmacies WHERE id = ?').get(req.params.id)
  if (!pharmacy) return res.status(404).json({ error: 'Pharmacy not found.', error_code: 'NOT_FOUND' })
  if (!canManagePharmacy(req.user, req.params.id)) {
    return res
      .status(403)
      .json({ error: "You don't have permission to update this pharmacy.", error_code: 'FORBIDDEN' })
  }

  const { name, address, latitude, longitude, phone, opening_hours, services } = req.body || {}
  db.prepare(
    `UPDATE pharmacies
     SET name = ?, address = ?, latitude = ?, longitude = ?, phone = ?, opening_hours = ?, services = ?
     WHERE id = ?`,
  ).run(
    name ?? pharmacy.name,
    address ?? pharmacy.address,
    latitude ?? pharmacy.latitude,
    longitude ?? pharmacy.longitude,
    phone ?? pharmacy.phone,
    opening_hours ?? pharmacy.opening_hours,
    services ?? pharmacy.services,
    req.params.id,
  )

  res.json(db.prepare('SELECT * FROM pharmacies WHERE id = ?').get(req.params.id))
})

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  const result = db.prepare('DELETE FROM pharmacies WHERE id = ?').run(req.params.id)
  if (result.changes === 0) return res.status(404).json({ error: 'Pharmacy not found.' })
  res.status(204).end()
})

export default router
