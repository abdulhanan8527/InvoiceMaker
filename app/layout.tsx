import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Amazing-B — Invoicing & Business Management',
  description: 'Simple, colorful invoicing and business management for small businesses in Mauritius. Invoices, customers, products, stock and payments — on Android, iOS and browser.',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Amazing-B' },
};

export const viewport: Viewport = {
  themeColor: '#1b6ef5',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
