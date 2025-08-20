import './globals.css'

export const metadata = {
  title: 'دیدگر خدمت‌رسان برتر',
  description: 'اپ و سایت خدماتی با کیفیت سوئیسی 🚀',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  )
}
