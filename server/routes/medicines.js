import { Router } from 'express'
import db from '../db/index.js'
import { authenticate, requireRole } from '../middleware/auth.js'
import { matchScore } from '../utils/fuzzy.js'
import { haversineDistanceKm } from '../utils/geo.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

// Spelling-tolerant search over brand and generic names: exact/substring matches
// rank first, then results within an edit-distance threshold (typo tolerance).
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { q } = req.query
    const { rows: all } = await db.query('SELECT * FROM medicines ORDER BY brand_name')

    if (!q || !q.trim()) {
      return res.json(all)
    }

    const FUZZY_THRESHOLD = 2.3
    const ranked = all
      .map((medicine) => ({
        medicine,
        score: Math.min(matchScore(q, medicine.brand_name), matchScore(q, medicine.generic_name)),
      }))
      .filter(({ score }) => score <= FUZZY_THRESHOLD)
      .sort((a, b) => a.score - b.score)
      .map(({ medicine }) => medicine)

    res.json(ranked)
  }),
)

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { rows } = await db.query('SELECT * FROM medicines WHERE id = $1', [req.params.id])
    if (!rows[0]) return res.status(404).json({ error: 'Medicine not found.' })
    res.json(rows[0])
  }),
)

router.get(
  '/:id/pharmacies',
  asyncHandler(async (req, res) => {
    const { rows: medicineRows } = await db.query('SELECT id FROM medicines WHERE id = $1', [req.params.id])
    if (!medicineRows[0]) return res.status(404).json({ error: 'Medicine not found.' })

    const { rows: pharmacies } = await db.query(
      `SELECT p.*, ps.availability_status, ps.price, ps.last_updated
       FROM pharmacy_stock ps
       JOIN pharmacies p ON p.id = ps.pharmacy_id
       WHERE ps.medicine_id = $1
       ORDER BY ps.availability_status = 'in_stock' DESC, p.name`,
      [req.params.id],
    )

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

// Pharmacists can add a medicine that's missing from the catalogue (it then
// becomes searchable by everyone, same as the seeded ones), not just admins.
router.post(
  '/',
  authenticate,
  requireRole('pharmacist', 'admin'),
  asyncHandler(async (req, res) => {
    const { brand_name, generic_name, description } = req.body || {}
    if (!brand_name || !generic_name) {
      return res
        .status(400)
        .json({ error: 'Brand name and generic name are required.', error_code: 'VALIDATION_REQUIRED_FIELDS' })
    }

    const { rows: existing } = await db.query(
      'SELECT id FROM medicines WHERE LOWER(brand_name) = LOWER($1) AND LOWER(generic_name) = LOWER($2)',
      [brand_name, generic_name],
    )
    if (existing[0]) {
      return res.status(409).json({
        error: 'A medicine with that brand and generic name already exists in the catalogue.',
        error_code: 'DUPLICATE_ENTRY',
      })
    }

    const { rows } = await db.query(
      'INSERT INTO medicines (brand_name, generic_name, description) VALUES ($1, $2, $3) RETURNING *',
      [brand_name, generic_name, description ?? null],
    )

    res.status(201).json(rows[0])
  }),
)

router.put(
  '/:id',
  authenticate,
  requireRole('admin'),
  asyncHandler(async (req, res) => {
    const { rows: medicineRows } = await db.query('SELECT * FROM medicines WHERE id = $1', [req.params.id])
    const medicine = medicineRows[0]
    if (!medicine) return res.status(404).json({ error: 'Medicine not found.' })

    const { brand_name, generic_name, description } = req.body || {}
    const { rows } = await db.query(
      'UPDATE medicines SET brand_name = $1, generic_name = $2, description = $3 WHERE id = $4 RETURNING *',
      [
        brand_name ?? medicine.brand_name,
        generic_name ?? medicine.generic_name,
        description ?? medicine.description,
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
    const result = await db.query('DELETE FROM medicines WHERE id = $1', [req.params.id])
    if (result.rowCount === 0) return res.status(404).json({ error: 'Medicine not found.' })
    res.status(204).end()
  }),
)

export default router
