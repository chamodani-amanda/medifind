import cors from 'cors'
import express from 'express'
import seedDatabase from './db/seed.js'
import authRoutes from './routes/auth.js'
import usersRoutes from './routes/users.js'
import pharmaciesRoutes from './routes/pharmacies.js'
import medicinesRoutes from './routes/medicines.js'
import stockRoutes from './routes/stock.js'
import reservationsRoutes from './routes/reservations.js'

seedDatabase()

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())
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

app.listen(PORT, () => {
  console.log(`MediFind API listening on http://localhost:${PORT}`)
})
