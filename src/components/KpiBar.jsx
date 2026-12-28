import { Activity, AlertTriangle, GitBranch, HeartPulse, Users } from 'lucide-react';
import { getSeverityMeta } from '../bst/TriageBST';

export default function KpiBar({ stats }) {
  const nextMeta = stats.nextPatient ? getSeverityMeta(stats.nextPatient.severity) : null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {/* Total Waiting */}
      <div className="rounded-xl border border-slate-800/90 bg-[#11151d] px-4 py-3 transition-colors hover:border-slate-700">
        <div className="flex items-center justify-between text-xs font-medium text-slate-400">
          <span>Total Waiting</span>
          <Users className="h-3.5 w-3.5 text-slate-500" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-mono text-2xl font-semibold tracking-tight text-slate-100">
            {stats.total}
          </span>
          <span className="text-xs text-slate-500">in queue</span>
        </div>
      </div>

      {/* Critical Count */}
      <div className="rounded-xl border border-slate-800/90 bg-[#11151d] px-4 py-3 transition-colors hover:border-rose-500/30">
        <div className="flex items-center justify-between text-xs font-medium text-slate-400">
          <span>Critical (Sev 1–2)</span>
          <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span
            className={`font-mono text-2xl font-semibold tracking-tight ${
              stats.criticalCount > 0 ? 'text-rose-400' : 'text-slate-300'
            }`}
          >
            {stats.criticalCount}
          </span>
          <span className="text-xs text-slate-500">immediate</span>
        </div>
      </div>

      {/* Next Patient */}
      <div className="col-span-2 rounded-xl border border-amber-500/25 bg-[#131720] px-4 py-3 sm:col-span-1">
        <div className="flex items-center justify-between text-xs font-medium text-amber-400/90">
          <span>Next to Treat (Min)</span>
          <HeartPulse className="h-3.5 w-3.5 text-amber-400" />
        </div>
        {stats.nextPatient ? (
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-100">
                {stats.nextPatient.name}
              </div>
              <div className="font-mono text-[11px] text-slate-400">
                {stats.nextPatient.id} · {stats.nextPatient.arrivalTime}
              </div>
            </div>
            <span
              className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${nextMeta.badgeClass}`}
            >
              S{stats.nextPatient.severity}
            </span>
          </div>
        ) : (
          <div className="mt-2 text-sm text-slate-500">Queue empty</div>
        )}
      </div>

      {/* Tree Height */}
      <div className="rounded-xl border border-slate-800/90 bg-[#11151d] px-4 py-3 transition-colors hover:border-slate-700">
        <div className="flex items-center justify-between text-xs font-medium text-slate-400">
          <span>BST Height</span>
          <GitBranch className="h-3.5 w-3.5 text-amber-400/80" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-mono text-2xl font-semibold tracking-tight text-slate-100">
            {stats.height}
          </span>
          <span className="text-xs text-slate-500">levels</span>
        </div>
      </div>

      {/* Average Severity */}
      <div className="rounded-xl border border-slate-800/90 bg-[#11151d] px-4 py-3 transition-colors hover:border-slate-700">
        <div className="flex items-center justify-between text-xs font-medium text-slate-400">
          <span>Avg Severity</span>
          <Activity className="h-3.5 w-3.5 text-emerald-400/80" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-mono text-2xl font-semibold tracking-tight text-slate-100">
            {stats.total > 0 ? stats.avgSeverity : '—'}
          </span>
          <span className="text-xs text-slate-500">/ 10 scale</span>
        </div>
      </div>
    </div>
  );
}
