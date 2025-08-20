
import { useState } from 'react'
const API = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000'
export default function Book(){
  const [text, setText] = useState('کولر گازی باد گرم می‌زنه')
  const [city, setCity] = useState('تهران')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  async function createBooking(){
    setLoading(true); setResult(null)
    try {
      const r = await fetch(`${API}/api/bookings`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, location:{ city } }) }).then(res=>res.json())
      if(r?.booking?.id){
        const cost = await fetch(`${API}/api/bookings/${r.booking.id}/cost_breakdown`).then(res=>res.json())
        setResult({ booking: r.booking, cost })
      } else setResult({ error: 'ایجاد سفارش ناموفق' })
    } catch(e:any){ setResult({ error: e?.message || 'خطا' }) } finally { setLoading(false) }
  }
  return (
    <div className="min-h-screen p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-extrabold mb-4">رزرو خدمت</h1>
      <div className="card space-y-3">
        <label className="block">توضیح مشکل<textarea value={text} onChange={e=>setText(e.target.value)} className="mt-1" rows={3}/></label>
        <label className="block">شهر<input value={city} onChange={e=>setCity(e.target.value)} className="mt-1"/></label>
        <button onClick={createBooking} disabled={loading} className="bg-indigo-500 hover:bg-indigo-600">{loading ? 'در حال ایجاد...' : 'ایجاد سفارش و برآورد هزینه'}</button>
      </div>
      {result && (<div className="card mt-4">
        {result.error ? (<p>❌ {result.error}</p>) : (<div className="space-y-2">
          <p>سفارش: <b>{result.booking.id}</b></p>
          <p>نیت: <b>{result.cost.intent}</b></p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>اجرت پایه: {result.cost.breakdown.base_labor} تومان</div>
            <div>قطعات: {result.cost.breakdown.parts_estimate} تومان</div>
            <div>ایاب‌وذهاب: {result.cost.breakdown.travel_fee} تومان</div>
            <div>ضریب فوریت: {result.cost.breakdown.urgency_multiplier}</div>
            <div>زیرجمع: {result.cost.breakdown.subtotal} تومان</div>
            <div>کارمزد پلتفرم: {result.cost.breakdown.platform_fee} تومان</div>
          </div>
          <p className="text-lg font-bold">جمع کل: {result.cost.breakdown.total} تومان</p>
        </div>)}
      </div>)}
    </div>
  )
}
