'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus, Printer, Trash2 } from 'lucide-react';
import ReceiptPreview, { ReceiptItem } from '@/components/ReceiptPreview';

type CompanyInfo = {
  name: string;
  address: string;
  taxId: string;
};

type ReceiptData = {
  companyInfo: CompanyInfo;
  items: ReceiptItem[];
};

const STORAGE_KEY = 'quick-receipt-generator:v1';

const blankItem = (): ReceiptItem => ({
  id: crypto.randomUUID(),
  name: '',
  qty: 1,
  price: 0,
});

const defaultCompanyInfo: CompanyInfo = {
  name: '',
  address: '',
  taxId: '',
};

export default function Home() {
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(defaultCompanyInfo);
  const [items, setItems] = useState<ReceiptItem[]>([blankItem()]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ReceiptData;
        if (parsed?.companyInfo) setCompanyInfo(parsed.companyInfo);
        if (Array.isArray(parsed?.items) && parsed.items.length > 0) setItems(parsed.items);
      }
    } catch {
      // Ignore corrupted localStorage values and continue with defaults.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload: ReceiptData = { companyInfo, items };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [companyInfo, items, hydrated]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.qty || 0) * Number(item.price || 0), 0),
    [items],
  );
  const vat = subtotal * 0.07;
  const grandTotal = subtotal + vat;

  const updateItem = (id: string, field: keyof Omit<ReceiptItem, 'id'>, value: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === 'qty' || field === 'price') {
          return { ...item, [field]: Number(value) >= 0 ? Number(value) : 0 };
        }
        return { ...item, [field]: value };
      }),
    );
  };

  const addItem = () => setItems((prev) => [...prev, blankItem()]);

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length === 1 ? [blankItem()] : prev.filter((item) => item.id !== id)));
  };

  const clearAll = () => {
    setCompanyInfo(defaultCompanyInfo);
    setItems([blankItem()]);
  };

  return (
    <main className="mx-auto max-w-7xl p-6 lg:p-10">
      <div className="mb-6 no-print">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Quick Receipt Generator</h1>
        <p className="mt-2 text-sm text-slate-600">Create, preview, and print a clean professional receipt instantly.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_560px]">
        <section className="no-print rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Company Info</h2>
              <div className="mt-3 grid gap-3">
                <input
                  value={companyInfo.name}
                  onChange={(e) => setCompanyInfo((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Company Name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-primary transition focus:ring-2"
                />
                <textarea
                  value={companyInfo.address}
                  onChange={(e) => setCompanyInfo((prev) => ({ ...prev, address: e.target.value }))}
                  placeholder="Company Address"
                  rows={3}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-primary transition focus:ring-2"
                />
                <input
                  value={companyInfo.taxId}
                  onChange={(e) => setCompanyInfo((prev) => ({ ...prev, taxId: e.target.value }))}
                  placeholder="Tax ID"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-primary transition focus:ring-2"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Items</h2>
                <button
                  onClick={addItem}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white transition hover:opacity-90"
                >
                  <Plus size={16} /> Add Item
                </button>
              </div>

              <div className="mt-3 space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="grid grid-cols-12 gap-2 rounded-lg border border-slate-200 p-3">
                    <input
                      value={item.name}
                      onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                      placeholder="Item Name"
                      className="col-span-12 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-primary transition focus:ring-2 md:col-span-5"
                    />
                    <input
                      type="number"
                      min="0"
                      value={item.qty}
                      onChange={(e) => updateItem(item.id, 'qty', e.target.value)}
                      placeholder="Qty"
                      className="col-span-4 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-primary transition focus:ring-2 md:col-span-2"
                    />
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.price}
                      onChange={(e) => updateItem(item.id, 'price', e.target.value)}
                      placeholder="Price"
                      className="col-span-6 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-primary transition focus:ring-2 md:col-span-4"
                    />
                    <button
                      onClick={() => removeItem(item.id)}
                      className="col-span-2 inline-flex items-center justify-center rounded-lg border border-slate-300 text-slate-600 transition hover:bg-slate-100"
                      aria-label="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90"
              >
                <Printer size={16} /> Print / Save as PDF
              </button>
              <button
                onClick={clearAll}
                className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Clear All
              </button>
            </div>
          </div>
        </section>

        <ReceiptPreview
          companyInfo={companyInfo}
          items={items}
          subtotal={subtotal}
          vat={vat}
          grandTotal={grandTotal}
        />
      </div>
    </main>
  );
}