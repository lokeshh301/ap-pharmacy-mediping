import React, { useState } from 'react';
import { UserPlus, Search } from 'lucide-react';

export default function PatientsView({ patients, onAddPatient }) {
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [conditionTag, setConditionTag] = useState('Diabetes');

  const filtered = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.phone.includes(search) ||
      (p.conditionTag || '').toLowerCase().includes(search.toLowerCase())
  );

  async function handleAdd(e) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    await onAddPatient({
      name: name.trim(),
      phone: phone.trim(),
      conditionTag,
    });
    setName('');
    setPhone('');
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form
        onSubmit={handleAdd}
        className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 h-fit"
      >
        <div className="flex items-center gap-2 text-white font-semibold text-sm">
          <UserPlus className="h-4 w-4 text-emerald-400" />
          Add Patient
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Karthik Raja"
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white"
            required
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">WhatsApp / Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white"
            required
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Condition Tag</label>
          <select
            value={conditionTag}
            onChange={(e) => setConditionTag(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white"
          >
            <option>Diabetes</option>
            <option>BP</option>
            <option>Thyroid</option>
            <option>General</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
        >
          Save Patient
        </button>
      </form>

      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-white">
            Patient Directory ({filtered.length})
          </h2>
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, condition..."
              className="pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white w-full sm:w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950 text-slate-400 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Condition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-medium text-white">{p.name}</td>
                  <td className="px-4 py-3 text-slate-300">{p.phone}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {p.conditionTag || 'General'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
