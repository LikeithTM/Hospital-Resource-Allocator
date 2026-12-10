import { useState, useEffect, useRef, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { knapsack } from '../algorithms/knapsack';
import {
  Play, Pause, SkipForward, SkipBack, RotateCcw,
  Zap, AlertTriangle, ChevronRight, CheckCircle2,
  XCircle, ArrowRight, FastForward, Rewind
} from 'lucide-react';

const SPEEDS = [
  { label: '0.5×', ms: 600 },
  { label: '1×',   ms: 300 },
  { label: '2×',   ms: 120 },
  { label: '4×',   ms: 50  },
];

function DPCell({ value, state, isNew }) {
  const cls =
    state === 'active'   ? 'dp-cell-active' :
    state === 'include'  ? 'dp-cell-include' :
    state === 'exclude'  ? 'dp-cell-exclude' :
    state === 'selected' ? 'dp-cell-selected' :
    state === 'filled'   ? 'dp-cell-filled' :
                           'dp-cell-empty';

  return (
    <td
      className={`${cls} ${isNew ? 'cell-fill-anim' : ''}`}
      style={{ minWidth: '2.5rem', height: '1.875rem', textAlign: 'center', fontSize: '0.65rem', fontFamily: 'monospace' }}
    >
      {value !== undefined && value !== null ? value : ''}
    </td>
  );
}

export default function OptimizationPage() {
  const navigate = useNavigate();
  const patients = useStore(s => s.patients);
  const getTotalCapacity = useStore(s => s.getTotalCapacity);
  const runOptimization = useStore(s => s.runOptimization);

  const capacity = getTotalCapacity();

  const [result, setResult] = useState(null);
  const [currentStep, setCurrentStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [hasRun, setHasRun] = useState(false);
  const [displayDP, setDisplayDP] = useState(null);
  const [selectedCells, setSelectedCells] = useState(new Set());

  const intervalRef = useRef(null);
  const speed = SPEEDS[speedIdx].ms;

  // Limit columns for visualization (cap at 40 for performance)
  const vizCapacity = Math.min(capacity, 40);
  const isLargeCapacity = capacity > 40;

  const startAnimation = useCallback(() => {
    if (!result) return;
    setPlaying(true);
  }, [result]);

  const stopAnimation = useCallback(() => {
    setPlaying(false);
    clearInterval(intervalRef.current);
  }, []);

  // Auto-advance when playing
  useEffect(() => {
    if (!playing || !result) return;
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= result.steps.length - 1) {
          setPlaying(false);
          clearInterval(intervalRef.current);
          return prev;
        }
        return prev + 1;
      });
    }, speed);
    return () => clearInterval(intervalRef.current);
  }, [playing, speed, result]);

  // Update displayDP on step change
  useEffect(() => {
    if (!result || currentStep < 0) {
      setDisplayDP(null);
      setSelectedCells(new Set());
      return;
    }
    const step = result.steps[Math.min(currentStep, result.steps.length - 1)];
    setDisplayDP(step.dpSnapshot);

    // After all steps, compute selected cells for traceback highlight
    if (currentStep >= result.steps.length - 1) {
      const sel = new Set();
      let w = result.capacity;
      const dp = result.dp;
      for (let i = result.n; i > 0; i--) {
        if (dp[i][w] !== dp[i-1][w]) {
          sel.add(`${i},${w}`);
          w -= patients[i-1].weight;
        }
      }
      setSelectedCells(sel);
    } else {
      setSelectedCells(new Set());
    }
  }, [currentStep, result, patients]);

  const handleRunOptimization = () => {
    if (patients.length === 0) return;
    const res = knapsack(patients, capacity);
    // Store in global state too
    runOptimization();
    setResult(res);
    setCurrentStep(-1);
    setPlaying(false);
    setDisplayDP(null);
    setSelectedCells(new Set());
    setHasRun(true);
  };

  const handleReset = () => {
    setCurrentStep(-1);
    setPlaying(false);
    clearInterval(intervalRef.current);
    setDisplayDP(null);
    setSelectedCells(new Set());
  };

  const currentStepData = result && currentStep >= 0
    ? result.steps[Math.min(currentStep, result.steps.length - 1)]
    : null;

  const progress = result ? Math.round(((currentStep + 1) / result.steps.length) * 100) : 0;
  const isDone = result && currentStep >= result.steps.length - 1;

  const getCellState = (i, w) => {
    if (!result || currentStep < 0) return 'empty';
    const step = currentStepData;
    if (!step) return 'empty';
    if (selectedCells.has(`${i},${w}`)) return 'selected';
    if (step.i === i && step.w === w) return step.decision === 'include' ? 'include' : 'active';
    if (displayDP && displayDP[i] && displayDP[i][w] !== undefined && displayDP[i][w] > 0)
      return step.decision === 'include' && i === step.i && w <= step.w ? 'include' : 'filled';
    if (i <= step.i) return 'filled';
    return 'empty';
  };

  if (patients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-warning-500/10 border border-warning-500/20 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-warning-500" />
        </div>
        <h2 className="text-lg font-bold text-white">No Patients Found</h2>
        <p className="text-slate-400 text-sm text-center max-w-sm">
          Add patients first before running the optimization algorithm.
        </p>
        <button onClick={() => navigate('/patients')} className="btn-primary">
          <ArrowRight className="w-4 h-4" /> Go to Patient Management
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">

      {/* Header controls */}
      <div className="glass-card p-5">
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <div className="flex-1">
            <h2 className="text-base font-bold text-white">0/1 Knapsack — Simulation Mode</h2>
            <p className="text-xs text-slate-500">
              {patients.length} patients · Capacity W = {capacity} units
              {isLargeCapacity && <span className="ml-2 text-yellow-400">(visualization capped at {vizCapacity} for performance)</span>}
            </p>
          </div>

          {!hasRun ? (
            <button onClick={handleRunOptimization} className="btn-success text-base px-6 py-3">
              <Zap className="w-5 h-5" /> Run Optimization
            </button>
          ) : (
            <button onClick={handleRunOptimization} className="btn-outline">
              <RotateCcw className="w-4 h-4" /> Re-run
            </button>
          )}
        </div>

        {/* Input summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Items (n)', value: patients.length,   color: 'text-blue-400' },
            { label: 'Capacity (W)', value: capacity,       color: 'text-purple-400' },
            { label: 'Table Size', value: `${patients.length}×${capacity}`, color: 'text-cyan-400' },
            { label: 'Total Steps', value: result ? result.steps.length : '—', color: 'text-yellow-400' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-slate-800/50 rounded-xl p-3 text-center">
              <p className={`text-xl font-bold ${color}`}>{value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recurrence Relation Display */}
      <div className="glass-card p-5">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Recurrence Relation</h3>
        <div className="bg-slate-900 rounded-xl p-4 font-mono text-sm space-y-2">
          <p className="text-slate-400">{'// DP[i][w] = optimal benefit using first i patients with capacity w'}</p>
          <p>
            <span className="text-purple-400">DP</span>
            <span className="text-white">[i][w] = </span>
            <span className="text-slate-400">DP[i-1][w]</span>
            <span className="text-white">{'  '}</span>
            <span className="text-yellow-400">{'  // if weight[i] > w (exclude)'}</span>
          </p>
          <p>
            <span className="text-purple-400">DP</span>
            <span className="text-white">[i][w] = </span>
            <span className="text-green-400">max(</span>
            <span className="text-slate-300">DP[i-1][w], value[i] + DP[i-1][w-weight[i]]</span>
            <span className="text-green-400">)</span>
            <span className="text-yellow-400">{'  // otherwise'}</span>
          </p>
        </div>

        {/* Current step highlight */}
        {currentStepData && (
          <div className={`mt-3 px-4 py-3 rounded-xl border text-sm font-mono animate-fade-in
            ${currentStepData.decision === 'include'
              ? 'bg-green-500/10 border-green-500/30 text-green-300'
              : 'bg-slate-700/30 border-slate-600/30 text-slate-300'}`}>
            <div className="flex items-center gap-2 mb-1">
              {currentStepData.decision === 'include'
                ? <CheckCircle2 className="w-4 h-4 text-green-400" />
                : <XCircle className="w-4 h-4 text-slate-400" />}
              <span className="text-xs font-semibold uppercase tracking-wider">
                {currentStepData.decision === 'include' ? '✅ Include Patient' : '❌ Exclude Patient'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Patient: <strong className="text-white">{currentStepData.patient.name}</strong>
              {' '}· weight={currentStepData.patient.weight} · value={currentStepData.patient.value}
              {' '}· w={currentStepData.w}
            </p>
            <p className="text-xs mt-1">
              Exclude value: <span className="text-orange-400">{currentStepData.excludeValue}</span>
              {currentStepData.includeValue !== null && (
                <> · Include value: <span className="text-green-400">{currentStepData.includeValue}</span></>
              )}
              {' '}→ DP[{currentStepData.i}][{currentStepData.w}] = <strong className="text-white">{currentStepData.cellValue}</strong>
            </p>
          </div>
        )}
      </div>

      {/* Playback Controls */}
      {result && (
        <div className="glass-card p-4">
          <div className="flex items-center gap-3 flex-wrap">
            {/* Rewind */}
            <button
              onClick={() => { handleReset(); }}
              className="btn-ghost p-2" title="Reset"
            >
              <Rewind className="w-4 h-4" />
            </button>
            {/* Step back */}
            <button
              onClick={() => setCurrentStep(s => Math.max(-1, s - 1))}
              disabled={currentStep <= -1}
              className="btn-ghost p-2"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            {/* Play/Pause */}
            <button
              onClick={() => {
                if (isDone) { handleReset(); return; }
                playing ? stopAnimation() : startAnimation();
              }}
              className={isDone ? 'btn-outline p-2' : 'btn-primary p-2'}
            >
              {isDone ? <RotateCcw className="w-5 h-5" /> : playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
            {/* Step forward */}
            <button
              onClick={() => setCurrentStep(s => Math.min(result.steps.length - 1, s + 1))}
              disabled={isDone}
              className="btn-ghost p-2"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            {/* Jump to end */}
            <button
              onClick={() => setCurrentStep(result.steps.length - 1)}
              className="btn-ghost p-2" title="Jump to end"
            >
              <FastForward className="w-4 h-4" />
            </button>

            {/* Speed selector */}
            <div className="flex items-center gap-1 ml-2 bg-slate-800/50 rounded-xl p-1">
              {SPEEDS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setSpeedIdx(i)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${speedIdx === i ? 'bg-medical-600 text-white' : 'text-slate-400 hover:text-white'}`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Progress */}
            <div className="flex-1 min-w-32">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Step {Math.max(0, currentStep + 1)} / {result.steps.length}</span>
                <span>{progress}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill bg-medical-500" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DP Table */}
      {result && (
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">DP Table</h3>
              <p className="text-xs text-slate-500">Rows = Patients · Columns = Resource Capacity (0 → {vizCapacity})</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              {[
                { color: 'bg-medical-500', label: 'Current Cell' },
                { color: 'bg-success-600', label: 'Include' },
                { color: 'bg-slate-700',   label: 'Exclude/Filled' },
                { color: 'bg-yellow-500',  label: 'Selected (Traceback)' },
              ].map(({ color, label }) => (
                <div key={label} className="flex items-center gap-1">
                  <div className={`w-3 h-3 rounded ${color}`} />
                  <span className="text-slate-400">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-auto max-h-[420px] rounded-xl border border-slate-700/50">
            <table className="border-collapse" style={{ tableLayout: 'fixed' }}>
              <thead className="sticky top-0 z-10" style={{ background: '#0f172a' }}>
                <tr>
                  <th className="px-2 py-1.5 text-xs text-slate-500 text-left font-semibold border-b border-r border-slate-700/50 w-32 sticky left-0 z-20" style={{ background: '#0f172a' }}>
                    Patient \ W
                  </th>
                  {Array.from({ length: vizCapacity + 1 }, (_, w) => (
                    <th key={w} className="text-xs text-slate-500 font-mono border-b border-slate-700/50" style={{ minWidth:'2.5rem', textAlign:'center' }}>
                      {w}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* Row 0 = base case */}
                <tr>
                  <td className="px-2 py-1 text-xs text-slate-500 border-r border-slate-700/50 sticky left-0 z-10 whitespace-nowrap"
                      style={{ background: '#0b1120' }}>
                    (base)
                  </td>
                  {Array.from({ length: vizCapacity + 1 }, (_, w) => (
                    <td key={w} className="dp-cell dp-cell-filled text-slate-500">0</td>
                  ))}
                </tr>

                {patients.map((patient, idx) => {
                  const i = idx + 1;
                  const isCurrentRow = currentStepData && currentStepData.i === i;
                  return (
                    <tr key={patient.id} className={isCurrentRow ? 'bg-blue-950/30' : ''}>
                      <td className="px-2 py-1 border-r border-slate-700/50 sticky left-0 z-10 text-xs whitespace-nowrap"
                          style={{ background: '#0b1120' }}>
                        <div className="flex flex-col">
                          <span className="text-white font-medium truncate max-w-28" title={patient.name}>
                            {patient.name.split(' ')[0]}
                          </span>
                          <span className="text-slate-600 text-[10px]">w={patient.weight} v={patient.value}</span>
                        </div>
                      </td>
                      {Array.from({ length: vizCapacity + 1 }, (_, w) => {
                        const isCurrentCell = currentStepData && currentStepData.i === i && currentStepData.w === w;
                        const isSel = selectedCells.has(`${i},${w}`);
                        const cellVal = displayDP ? displayDP[i]?.[w] : undefined;

                        const state =
                          isSel                   ? 'selected' :
                          isCurrentCell           ? (currentStepData.decision === 'include' ? 'include' : 'active') :
                          displayDP && i < (currentStepData?.i ?? -1) ? 'filled' :
                          displayDP && i === (currentStepData?.i ?? -1) && w < (currentStepData?.w ?? -1) ? 'filled' :
                          cellVal > 0             ? 'filled' :
                                                    'empty';

                        return (
                          <DPCell
                            key={w}
                            value={displayDP ? (displayDP[i]?.[w] ?? 0) : (i === 0 ? 0 : undefined)}
                            state={state}
                            isNew={isCurrentCell}
                          />
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Final Result Panel */}
      {isDone && result && (
        <div className="glass-card p-5 border border-success-600/30 bg-success-600/5 animate-fade-in">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle2 className="w-6 h-6 text-success-400" />
            <div>
              <h3 className="font-bold text-white">Optimization Complete!</h3>
              <p className="text-xs text-success-400">DP traceback identified optimal patient set</p>
            </div>
            <button onClick={() => navigate('/results')} className="ml-auto btn-success">
              View Full Results <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'Max Benefit Score',   value: result.maxBenefit,         color: 'text-green-400' },
              { label: 'Selected Patients',   value: result.selected.length,    color: 'text-blue-400' },
              { label: 'Resources Used',      value: result.totalWeightUsed,    color: 'text-purple-400' },
              { label: 'Utilization',         value: `${result.utilizationPercent}%`, color: 'text-yellow-400' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-slate-800/50 rounded-xl p-3 text-center">
                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-400 mb-2">Selected Patients:</p>
            <div className="flex flex-wrap gap-2">
              {result.selected.map(p => (
                <span key={p.id} className="px-3 py-1 rounded-full text-xs font-semibold bg-success-600/20 text-success-400 border border-success-600/30">
                  {p.name} (score: {p.value})
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
