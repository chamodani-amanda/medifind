import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import seedDatabase from './db/seed.js'
import authRoutes from './routes/auth.js'
import usersRoutes from './routes/users.js'
import pharmaciesRoutes from './routes/pharmacies.js'
import medicinesRoutes from './routes/medicines.js'
import stockRoutes from './routes/stock.js'
import reservationsRoutes from './routes/reservations.js'

const app = express()
const PORT = process.env.PORT || 4000

// Always allow the local Vite dev server; CLIENT_ORIGIN adds the deployed
// frontend's origin (e.g. https://medifind.vercel.app) in production.
const allowedOrigins = new Set(['http://localhost:5173', process.env.CLIENT_ORIGIN].filter(Boolean))

app.use(
  cors({
    origin(origin, callback) {
      // No Origin header (curl, server-to-server, same-origin) is always allowed.
      if (!origin || allowedOrigins.has(origin)) return callback(null, true)
      callback(new Error('Not allowed by CORS'))
    },
  }),
)
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

app.use('/api/auth', authRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/pharmacies', pharmaciesRoutes)
app.use('/api/medicines', medicinesRoutes)
app.use('/api/stock', stockRoutes)
app.use('/api/reservations', reservationsRoutes)

app.use((req, res) => {
  res.status(404).json({ error: 'Not found.', error_code: 'NOT_FOUND' })
})

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err)
  res
    .status(500)
    .json({ error: 'Something went wrong on our end. Please try again.', error_code: 'SERVER_ERROR' })
})

async function start() {
  await seedDatabase()
  app.listen(PORT, () => {
    console.log(`MediFind API listening on http://localhost:${PORT}`)
  })
}

start().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
