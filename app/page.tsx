import Link from 'next/link';

const FEATURES = [
  { icon: '🧾', title: 'Invoices & Customers', text: 'Create, edit, manage and share professional invoices. Keep customer records and full invoice history — unlimited clients and invoices.' },
  { icon: '📦', title: 'Products & Barcode', text: 'Build your product catalogue with images, SKUs and prices. Scan barcodes with your phone camera to add products in seconds.' },
  { icon: '💳', title: 'Payments for Mauritius', text: 'Record bank transfers, MCB Juice, MyT Money and Blink payments. Track exactly what has been paid and what is still due.' },
  { icon: '🏬', title: 'Stock Locations', text: 'Know where every item is — warehouse, bay B1 or shop shelf. Stock counts per location keep your team moving.' },
  { icon: '📱', title: 'Android · iOS · Browser', text: 'Install Amazing-B on any phone or use it on your computer. One account, every device, colorful and easy to use.' },
  { icon: '🎬', title: 'In-app Tutorials', text: 'Short video-style guides inside the app walk you through invoicing, products and payments step by step.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <header className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/icon.svg" alt="Amazing-B" className="h-9 w-9 rounded-lg" />
          <span className="font-extrabold text-lg text-slate-900">Amazing-B</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-secondary !py-2 text-sm">Sign in</Link>
          <Link href="/login?demo=1" className="btn-primary !py-2 text-sm">Try the demo</Link>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 text-xs font-semibold rounded-full px-3 py-1.5 mb-5">
          🇲🇺 Built for small businesses in Mauritius
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900">
          Invoicing & business<br />management, <span className="text-brand-600">made easy</span>
        </h1>
        <p className="mt-5 text-lg text-slate-500 max-w-2xl mx-auto">
          Create invoices, manage customers, track stock and collect every payment — from your phone or computer. Unlimited clients and invoices for one simple subscription.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/login?demo=1" className="btn-primary !px-6 !py-3 text-base">Start free demo</Link>
          <Link href="#pricing" className="btn-secondary !px-6 !py-3 text-base">See pricing</Link>
        </div>
        <div className="mt-10 text-sm text-slate-400">Demo login — <span className="font-mono">demo@amazingb.mu / demo1234</span> · Admin — <span className="font-mono">admin@amazingb.mu / admin1234</span></div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-10">Everything your business needs</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="card p-6">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-slate-900 mb-1.5">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-16">
        <div className="max-w-md mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-slate-900 mb-6">One simple plan</h2>
          <div className="card p-8 border-2 !border-brand-500">
            <div className="text-5xl font-extrabold text-slate-900">$10<span className="text-base font-medium text-slate-400">/month</span></div>
            <ul className="mt-6 space-y-2.5 text-sm text-slate-600 text-left">
              {['Unlimited clients and invoices', 'Products, barcode scanning & stock locations', 'Payment tracking — bank, Juice, MyT Money, Blink', 'Android, iOS and browser access', 'In-app tutorials & support'].map((t) => (
                <li key={t} className="flex gap-2"><span className="text-emerald-500 font-bold">✓</span>{t}</li>
              ))}
            </ul>
            <Link href="/login?demo=1" className="btn-primary w-full mt-7 !py-3">Try it free</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-400">
        Amazing-B — an Alphabyte product · helloalphabyte@gmail.com · Viber +357 94110661
      </footer>
    </div>
  );
}
