import { useState } from 'react';
import { CreditCard, Smartphone, Lock, X } from 'lucide-react';

export default function PaymentModal({ event, onClose, onSuccess }) {
  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('student@okaxis');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [processing, setProcessing] = useState(false);

  if (!event) return null;

  const handlePay = (e) => {
    e.preventDefault();
    setProcessing(true);
    setTimeout(() => {
      const paymentId = `pay_test_${Date.now()}`;
      setProcessing(false);
      onSuccess(paymentId);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider font-semibold text-indigo-400">
              Test Mode Checkout
            </span>
            <h2 className="text-lg font-bold text-zinc-100 mt-0.5">{event.title}</h2>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between">
          <span className="text-sm text-zinc-400">Registration Fee</span>
          <span className="text-xl font-bold text-zinc-100">₹{event.price}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-950 rounded-xl border border-zinc-800">
          <button
            type="button"
            onClick={() => setMethod('upi')}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
              method === 'upi' ? 'bg-indigo-600 text-white' : 'text-zinc-400'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            UPI
          </button>
          <button
            type="button"
            onClick={() => setMethod('card')}
            className={`py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
              method === 'card' ? 'bg-indigo-600 text-white' : 'text-zinc-400'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            Card
          </button>
        </div>

        <form onSubmit={handlePay} className="space-y-4">
          {method === 'upi' ? (
            <div>
              <label className="block text-xs text-zinc-400 mb-1">UPI ID</label>
              <input
                type="text"
                required
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
              />
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Test Card Number</label>
                <input
                  type="text"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  defaultValue="12/28"
                  className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
                />
                <input
                  type="text"
                  defaultValue="424"
                  className="px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={processing}
            className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {processing ? 'Processing Payment...' : `Pay ₹${event.price} & Register`}
          </button>
        </form>
      </div>
    </div>
  );
}
