import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.js'
import doctorRoutes from './routes/doctors.js'
import appointmentRoutes from './routes/appointments.js'

dotenv.config()

const app = express()
app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 })
})

app.use('/api/auth', authRoutes)
app.use('/api/doctors', doctorRoutes)
app.use('/api/appointments', appointmentRoutes)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Serveri punon në portin ${PORT}`))

async function connectWithRetry() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
    console.log('MongoDB u lidh')
  } catch (err) {
    console.error('Gabim në lidhjen me MongoDB:', err.message)
    console.error('Po provoj përsëri pas 5 sekondash...')
    setTimeout(connectWithRetry, 5000)
  }
}

connectWithRetry()