'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const NAV = [
  { href: '/app', label: 'Dashboard', icon: '📊' },
  { href: '/app/invoices', label: 'Invoices', icon: '🧾' },
  { href: '/app/customers', label: 'Customers', icon: '👥' },
  { href: '/app/products', label: 'Products', icon: '📦' },
  { href: '/app/locations', label: 'Stock Locations', icon: '🏬' },
  { href: '/app/payments', label: 'Payments', icon: '💳' },
  { href: '/app/reports', label: 'Reports', icon: '📈' },
  { href: '/app/tutorials', label: 'Tutorials', icon: '🎬' },
  { href: '/app/settings', label: 'Settings', icon: '⚙️' },
];

export default function AppShell({ user, children }: { user: { name: string; email: string; role: string; business_name?: string }; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const isActive = (href: string) => (href === '/app' ? pathname === '/app' : pathname.startsWith(href));

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-brand-950 text-white no-print">
        <div className="px-5 py-5 flex items-center gap-2.5">
          <img src="/icon.svg" alt="" className="h-9 w-9 rounded-lg" />
          <div>
            <div className="font-bold leading-tight">Amazing-B</div>
            <div className="text-[11px] text-brand-300 leading-tight">{user.business_name}</div>
          </div>
        </div>
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive(n.href) ? 'bg-brand-600 text-white' : 'text-brand-200 hover:bg-brand-900 hover:text-white'
              }`}
            >
              <span>{n.icon}</span> {n.label}
            </Link>
          ))}
        </nav>
        <div className="px-5 py-4 border-t border-brand-900 text-sm">
          <div className="font-medium">{user.name}</div>
          <div className="text-brand-300 text-xs mb-2 capitalize">{user.role}</div>
          <button onClick={logout} className="text-brand-300 hover:text-white text-xs">Sign out</button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-40 bg-brand-950 text-white px-4 py-3 flex items-center justify-between no-print">
        <div className="flex items-center gap-2">
          <img src="/icon.svg" alt="" className="h-7 w-7 rounded-md" />
          <span className="font-bold">Amazing-B</span>
        </div>
        <button onClick={logout} className="text-brand-300 text-xs">Sign out</button>
      </header>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 flex justify-around py-1.5 no-print">
        {NAV.slice(0, 5).map((n) => (
          <Link key={n.href} href={n.href} className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${isActive(n.href) ? 'text-brand-600' : 'text-slate-400'}`}>
            <span className="text-lg leading-none">{n.icon}</span>
            {n.label.split(' ')[0]}
          </Link>
        ))}
        <Link href="/app/settings" className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${pathname.startsWith('/app/settings') || pathname.startsWith('/app/reports') || pathname.startsWith('/app/tutorials') ? 'text-brand-600' : 'text-slate-400'}`}>
          <span className="text-lg leading-none">⚙️</span>
          More
        </Link>
      </nav>

      <main className="lg:pl-64 pb-20 lg:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">{children}</div>
      </main>
    </div>
  );
}
