import { Trash2, UserCheck } from 'lucide-react';
import { getSeverityMeta } from '../bst/TriageBST';

export default function PriorityTable({ patients, nextPatientId, onTreatNext, onDeletePatient }) {
  if (patients.length === 0) {
    return (
      <div className="flex h-[440px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0d1017] text-center">
        <p className="text-sm font-medium text-slate-300">Priority queue is empty</p>
        <p className="mt-1 text-xs text-slate-500">All patients have been treated or discharged.</p>
      </div>
    );
  }

  return (
    <div className="h-[440px] overflow-auto rounded-xl border border-slate-800/90 bg-[#0c0f15]">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="sticky top-0 z-10 border-b border-slate-800 bg-[#11151d] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <tr>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Severity</th>
            <th className="px-4 py-3">Patient</th>
            <th className="hidden px-4 py-3 md:table-cell">Chief Complaint</th>
            <th className="px-4 py-3">Arrival</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/70">
          {patients.map((patient, idx) => {
            const meta = getSeverityMeta(patient.severity);
            const isNext = patient.id === nextPatientId;

            return (
              <tr
                key={patient.id}
                className={`transition-colors hover:bg-slate-800/35 ${
                  isNext ? 'bg-amber-500/[0.04]' : ''
                }`}
              >
                <td className="px-4 py-3 font-mono text-xs text-slate-400">
                  #{idx + 1}
                  {isNext && (
                    <span className="ml-2 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                      NEXT
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${meta.badgeClass}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                    {patient.severity} · {meta.label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-slate-100">{patient.name}</div>
                  <div className="font-mono text-xs text-slate-500">
                    {patient.id} · {patient.age} yrs
                  </div>
                </td>
                <td className="hidden max-w-xs truncate px-4 py-3 text-xs text-slate-300 md:table-cell">
                  {patient.symptom}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-400">{patient.arrivalTime}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {isNext && (
                      <button
                        onClick={onTreatNext}
                        className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2.5 py-1 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        Treat
                      </button>
                    )}
                    <button
                      onClick={() => onDeletePatient(patient.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/60 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Discharge
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
