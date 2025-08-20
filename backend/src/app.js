
import express from 'express'
import cors from 'cors'
import { v4 as uuidv4 } from 'uuid'

const app = express()
app.use(cors())
app.use(express.json({ limit: '10mb' }))

const technicians = []
const bookings = []

technicians.push({ id: uuidv4(), name: 'علی تهرانی', skills: ['ac_repair','plumbing'], rating: 4.8, city: 'تهران', available: true })

function inferIntent(text='') {
  const t = (text||'').toLowerCase()
  if (t.includes('کولر') || t.includes('ac')) return { intent: 'ac_repair', base: 700000 }
  if (t.includes('پکیج') || t.includes('boiler')) return { intent: 'boiler_repair', base: 800000 }
  if (t.includes('برق') || t.includes('electric')) return { intent: 'electrician', base: 500000 }
  return { intent: 'general', base: 450000 }
}
function estimatePriceByIntent(intent) {
  const map = { ac_repair: 700000, boiler_repair: 800000, electrician: 500000, general: 450000 }
  return map[intent] || 450000
}

app.get('/', (req,res)=>res.send('Didgar API OK'))

app.post('/api/bookings', (req, res) => {
  const { customer_id = 'anon', text = '', location = { city: 'تهران' }, preferred_time } = req.body || {}
  const { intent, base } = inferIntent(text)
  const id = uuidv4()
  const booking = { id, customer_id, text, intent, location, preferred_time: preferred_time || 'هر زمان', status: 'requested', price: base, escrow_status: 'pending' }
  bookings.push(booking)
  res.json({ ok: true, booking })
})

app.get('/api/bookings', (req, res) => res.json({ bookings }))

app.get('/api/matching/:id', (req, res) => {
  const b = bookings.find(x => x.id === req.params.id)
  if (!b) return res.status(404).json({ error: 'booking not found' })
  const pool = technicians.filter(t => t.available && (t.city === (b.location?.city||'تهران')))
  const ranked = pool.map(t => ({
    tech: t,
    score: (t.skills.includes(b.intent) ? 1 : 0) * 0.6 + (t.rating/5)*0.3 + (t.city===b.location.city?0.1:0)
  })).sort((a,c)=>c.score-a.score).slice(0,5)
  res.json({ booking_id: b.id, candidates: ranked })
})

app.post('/api/bookings/:id/complete', (req,res)=>{
  const b = bookings.find(x => x.id === req.params.id)
  if (!b) return res.status(404).json({ error: 'booking not found' })
  b.status = 'completed'
  res.json({ ok:true, booking: b })
})

app.post('/api/bookings/:id/release', (req,res)=>{
  const b = bookings.find(x => x.id === req.params.id)
  if (!b) return res.status(404).json({ error: 'booking not found' })
  const { qc_passed = true } = req.body || {}
  b.escrow_status = qc_passed ? 'released' : 'hold'
  res.json({ ok:true, booking: b })
})

const imageTriageStore = []
app.post('/api/triage/image', (req, res) => {
  const { booking_id, filename = 'image.jpg', notes = '' } = req.body || {}
  const id = uuidv4()
  const text = (notes||'').toLowerCase()
  let assessment = 'needs_inspection'
  if (filename.toLowerCase().includes('leak') || text.includes('نشتی') || text.includes('leak')) assessment='urgent_leak'
  else if (text.includes('صدا') || text.includes('گرم')) assessment='likely_repair'
  const record = { id, booking_id, filename, notes, assessment, created_at: new Date().toISOString() }
  imageTriageStore.push(record)
  res.json({ ok:true, triage: record })
})

app.get('/api/bookings/:id/cost_breakdown', (req,res)=>{
  const b = bookings.find(x => x.id === req.params.id)
  if (!b) return res.status(404).json({ error: 'booking not found' })
  const base = b.price || estimatePriceByIntent(b.intent)
  const urgencyMultiplier = (b.preferred_time||'').toString().includes('ASAP') ? 1.25 : 1.0
  const travel = 50000
  const parts = Math.round(base * 0.35)
  const subtotal = Math.round(base*urgencyMultiplier + travel + parts)
  const platformFee = Math.round(subtotal * 0.12)
  const total = subtotal + platformFee
  res.json({ booking_id: b.id, intent: b.intent, breakdown: { base_labor: base, parts_estimate: parts, travel_fee: travel, urgency_multiplier: urgencyMultiplier, subtotal, platform_fee: platformFee, total } })
})

app.post('/api/predict_intent', (req,res)=>{
  const { text='' } = req.body || {}
  const r = inferIntent(text)
  res.json({ intent: r.intent, confidence: 0.7 })
})

const PORT = process.env.PORT || 4000
app.listen(PORT, ()=> console.log('API listening on http://localhost:'+PORT))
