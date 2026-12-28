import { useMemo, useRef, useState } from 'react';
import { GitFork, ListOrdered, RotateCcw, ShieldAlert } from 'lucide-react';
import { createInitialTree } from './bst/TriageBST';
import KpiBar from './components/KpiBar';
import PriorityTable from './components/PriorityTable';
import Sidebar from './components/Sidebar';
import TraversalBar from './components/TraversalBar';
import TreeVisualizer from './components/TreeVisualizer';

function formatNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

export default function App() {
  const [tree, setTree] = useState(() => createInitialTree());
  const [viewMode, setViewMode] = useState('tree');
  const [selectedNode, setSelectedNode] = useState(null);

  const [highlightedPath, setHighlightedPath] = useState([]);
  const [activeNodeId, setActiveNodeId] = useState(null);
  const [animationLabel, setAnimationLabel] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  const [traversalOrder, setTraversalOrder] = useState(null);
  const [traversalSeq, setTraversalSeq] = useState([]);
  const [traversalStep, setTraversalStep] = useState(-1);
  const [searchSummary, setSearchSummary] = useState('');

  const nextIdRef = useRef(108);
  const animTokenRef = useRef(0);

  const [activityLog, setActivityLog] = useState([
    {
      id: 'init-1',
      type: 'ADMITTED',
      time: '02:46',
      message: 'Initialized ER Triage BST with 7 active patients.',
    },
  ]);

  const stats = useMemo(() => tree.getStats(), [tree]);
  const sortedPatients = useMemo(() => tree.traverse('inorder'), [tree]);

  const pushLog = (type, message) => {
    setActivityLog((prev) => [
      { id: `${Date.now()}-${Math.random()}`, type, time: formatNow(), message },
      ...prev.slice(0, 29),
    ]);
  };

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const clearHighlights = () => {
    animTokenRef.current += 1;
    setIsAnimating(false);
    setHighlightedPath([]);
    setActiveNodeId(null);
    setAnimationLabel('');
    setTraversalOrder(null);
    setTraversalSeq([]);
    setTraversalStep(-1);
    setSearchSummary('');
  };

  const animatePath = async (pathIds, label, stepMs = 240) => {
    const token = ++animTokenRef.current;
    setIsAnimating(true);
    setAnimationLabel(label);
    setHighlightedPath([]);
    setActiveNodeId(null);

    const accumulated = [];
    for (const id of pathIds) {
      if (animTokenRef.current !== token) return false;
      accumulated.push(id);
      setHighlightedPath([...accumulated]);
      setActiveNodeId(id);
      await sleep(stepMs);
    }

    if (animTokenRef.current !== token) return false;
    setIsAnimating(false);
    return true;
  };

  const handleAdmitPatient = async ({ name, age, symptom, severity }) => {
    clearHighlights();
    const id = `PT-${nextIdRef.current++}`;
    const patient = {
      id,
      name,
      age,
      symptom,
      severity,
      arrivalTime: formatNow(),
    };

    const { tree: nextTree, path } = tree.insert(patient);
    setTree(nextTree);
    setViewMode('tree');
    pushLog('ADMITTED', `${name} (${id}, Sev ${severity}) inserted along ${path.length} nodes.`);

    await animatePath(path, `Inserting ${id} (Sev ${severity})`, 250);
  };

  const handleTreatNext = async () => {
    if (!stats.nextPatient) return;
    clearHighlights();
    const { tree: nextTree, extracted, path } = tree.extractMin();
    if (!extracted) return;

    const ok = await animatePath(path, `Extract-Min → ${extracted.name} (${extracted.id})`, 220);
    if (!ok) return;

    setTree(nextTree);
    setSelectedNode(null);
    setHighlightedPath([]);
    setActiveNodeId(null);
    setAnimationLabel('');
    pushLog(
      'TREATED',
      `Treated ${extracted.name} (${extracted.id}, Sev ${extracted.severity}) — ${extracted.symptom}`,
    );
  };

  const handleDeleteNode = async (id) => {
    clearHighlights();
    const { tree: nextTree, deleted, path, caseType, successorId } = tree.deleteById(id);
    if (!deleted) return;

    const caseLabel =
      caseType === 'two-children'
        ? `2-child delete (successor ${successorId})`
        : caseType === 'one-child'
          ? '1-child relink'
          : 'leaf removal';

    const ok = await animatePath(path, `Discharging ${deleted.id} · ${caseLabel}`, 200);
    if (!ok) return;

    setTree(nextTree);
    setSelectedNode(null);
    setHighlightedPath([]);
    setActiveNodeId(null);
    setAnimationLabel('');
    pushLog(
      'DISCHARGED',
      `Discharged ${deleted.name} (${deleted.id}, Sev ${deleted.severity}) via ${caseLabel}.`,
    );
  };

  const handleSearch = async (query) => {
    clearHighlights();
    const isNumeric = /^\d+$/.test(query);
    let result;
    if (isNumeric) {
      const score = Number(query);
      result = tree.searchBySeverity(score);
    } else {
      result = tree.searchByName(query);
    }

    const { matches, path } = result;
    if (matches.length === 0) {
      setSearchSummary(`No patient matching "${query}".`);
      pushLog('SEARCH', `Search "${query}" — 0 matches.`);
      if (path.length > 0) {
        await animatePath(path, `Searched ${path.length} nodes · Not found`, 200);
      }
      return;
    }

    const first = matches[0];
    setSearchSummary(
      `Found ${matches.length} match${matches.length > 1 ? 'es' : ''}: ${first.name} (${first.id}, Sev ${first.severity})`,
    );
    pushLog('SEARCH', `Located ${first.name} (${first.id}, Sev ${first.severity}) in ${path.length} hops.`);
    setViewMode('tree');
    await animatePath(path, `Found ${first.id} · ${first.name}`, 240);
  };

  const handleRunTraversal = async (order) => {
    clearHighlights();
    const seq = tree.traverse(order);
    if (seq.length === 0) return;

    const token = ++animTokenRef.current;
    setTraversalOrder(order);
    setTraversalSeq(seq);
    setIsAnimating(true);
    setViewMode('tree');
    setAnimationLabel(`${order.toUpperCase()} traversal (${seq.length} nodes)`);

    const visited = [];
    for (let i = 0; i < seq.length; i++) {
      if (animTokenRef.current !== token) return;
      visited.push(seq[i].id);
      setTraversalStep(i);
      setHighlightedPath([...visited]);
      setActiveNodeId(seq[i].id);
      await sleep(320);
    }

    if (animTokenRef.current !== token) return;
    setIsAnimating(false);
    setActiveNodeId(null);
    setAnimationLabel(`${order.toUpperCase()} complete`);
  };

  const handleResetDemo = () => {
    clearHighlights();
    setSelectedNode(null);
    setTree(createInitialTree());
    nextIdRef.current = 108;
    pushLog('ADMITTED', 'Reset queue to 7 sample ER patients.');
  };

  return (
    <div className="min-h-screen bg-[#090b0f] text-slate-100">
      {/* Top Clinical Header */}
      <header className="border-b border-slate-800/80 bg-[#0b0e14]/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-slate-100">
                  Aegis ER Triage Console
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  BST LIVE
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Binary Search Tree Priority Dispatch · Severity 1 (Critical) → 10 (Non-Urgent)
              </p>
            </div>
          </div>

          <button
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#11151d] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Sample Queue
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-5 sm:px-6">
        {/* Top KPI Bar */}
        <KpiBar stats={stats} />

        {/* Main Workspace Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left / Center Stage */}
          <section className="space-y-4 lg:col-span-8">
            {/* View Toggle & Severity Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-lg border border-slate-800 bg-[#11151d] p-1">
                <button
                  onClick={() => setViewMode('tree')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    viewMode === 'tree'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <GitFork className="h-3.5 w-3.5" />
                  Live BST Tree
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    viewMode === 'table'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ListOrdered className="h-3.5 w-3.5" />
                  Priority Queue ({stats.total})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  Critical (1–2)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  Urgent (3–4)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Standard (5–7)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-slate-400" />
                  Non-Urgent (8–10)
                </span>
              </div>
            </div>

            {/* Toggleable Main Stage */}
            {viewMode === 'tree' ? (
              <TreeVisualizer
                tree={tree}
                highlightedPath={highlightedPath}
                activeNodeId={activeNodeId}
                nextPatientId={stats.nextPatient?.id ?? null}
                selectedNode={selectedNode}
                onSelectNode={setSelectedNode}
                onDeleteNode={handleDeleteNode}
                onTreatMin={handleTreatNext}
                animationLabel={animationLabel}
              />
            ) : (
              <PriorityTable
                patients={sortedPatients}
                nextPatientId={stats.nextPatient?.id ?? null}
                onTreatNext={handleTreatNext}
                onDeletePatient={handleDeleteNode}
              />
            )}

            {/* Interactive Traversal Bar */}
            <TraversalBar
              activeOrder={traversalOrder}
              sequence={traversalSeq}
              activeStepIndex={traversalStep}
              isAnimating={isAnimating}
              onRunTraversal={handleRunTraversal}
              onResetHighlight={clearHighlights}
            />
          </section>

          {/* Compact Right Sidebar */}
          <div className="lg:col-span-4">
            <Sidebar
              nextPatient={stats.nextPatient}
              onTreatNext={handleTreatNext}
              onAdmitPatient={handleAdmitPatient}
              onSearch={handleSearch}
              onClearSearch={clearHighlights}
              searchSummary={searchSummary}
              activityLog={activityLog}
              isAnimating={isAnimating}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
