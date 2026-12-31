import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Amazing-B — Invoicing & Business Management',
    short_name: 'Amazing-B',
    description: 'Invoices, customers, products, stock and payments for small businesses.',
    start_url: '/app',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#1b6ef5',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
  };
}
