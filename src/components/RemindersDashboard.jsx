import React, { useMemo, useState } from 'react';
import { MessageCircle, CheckCircle2, Clock, AlertCircle, CalendarDays } from 'lucide-react';
import { buildWhatsAppLink, getLocalTodayISO, addDaysISO } from '../utils/whatsapp';

export default function RemindersDashboard({ reminders, clinicName, onStatusChange }) {
  const [filter, setFilter] = useState('ALL_OPEN');
  const today = getLocalTodayISO();
  const threeDaysOut = addDaysISO(3);

  const categorized = useMemo(() => {
    const open = reminders.filter((r) => r.status !== 'COMPLETED');
    return {
      dueToday: open.filter((r) => r.dueDate === today),
      overdue: open.filter((r) => r.dueDate < today),
      upcoming: open.filter((r) => r.dueDate > today && r.dueDate <= threeDaysOut),
      allOpen: open,
      completed: reminders.filter((r) => r.status === 'COMPLETED'),
    };
  }, [reminders, today, threeDaysOut]);

  const list =
    filter === 'TODAY'
      ? categorized.dueToday
      : filter === 'OVERDUE'
      ? categorized.overdue
      : filter === 'UPCOMING'
      ? categorized.upcoming
      : filter === 'COMPLETED'
      ? categorized.completed
      : categorized.allOpen;

  const stats = [
    { id: 'TODAY', label: 'Due Today', count: categorized.dueToday.length, color: 'text-emerald-400', icon: CalendarDays },
    { id: 'OVERDUE', label: 'Overdue', count: categorized.overdue.length, color: 'text-rose-400', icon: AlertCircle },
    { id: 'UPCOMING', label: 'Next 3 Days', count: categorized.upcoming.length, color: 'text-sky-400', icon: Clock },
    { id: 'COMPLETED', label: 'Completed', count: categorized.completed.length, color: 'text-slate-300', icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => {
          const Icon = s.icon;
          const active = filter === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setFilter(active ? 'ALL_OPEN' : s.id)}
              className={`text-left p-4 rounded-xl border transition ${
                active
                  ? 'bg-slate-800 border-emerald-500/60'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{s.label}</span>
                <Icon className={`h-4 w-4 ${s.color}`} />
              </div>
              <p className="text-2xl font-bold text-white mt-2">{s.count}</p>
            </button>
          );
        })}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            {filter === 'ALL_OPEN'
              ? 'All Active Reminders'
              : filter === 'TODAY'
              ? 'Due Today'
              : filter === 'OVERDUE'
              ? 'Overdue Follow-ups'
              : filter === 'UPCOMING'
              ? 'Upcoming (Next 3 Days)'
              : 'Completed Reminders'}
          </h2>
          {filter !== 'ALL_OPEN' && (
            <button
              onClick={() => setFilter('ALL_OPEN')}
              className="text-xs text-emerald-400 hover:underline"
            >
              Show all open
            </button>
          )}
        </div>

        {list.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            No reminders in this view. Create a bill to schedule the next patient reminder.
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {list.map((r) => {
              const isOverdue = r.status !== 'COMPLETED' && r.dueDate < today;
              const isToday = r.status !== 'COMPLETED' && r.dueDate === today;
              const waUrl = buildWhatsAppLink({
                phone: r.patientPhone,
                patientName: r.patientName,
                clinicName,
                dueDate: r.dueDate,
                type: r.type,
              });

              return (
                <div
                  key={r.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/40"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-white">{r.patientName}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {r.conditionTag || 'General'}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                        {r.type === 'REFILL' ? 'Medicine Refill' : 'Checkup'}
                      </span>
                      {r.status === 'SENT' && (
                        <span className="text-xs px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">
                          Sent
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Phone: {r.patientPhone} • Due:{' '}
                      <span
                        className={
                          isOverdue
                            ? 'text-rose-400 font-medium'
                            : isToday
                            ? 'text-emerald-400 font-medium'
                            : 'text-slate-300'
                        }
                      >
                        {r.dueDate}
                        {isOverdue ? ' (Overdue)' : isToday ? ' (Today)' : ''}
                      </span>
                    </p>
                  </div>

                  {r.status !== 'COMPLETED' && (
                    <div className="flex items-center gap-2">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => onStatusChange(r.id, 'SENT')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Send WhatsApp
                      </a>
                      <button
                        onClick={() => onStatusChange(r.id, 'COMPLETED')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Done
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
