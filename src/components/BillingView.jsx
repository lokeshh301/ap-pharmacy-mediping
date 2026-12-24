import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Printer, CheckCircle2 } from 'lucide-react';
import { formatCurrency, addDaysISO, getLocalTodayISO } from '../utils/whatsapp';

export default function BillingView({ patients, bills, clinicName, onCreateBill }) {
  const [phoneQuery, setPhoneQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [newName, setNewName] = useState('');
  const [newCondition, setNewCondition] = useState('Diabetes');

  const [items, setItems] = useState([{ name: 'Consultation Fee', qty: 1, price: 300 }]);
  const [paymentMode, setPaymentMode] = useState('UPI');

  const [enableReminder, setEnableReminder] = useState(true);
  const [remindDays, setRemindDays] = useState('30');
  const [customDate, setCustomDate] = useState(addDaysISO(30));
  const [reminderType, setReminderType] = useState('CHECKUP');

  const [receipt, setReceipt] = useState(null);
  const [saving, setSaving] = useState(false);

  const matchedPatient = useMemo(() => {
    if (selectedPatientId) return patients.find((p) => p.id === selectedPatientId) || null;
    const cleaned = phoneQuery.trim();
    if (cleaned.length >= 4) {
      return patients.find((p) => p.phone.includes(cleaned)) || null;
    }
    return null;
  }, [patients, phoneQuery, selectedPatientId]);

  const totalAmount = items.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
    0
  );

  function addItemRow() {
    setItems((prev) => [...prev, { name: '', qty: 1, price: '' }]);
  }

  function updateItem(idx, field, value) {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  }

  function removeItem(idx) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanedItems = items.filter((it) => it.name.trim() && Number(it.price) > 0);
    if (cleanedItems.length === 0) return;
    if (!matchedPatient && (!phoneQuery.trim() || !newName.trim())) return;

    setSaving(true);
    try {
      const dueDate = remindDays === 'CUSTOM' ? customDate : addDaysISO(Number(remindDays));
      const created = await onCreateBill({
        existingPatient: matchedPatient,
        newPatient: matchedPatient
          ? null
          : {
              name: newName.trim(),
              phone: phoneQuery.trim(),
              conditionTag: newCondition,
            },
        items: cleanedItems.map((i) => ({
          name: i.name.trim(),
          qty: Number(i.qty) || 1,
          price: Number(i.price) || 0,
        })),
        totalAmount,
        paymentMode,
        reminder: enableReminder
          ? {
              dueDate,
              type: reminderType,
            }
          : null,
      });

      setReceipt(created.newBill);
      setPhoneQuery('');
      setSelectedPatientId('');
      setNewName('');
      setItems([{ name: 'Consultation Fee', qty: 1, price: 300 }]);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-5 no-print"
      >
        <h2 className="text-base font-semibold text-white">15-Second Quick Bill</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Search by Phone Number</label>
            <input
              type="tel"
              value={phoneQuery}
              onChange={(e) => {
                setPhoneQuery(e.target.value);
                setSelectedPatientId('');
              }}
              placeholder="e.g. 9840112233"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
              required={!matchedPatient}
            />
          </div>

          {matchedPatient ? (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex flex-col justify-center">
              <span className="text-xs text-emerald-300 font-medium">Existing Patient Found</span>
              <span className="text-sm text-white font-semibold">
                {matchedPatient.name} ({matchedPatient.conditionTag})
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Patient Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Condition</label>
                <select
                  value={newCondition}
                  onChange={(e) => setNewCondition(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  <option>Diabetes</option>
                  <option>BP</option>
                  <option>Thyroid</option>
                  <option>General</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-400">Bill Items</label>
            <button
              type="button"
              onClick={addItemRow}
              className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" /> Add item
            </button>
          </div>

          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <input
                type="text"
                placeholder="Medicine / Consultation"
                value={item.name}
                onChange={(e) => updateItem(idx, 'name', e.target.value)}
                className="col-span-6 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white"
              />
              <input
                type="number"
                min="1"
                value={item.qty}
                onChange={(e) => updateItem(idx, 'qty', e.target.value)}
                className="col-span-2 px-2 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white text-center"
              />
              <input
                type="number"
                min="0"
                placeholder="₹"
                value={item.price}
                onChange={(e) => updateItem(idx, 'price', e.target.value)}
                className="col-span-3 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white"
              />
              <button
                type="button"
                onClick={() => removeItem(idx)}
                className="col-span-1 flex justify-center text-slate-500 hover:text-rose-400"
                disabled={items.length === 1}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm font-medium text-white">
              <input
                type="checkbox"
                checked={enableReminder}
                onChange={(e) => setEnableReminder(e.target.checked)}
                className="rounded border-slate-600"
              />
              Schedule Next WhatsApp Reminder
            </label>
          </div>

          {enableReminder && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={remindDays}
                onChange={(e) => setRemindDays(e.target.value)}
                className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
              >
                <option value="7">In 7 days</option>
                <option value="15">In 15 days</option>
                <option value="30">In 30 days</option>
                <option value="CUSTOM">Custom date</option>
              </select>

              {remindDays === 'CUSTOM' && (
                <input
                  type="date"
                  value={customDate}
                  min={getLocalTodayISO()}
                  onChange={(e) => setCustomDate(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
                />
              )}

              <select
                value={reminderType}
                onChange={(e) => setReminderType(e.target.value)}
                className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white"
              >
                <option value="CHECKUP">Checkup Follow-up</option>
                <option value="REFILL">Medicine Refill</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400">Payment:</span>
            {['UPI', 'Cash'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPaymentMode(mode)}
                className={`px-3 py-1 rounded-md text-xs font-medium border ${
                  paymentMode === mode
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs text-slate-400">Total Amount</p>
              <p className="text-xl font-bold text-white">{formatCurrency(totalAmount)}</p>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold"
            >
              {saving ? 'Saving...' : 'Save Bill & Reminder'}
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-4">
        {receipt ? (
          <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between no-print">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="h-4 w-4" /> Bill Saved
              </span>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white"
              >
                <Printer className="h-3.5 w-3.5" /> Print Receipt
              </button>
            </div>
            <div className="text-center border-b border-slate-800 pb-2">
              <h3 className="font-bold text-white">{clinicName}</h3>
              <p className="text-xs text-slate-400">Date: {receipt.billedAt}</p>
            </div>
            <div className="text-xs space-y-1 text-slate-300">
              <p><strong>Patient:</strong> {receipt.patientName}</p>
              <p><strong>Phone:</strong> {receipt.patientPhone}</p>
              <p><strong>Payment:</strong> {receipt.paymentMode}</p>
            </div>
            <div className="border-t border-b border-slate-800 py-2 space-y-1 text-xs">
              {receipt.items.map((it, i) => (
                <div key={i} className="flex justify-between text-slate-200">
                  <span>{it.name} × {it.qty}</span>
                  <span>{formatCurrency(it.qty * it.price)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-bold text-white text-sm">
              <span>Total</span>
              <span>{formatCurrency(receipt.totalAmount)}</span>
            </div>
          </div>
        ) : null}

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 no-print">
          <h3 className="text-sm font-semibold text-white mb-3">Recent Bills</h3>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {bills.length === 0 ? (
              <p className="text-xs text-slate-400">No bills yet.</p>
            ) : (
              bills.slice(0, 8).map((b) => (
                <div
                  key={b.id}
                  className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-medium text-white">{b.patientName}</p>
                    <p className="text-slate-400">{b.billedAt} • {b.paymentMode}</p>
                  </div>
                  <span className="font-semibold text-emerald-400">
                    {formatCurrency(b.totalAmount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
