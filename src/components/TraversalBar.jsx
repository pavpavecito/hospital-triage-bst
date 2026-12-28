import { Play, RotateCcw } from 'lucide-react';
import { getSeverityMeta } from '../bst/TriageBST';

const ORDERS = [
  { id: 'inorder', label: 'Inorder', hint: 'L → Root → R (Sorted)' },
  { id: 'preorder', label: 'Preorder', hint: 'Root → L → R' },
  { id: 'postorder', label: 'Postorder', hint: 'L → R → Root' },
];

export default function TraversalBar({
  activeOrder,
  sequence,
  activeStepIndex,
  isAnimating,
  onRunTraversal,
  onResetHighlight,
}) {
  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#11151d] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
            BST Traversal
          </span>
          {ORDERS.map((ord) => {
            const selected = activeOrder === ord.id;
            return (
              <button
                key={ord.id}
                onClick={() => onRunTraversal(ord.id)}
                disabled={isAnimating}
                title={ord.hint}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  selected
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                    : 'border-slate-700/80 bg-[#161b26] text-slate-300 hover:border-slate-600 hover:text-slate-100'
                } disabled:cursor-not-allowed disabled:opacity-60`}
              >
                <Play className="h-3 w-3" />
                {ord.label}
              </button>
            );
          })}
        </div>

        {(sequence.length > 0 || activeOrder) && (
          <button
            onClick={onResetHighlight}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
          >
            <RotateCcw className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {sequence.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-800/80 pt-3">
          {sequence.map((node, index) => {
            const meta = getSeverityMeta(node.severity);
            const isCurrent = index === activeStepIndex;
            const isVisited = activeStepIndex === -1 || index <= activeStepIndex;

            return (
              <div key={node.id} className="flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] transition-all ${
                    isCurrent
                      ? 'scale-105 border-amber-400 bg-amber-500/20 text-amber-200 shadow-sm'
                      : isVisited
                        ? 'border-slate-700 bg-[#161b26] text-slate-200'
                        : 'border-slate-800/70 bg-[#0d1017] text-slate-500 opacity-50'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                  <span>{node.id}</span>
                  <span className="text-slate-400">({node.severity})</span>
                </span>
                {index < sequence.length - 1 && <span className="text-xs text-slate-600">→</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
