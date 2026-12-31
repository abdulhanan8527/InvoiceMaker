import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSessionUser } from '@/lib/auth';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (user.role !== 'platform_admin') redirect('/app');
  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-900 text-white no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/icon.svg" alt="" className="h-8 w-8 rounded-lg" />
            <div>
              <div className="font-bold leading-tight">Amazing-B <span className="text-amber-400 text-xs font-semibold uppercase tracking-wider ml-1">Admin</span></div>
              <div className="text-[11px] text-slate-400 leading-tight">Platform operations console</div>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/" className="text-slate-300 hover:text-white">View site</Link>
            <span className="text-slate-400 hidden sm:inline">{user.name}</span>
            <form action="/api/auth/logout" method="post">
              <button className="text-slate-300 hover:text-white text-xs">Sign out</button>
            </form>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">{children}</main>
    </div>
  );
}
