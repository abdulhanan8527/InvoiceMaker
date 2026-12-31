'use client';
import { useState } from 'react';
import { PageHeader } from '@/components/ui';

const TUTORIALS = [
  {
    icon: '🧾', title: 'Create your first invoice', minutes: 2,
    steps: ['Go to Invoices and tap "New Invoice".', 'Select the customer (or add a new one first).', 'Tap products from the catalogue or type line items manually.', 'Set tax and discount if needed, then "Save & Mark Sent".', 'Share or print the invoice from its page.'],
  },
  {
    icon: '💰', title: 'Record a payment', minutes: 1,
    steps: ['Open the invoice from the Invoices list.', 'Tap "Record Payment".', 'Enter the amount and choose the method — Bank Transfer, MCB Juice, MyT Money, Blink, Cash or Card.', 'Save. The invoice updates to Partial or Paid automatically.'],
  },
  {
    icon: '📷', title: 'Scan barcodes to add products', minutes: 1,
    steps: ['Go to Products and tap "Scan barcode".', 'Allow camera access and point at the barcode.', 'If the product exists it opens for editing; if new, the barcode is pre-filled.', 'On iPhone, type the barcode manually (camera scanning works on Android Chrome).'],
  },
  {
    icon: '🏬', title: 'Organise stock with locations', minutes: 1,
    steps: ['Open Stock Locations and add places like "Main Warehouse" or "B1".', 'When adding or editing a product, choose its location.', 'See per-location product counts and stock units.'],
  },
  {
    icon: '📱', title: 'Install on your phone', minutes: 1,
    steps: ['Android (Chrome): menu ⋮ → "Add to Home screen".', 'iPhone (Safari): Share → "Add to Home Screen".', 'Amazing-B then opens full-screen like a native app.'],
  },
];

export default function TutorialsPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div>
      <PageHeader title="Tutorials" subtitle="Learn Amazing-B in a few minutes" />
      <div className="space-y-3 max-w-3xl">
        {TUTORIALS.map((t, i) => (
          <div key={t.title} className="card overflow-hidden">
            <button className="w-full flex items-center gap-4 p-5 text-left" onClick={() => setOpenIdx(openIdx === i ? null : i)}>
              <span className="text-3xl">{t.icon}</span>
              <span className="flex-1">
                <span className="font-semibold text-slate-900 block">{t.title}</span>
                <span className="text-xs text-slate-400">{t.minutes} min · {t.steps.length} steps</span>
              </span>
              <span className="text-slate-400">{openIdx === i ? '−' : '+'}</span>
            </button>
            {openIdx === i && (
              <ol className="px-5 pb-5 space-y-2">
                {t.steps.map((s, j) => (
                  <li key={j} className="flex gap-3 text-sm text-slate-600">
                    <span className="h-5 w-5 shrink-0 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center">{j + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
