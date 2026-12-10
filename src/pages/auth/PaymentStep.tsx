import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, Smartphone, Wallet } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui/primitives';

export type PaymentMethod = 'upi' | 'google_pay';

export interface PaymentDetails {
  method: PaymentMethod;
  upi_id?: string;
}

const UPI_ID_PATTERN = /^[\w.-]{2,256}@[a-zA-Z]{2,64}$/;

const METHODS: { id: PaymentMethod; label: string; description: string; icon: typeof Wallet }[] = [
  { id: 'upi', label: 'Pay with UPI', description: 'Use any UPI ID — PhonePe, Paytm, BHIM or your bank app', icon: Smartphone },
  { id: 'google_pay', label: 'Google Pay', description: 'Approve the payment instantly in your Google Pay app', icon: Wallet },
];

export function PaymentStep({
  plan,
  schoolName,
  submitting,
  error,
  onBack,
  onPay,
}: {
  plan: { name: string; price_monthly: number; max_students: number };
  schoolName: string;
  submitting: boolean;
  error: string;
  onBack: () => void;
  onPay: (payment: PaymentDetails) => void;
}) {
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('');
  const [touched, setTouched] = useState(false);

  const upiValid = UPI_ID_PATTERN.test(upiId.trim());
  const canPay = method === 'google_pay' || upiValid;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!canPay) return;
    onPay(method === 'upi' ? { method, upi_id: upiId.trim() } : { method });
  };

  return (
    <Card className="p-7 sm:p-9">
      <button
        type="button"
        onClick={onBack}
        className="mb-5 inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to school details
      </button>

      <div className="flex flex-col gap-1">
        <h1 className="text-balance text-2xl font-extrabold text-slate-900">Complete Your Payment</h1>
        <p className="text-xs text-slate-500">Choose how you would like to pay for {schoolName || 'your school'}</p>
      </div>

      <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
        <div>
          <p className="text-sm font-bold text-slate-900">{plan.name} Plan</p>
          <p className="text-[11px] text-slate-500">Up to {plan.max_students} students • billed monthly</p>
        </div>
        <p className="text-lg font-extrabold text-blue-700">${plan.price_monthly}</p>
      </div>

      {error && (
        <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-xs font-semibold text-slate-700">Payment method</legend>
          {METHODS.map((m) => {
            const selected = method === m.id;
            const Icon = m.icon;
            return (
              <label
                key={m.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                  selected ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment-method"
                  value={m.id}
                  checked={selected}
                  onChange={() => setMethod(m.id)}
                  className="sr-only"
                />
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${selected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-sm font-bold text-slate-900">{m.label}</span>
                  <span className="text-[11px] text-slate-500">{m.description}</span>
                </span>
                {selected && <CheckCircle2 className="h-5 w-5 text-blue-600" aria-hidden="true" />}
              </label>
            );
          })}
        </fieldset>

        {method === 'upi' ? (
          <div>
            <label htmlFor="upi-id" className="mb-1 block text-xs font-semibold text-slate-700">UPI ID *</label>
            <Input
              id="upi-id"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="yourname@okaxis"
              autoComplete="off"
              aria-invalid={touched && !upiValid}
              aria-describedby="upi-help"
            />
            <p id="upi-help" className={`mt-1 text-[11px] ${touched && !upiValid ? 'text-red-600' : 'text-slate-400'}`}>
              {touched && !upiValid ? 'Enter a valid UPI ID, e.g. name@okaxis' : 'A collect request will be sent to this UPI ID'}
            </p>
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200 px-4 py-3 text-xs leading-relaxed text-slate-600">
            You will be asked to approve the payment in Google Pay on your phone.
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={submitting || (touched && !canPay)}>
          <Lock className="h-4 w-4" aria-hidden="true" />
          {submitting ? 'Processing Payment...' : method === 'upi' ? `Pay $${plan.price_monthly} via UPI` : `Pay $${plan.price_monthly} with Google Pay`}
        </Button>
      </form>
    </Card>
  );
}
