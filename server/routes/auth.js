import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../db/index.js'
import { JWT_SECRET } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

function toPublicUser(user) {
  const { password_hash, ...publicUser } = user
  return publicUser
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body || {}
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ error: 'Name, email, and password are all required.', error_code: 'VALIDATION_REQUIRED_FIELDS' })
    }
    const allowedRole = role === 'pharmacist' ? 'pharmacist' : 'customer'

    const { rows: existingRows } = await db.query('SELECT id FROM users WHERE email = $1', [email])
    if (existingRows[0]) {
      return res
        .status(409)
        .json({ error: 'An account with that email already exists.', error_code: 'EMAIL_TAKEN' })
    }

    const password_hash = bcrypt.hashSync(password, 10)
    const { rows } = await db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, email, password_hash, allowedRole],
    )
    const user = rows[0]
    const token = jwt.sign({ id: user.id, role: user.role, pharmacy_id: user.pharmacy_id }, JWT_SECRET, {
      expiresIn: '7d',
    })
    res.status(201).json({ token, user: toPublicUser(user) })
  }),
)

// Lets a pharmacist create their pharmacy and their own account in one step,
// then logs them straight in (same {token, user} shape as /login) — there's
// no separate admin-approval step in this app, so this is the only way a new
// pharmacy gets into the system besides the seed data.
router.post(
  '/register-pharmacy',
  asyncHandler(async (req, res) => {
    const { name, email, password, pharmacy } = req.body || {}
    const pharmacyName = pharmacy?.name
    const address = pharmacy?.address
    const { latitude, longitude } = pharmacy || {}

    if (!name || !email || !password || !pharmacyName || !address || latitude == null || longitude == null) {
      return res.status(400).json({
        error: 'Please fill in your name, email, password, and all pharmacy details.',
        error_code: 'VALIDATION_REQUIRED_FIELDS',
      })
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 8 characters long.', error_code: 'VALIDATION_WEAK_PASSWORD' })
    }
    const lat = Number(latitude)
    const lng = Number(longitude)
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      return res.status(400).json({
        error: 'Please choose a valid location for your pharmacy.',
        error_code: 'VALIDATION_INVALID_LOCATION',
      })
    }

    const { rows: existingRows } = await db.query('SELECT id FROM users WHERE email = $1', [email])
    if (existingRows[0]) {
      return res
        .status(409)
        .json({ error: 'An account with that email already exists.', error_code: 'EMAIL_TAKEN' })
    }

    const client = await db.connect()
    try {
      await client.query('BEGIN')

      const { rows: pharmacyRows } = await client.query(
        `INSERT INTO pharmacies (name, address, latitude, longitude, phone, opening_hours, services)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          pharmacyName,
          address,
          lat,
          lng,
          pharmacy.phone ?? null,
          pharmacy.opening_hours ?? null,
          pharmacy.services ?? null,
        ],
      )
      const newPharmacy = pharmacyRows[0]

      const password_hash = bcrypt.hashSync(password, 10)
      const { rows: userRows } = await client.query(
        `INSERT INTO users (name, email, password_hash, role, pharmacy_id)
         VALUES ($1, $2, $3, 'pharmacist', $4)
         RETURNING *`,
        [name, email, password_hash, newPharmacy.id],
      )

      await client.query('COMMIT')

      const user = userRows[0]
      const token = jwt.sign({ id: user.id, role: user.role, pharmacy_id: user.pharmacy_id }, JWT_SECRET, {
        expiresIn: '7d',
      })
      res.status(201).json({ token, user: toPublicUser(user) })
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  }),
)

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {}
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: 'Email and password are required.', error_code: 'VALIDATION_REQUIRED_FIELDS' })
    }

    const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email])
    const user = rows[0]
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Incorrect email or password.', error_code: 'INVALID_CREDENTIALS' })
    }

    const token = jwt.sign({ id: user.id, role: user.role, pharmacy_id: user.pharmacy_id }, JWT_SECRET, {
      expiresIn: '7d',
    })
    res.json({ token, user: toPublicUser(user) })
  }),
)

export default router
