import { useMemo } from 'react';
import { Clock, Trash2, UserCheck, X } from 'lucide-react';
import { getSeverityMeta } from '../bst/TriageBST';

/**
 * Computes non-overlapping (x, y) coordinates using inorder rank for X
 * and tree depth for Y.
 */
function computeTreeLayout(root) {
  if (!root) return { nodes: [], edges: [], width: 900, height: 420 };

  const nodes = [];
  const edges = [];
  let xIndex = 0;
  let maxDepth = 0;

  const assignPositions = (node, depth, parentId = null) => {
    if (!node) return;
    maxDepth = Math.max(maxDepth, depth);
    assignPositions(node.left, depth + 1, node.id);

    const currentRank = xIndex++;
    nodes.push({
      ...node.toData(),
      rank: currentRank,
      depth,
      parentId,
      hasLeft: Boolean(node.left),
      hasRight: Boolean(node.right),
    });

    if (parentId) {
      edges.push({ from: parentId, to: node.id });
    }

    assignPositions(node.right, depth + 1, node.id);
  };

  assignPositions(root, 0);

  const count = nodes.length;
  const horizontalGap = Math.max(108, Math.min(148, 860 / Math.max(count, 1)));
  const paddingX = 90;
  const paddingY = 66;
  const levelHeight = 104;

  const width = Math.max(820, (count - 1) * horizontalGap + paddingX * 2);
  const height = Math.max(380, maxDepth * levelHeight + paddingY * 2 + 24);

  const posById = new Map();
  for (const n of nodes) {
    const x = count === 1 ? width / 2 : paddingX + n.rank * horizontalGap;
    const y = paddingY + n.depth * levelHeight;
    n.x = x;
    n.y = y;
    posById.set(n.id, { x, y });
  }

  const positionedEdges = edges.map((e) => ({
    ...e,
    fromPos: posById.get(e.from),
    toPos: posById.get(e.to),
  }));

  return { nodes, edges: positionedEdges, width, height };
}

export default function TreeVisualizer({
  tree,
  highlightedPath = [],
  activeNodeId = null,
  nextPatientId = null,
  selectedNode,
  onSelectNode,
  onDeleteNode,
  onTreatMin,
  animationLabel,
}) {
  const layout = useMemo(() => computeTreeLayout(tree.root), [tree]);

  const pathSet = useMemo(() => new Set(highlightedPath), [highlightedPath]);

  const isEdgeHighlighted = (fromId, toId) => {
    for (let i = 0; i < highlightedPath.length - 1; i++) {
      if (highlightedPath[i] === fromId && highlightedPath[i + 1] === toId) {
        return true;
      }
    }
    return false;
  };

  if (!tree.root) {
    return (
      <div className="flex h-[440px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0d1017] text-center">
        <p className="text-sm font-medium text-slate-300">No patients currently in triage</p>
        <p className="mt-1 text-xs text-slate-500">
          Admit a patient from the sidebar to initialize the Binary Search Tree.
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-800/90 bg-[#0c0f15]">
      {/* Subtle clinical grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(148, 163, 184, 0.18) 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Animation status pill */}
      {animationLabel && (
        <div className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full border border-amber-500/40 bg-[#151922]/95 px-3 py-1 text-xs font-medium text-amber-300 shadow-lg backdrop-blur">
          <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
          {animationLabel}
        </div>
      )}

      {/* Selected Node Inspector Popover */}
      {selectedNode && (
        <div className="absolute right-4 top-4 z-20 w-72 rounded-xl border border-slate-700/80 bg-[#131722]/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-slate-400">{selectedNode.id}</span>
                <span
                  className={`rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                    getSeverityMeta(selectedNode.severity).badgeClass
                  }`}
                >
                  Sev {selectedNode.severity} · {getSeverityMeta(selectedNode.severity).label}
                </span>
              </div>
              <h4 className="mt-1 text-sm font-semibold text-slate-100">{selectedNode.name}</h4>
            </div>
            <button
              onClick={() => onSelectNode(null)}
              className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
              aria-label="Close inspector"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 space-y-1.5 border-t border-slate-800 pt-3 text-xs text-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-500">Age</span>
              <span className="font-mono">{selectedNode.age} yrs</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Arrival</span>
              <span className="flex items-center gap-1 font-mono">
                <Clock className="h-3 w-3 text-slate-500" />
                {selectedNode.arrivalTime}
              </span>
            </div>
            <div className="pt-1">
              <span className="text-slate-500">Presentation</span>
              <p className="mt-0.5 leading-relaxed text-slate-200">{selectedNode.symptom}</p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            {selectedNode.id === nextPatientId && (
              <button
                onClick={() => {
                  onTreatMin();
                  onSelectNode(null);
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Treat Next
              </button>
            )}
            <button
              onClick={() => {
                onDeleteNode(selectedNode.id);
                onSelectNode(null);
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Discharge
            </button>
          </div>
        </div>
      )}

      {/* Responsive SVG Canvas */}
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="h-[440px] w-full min-w-[680px] select-none"
        >
          <defs>
            <filter id="amber-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Edges */}
          {layout.edges.map((edge) => {
            const highlighted = isEdgeHighlighted(edge.from, edge.to);
            const midY = (edge.fromPos.y + edge.toPos.y) / 2;
            const d = `M ${edge.fromPos.x} ${edge.fromPos.y} C ${edge.fromPos.x} ${midY}, ${edge.toPos.x} ${midY}, ${edge.toPos.x} ${edge.toPos.y}`;

            return (
              <g key={`${edge.from}-${edge.to}`}>
                {highlighted && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="6"
                    strokeOpacity="0.28"
                    filter="url(#amber-glow)"
                  />
                )}
                <path
                  d={d}
                  fill="none"
                  stroke={highlighted ? '#fbbf24' : '#263042'}
                  strokeWidth={highlighted ? 2.5 : 1.75}
                  className="transition-all duration-300"
                />
              </g>
            );
          })}

          {/* Nodes */}
          {layout.nodes.map((node) => {
            const meta = getSeverityMeta(node.severity);
            const isHighlighted = pathSet.has(node.id);
            const isActive = activeNodeId === node.id;
            const isSelected = selectedNode?.id === node.id;
            const isNext = node.id === nextPatientId;
            const firstName = node.name.split(' ')[0];

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => onSelectNode(node)}
                className="cursor-pointer transition-transform duration-300"
              >
                {/* Active pulse ring */}
                {isActive && (
                  <circle
                    r="34"
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="2.5"
                    className="animate-pulse-ring"
                  />
                )}

                {/* Highlight halo */}
                {(isHighlighted || isSelected) && (
                  <rect
                    x="-48"
                    y="-30"
                    width="96"
                    height="60"
                    rx="14"
                    fill="none"
                    stroke={isSelected ? '#f8fafc' : '#f59e0b'}
                    strokeWidth="2"
                    strokeOpacity="0.85"
                  />
                )}

                {/* Main node card */}
                <rect
                  x="-44"
                  y="-26"
                  width="88"
                  height="52"
                  rx="11"
                  fill={meta.fill}
                  stroke={isActive ? '#fbbf24' : meta.stroke}
                  strokeWidth={isActive ? 2.2 : 1.5}
                />

                {/* Next-to-treat tag */}
                {isNext && (
                  <g transform="translate(0, -35)">
                    <rect
                      x="-23"
                      y="-8"
                      width="46"
                      height="15"
                      rx="5"
                      fill="#f59e0b"
                    />
                    <text
                      textAnchor="middle"
                      y="3"
                      fill="#090b0f"
                      fontSize="9"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      NEXT
                    </text>
                  </g>
                )}

                {/* Severity pill inside node */}
                <text
                  x="-34"
                  y="-7"
                  fill={meta.text}
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  S{node.severity}
                </text>

                {/* Patient ID */}
                <text
                  x="34"
                  y="-7"
                  textAnchor="end"
                  fill="#64748b"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.id}
                </text>

                {/* Patient Name */}
                <text
                  x="0"
                  y="14"
                  textAnchor="middle"
                  fill="#f1f5f9"
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  {firstName.length > 10 ? `${firstName.slice(0, 9)}…` : firstName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
