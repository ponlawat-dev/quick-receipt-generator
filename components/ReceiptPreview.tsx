export type ReceiptItem = {
  id: string;
  name: string;
  qty: number;
  price: number;
};

type CompanyInfo = {
  name: string;
  address: string;
  taxId: string;
};

type ReceiptPreviewProps = {
  companyInfo: CompanyInfo;
  items: ReceiptItem[];
  subtotal: number;
  vat: number;
  grandTotal: number;
};

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export default function ReceiptPreview({
  companyInfo,
  items,
  subtotal,
  vat,
  grandTotal,
}: ReceiptPreviewProps) {
  const validItems = items.filter((item) => item.name.trim() || item.qty > 0 || item.price > 0);

  return (
    <section className="print-area mx-auto w-full max-w-[540px] rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <header className="mb-8 border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Receipt</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">{companyInfo.name || 'Your Company Name'}</h1>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
          {companyInfo.address || 'Company address will appear here'}
        </p>
        <p className="mt-2 text-sm text-slate-600">Tax ID: {companyInfo.taxId || '-'}</p>
      </header>

      <div className="space-y-2">
        <div className="grid grid-cols-12 border-b border-slate-200 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <span className="col-span-6">Item</span>
          <span className="col-span-2 text-right">Qty</span>
          <span className="col-span-2 text-right">Unit</span>
          <span className="col-span-2 text-right">Total</span>
        </div>

        {validItems.length > 0 ? (
          validItems.map((item) => {
            const lineTotal = item.qty * item.price;
            return (
              <div key={item.id} className="grid grid-cols-12 py-2 text-sm text-slate-800">
                <span className="col-span-6 pr-2">{item.name || '-'}</span>
                <span className="col-span-2 text-right">{item.qty || 0}</span>
                <span className="col-span-2 text-right">{currency.format(item.price || 0)}</span>
                <span className="col-span-2 text-right font-medium">{currency.format(lineTotal)}</span>
              </div>
            );
          })
        ) : (
          <p className="py-8 text-center text-sm text-slate-400">No items added yet</p>
        )}
      </div>

      <footer className="mt-8 space-y-2 border-t border-slate-200 pt-4 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Subtotal</span>
          <span>{currency.format(subtotal)}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>VAT (7%)</span>
          <span>{currency.format(vat)}</span>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
          <span>Grand Total</span>
          <span>{currency.format(grandTotal)}</span>
        </div>
      </footer>
    </section>
  );
}