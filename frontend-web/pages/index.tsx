
import Link from 'next/link'
export default function Home(){
  return (
    <div className="min-h-screen p-6 flex flex-col items-center gap-6">
      <header className="w-full max-w-3xl flex justify-between items-center">
        <h1 className="text-2xl font-extrabold">دیدگر خدمت‌رسانِ برتر</h1>
        <Link href="/book" className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-4 py-2">رزرو خدمت</Link>
      </header>
      <main className="w-full max-w-3xl grid gap-4">
        <section className="card">
          <h2 className="text-xl font-bold mb-2">امنیت، سرعت، ضمانت</h2>
          <p>با هوش مصنوعی عیب‌یابی و تطبیق، پرداخت امانی و گارانتی کیفیت.</p>
        </section>
      </main>
    </div>
  )
}
