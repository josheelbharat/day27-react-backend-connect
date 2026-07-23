require('dotenv').config()
const express = require('express')
const cors    = require('cors')
const morgan  = require('morgan')
const { testConnection } = require('./src/db/connection')

const app  = express()
const PORT = process.env.PORT || 5000

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials:true }))
app.use(express.json())
app.use(morgan('dev'))

app.use('/api/auth',  require('./src/routes/auth'))
app.use('/api/posts', require('./src/routes/posts'))
app.use('/api/users', require('./src/routes/users'))

app.get('/api', (req, res) => res.json({
  api:     'Day 27 — Blog API',
  version: '1.0.0',
  routes:  ['/api/auth','/api/posts','/api/users'],
}))

app.use((req, res) => res.status(404).json({ success:false, message:`Not found: ${req.method} ${req.url}` }))
app.use((err, req, res, next) => {
  console.error('\x1b[31m[ERR]\x1b[0m', err.message)
  res.status(err.status || 500).json({ success:false, message: err.message })
})

async function start() {
  await testConnection()
  app.listen(PORT, () => {
    console.log('\n╔══════════════════════════════════════╗')
    console.log('║   Day 27 — Blog API                  ║')
    console.log(`║   http://localhost:${PORT}                ║`)
    console.log('╚══════════════════════════════════════╝\n')
  })
}

start().catch(err => { console.error(err.message); process.exit(1) })