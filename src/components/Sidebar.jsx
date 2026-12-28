import { useState } from 'react';
import { Plus, Search, Stethoscope, X } from 'lucide-react';
import { getSeverityMeta } from '../bst/TriageBST';

export default function Sidebar({
  nextPatient,
  onTreatNext,
  onAdmitPatient,
  onSearch,
  onClearSearch,
  searchSummary,
  activityLog,
  isAnimating,
}) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [symptom, setSymptom] = useState('');
  const [severity, setSeverity] = useState(3);
  const [searchQuery, setSearchQuery] = useState('');

  const severityMeta = getSeverityMeta(severity);

  const handleAdmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !age || !symptom.trim()) return;
    onAdmitPatient({
      name: name.trim(),
      age: Number(age),
      symptom: symptom.trim(),
      severity: Number(severity),
    });
    setName('');
    setAge('');
    setSymptom('');
    setSeverity(3);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    onSearch(searchQuery.trim());
  };

  return (
    <aside className="flex flex-col gap-4">
      {/* Primary Action: Treat Next Patient */}
      <div className="rounded-xl border border-amber-500/30 bg-[#131722] p-4">
        <button
          onClick={onTreatNext}
          disabled={!nextPatient || isAnimating}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-amber-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          <Stethoscope className="h-4 w-4" />
          Treat Next Patient (Extract-Min)
        </button>
        {nextPatient ? (
          <p className="mt-2 text-center text-xs text-slate-400">
            Up next: <span className="font-medium text-slate-200">{nextPatient.name}</span>{' '}
            <span className="font-mono text-amber-400">(Sev {nextPatient.severity})</span>
          </p>
        ) : (
          <p className="mt-2 text-center text-xs text-slate-500">No waiting patients</p>
        )}
      </div>

      {/* Search Bar */}
      <div className="rounded-xl border border-slate-800/90 bg-[#11151d] p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          BST Search
        </h3>
        <form onSubmit={handleSearchSubmit} className="mt-2.5 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Severity (1–10) or name..."
              className="w-full rounded-lg border border-slate-700/80 bg-[#0b0e14] py-1.5 pl-8 pr-7 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  onClearSearch();
                }}
                className="absolute right-2 top-2 text-slate-500 hover:text-slate-300"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isAnimating}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
          >
            Find
          </button>
        </form>
        {searchSummary && (
          <p className="mt-2 font-mono text-[11px] text-amber-300/90">{searchSummary}</p>
        )}
      </div>

      {/* Admit Patient Form */}
      <form
        onSubmit={handleAdmit}
        className="rounded-xl border border-slate-800/90 bg-[#11151d] p-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Admit Patient
          </h3>
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold ${severityMeta.badgeClass}`}
          >
            S{severity} · {severityMeta.label}
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="col-span-2 rounded-lg border border-slate-700/80 bg-[#0b0e14] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
            />
            <input
              type="number"
              required
              min="0"
              max="120"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Age"
              className="rounded-lg border border-slate-700/80 bg-[#0b0e14] px-3 py-1.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
            />
          </div>

          <input
            type="text"
            required
            value={symptom}
            onChange={(e) => setSymptom(e.target.value)}
            placeholder="Chief complaint / symptom"
            className="w-full rounded-lg border border-slate-700/80 bg-[#0b0e14] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
          />

          <div className="pt-1">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>1 (Critical)</span>
              <span>Severity: {severity}</span>
              <span>10 (Non-Urgent)</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={severity}
              onChange={(e) => setSeverity(Number(e.target.value))}
              className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={isAnimating}
            className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#18202e] px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-amber-500/50 hover:bg-[#1e2838] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5 text-amber-400" />
            Insert into Triage BST
          </button>
        </div>
      </form>

      {/* Activity & Recently Treated Log */}
      <div className="flex-1 rounded-xl border border-slate-800/90 bg-[#11151d] p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Clinical Activity Log
          </h3>
          <span className="font-mono text-[11px] text-slate-500">{activityLog.length} events</span>
        </div>

        <div className="mt-3 max-h-[240px] space-y-2 overflow-y-auto pr-1">
          {activityLog.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-800/80 bg-[#0b0e14] px-3 py-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mono text-[10px] font-semibold uppercase ${
                    item.type === 'TREATED'
                      ? 'text-emerald-400'
                      : item.type === 'ADMITTED'
                        ? 'text-amber-400'
                        : item.type === 'DISCHARGED'
                          ? 'text-rose-400'
                          : 'text-sky-400'
                  }`}
                >
                  {item.type}
                </span>
                <span className="font-mono text-[10px] text-slate-500">{item.time}</span>
              </div>
              <p className="mt-0.5 text-slate-200">{item.message}</p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
