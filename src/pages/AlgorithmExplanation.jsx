import { useState } from 'react';
import { BookOpen, Code2, Brain, Clock, Layers, CheckCircle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';

const SECTIONS = [
  {
    id: 'mapping',
    icon: Brain,
    title: 'Problem Mapping',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/20',
    content: (
      <div className="space-y-3">
        <p className="text-slate-300 text-sm leading-relaxed">
          The hospital resource allocation problem is mapped to the classic 0/1 Knapsack problem as follows:
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-2 px-3 text-slate-400 text-xs uppercase">Knapsack Concept</th>
                <th className="text-left py-2 px-3 text-slate-400 text-xs uppercase">Hospital Equivalent</th>
                <th className="text-left py-2 px-3 text-slate-400 text-xs uppercase">Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {[
                ['Item',         'Patient',            'An entity to be included or excluded'],
                ['Weight (w_i)', 'Resource Units',     'ICU/ventilator/equipment units required'],
                ['Value (v_i)', 'Priority Score',      'Medical benefit of treating this patient'],
                ['Capacity (W)', 'Total Resources',   'Sum of all available resource units'],
                ['x_i = 1',     'Patient Selected',   'Patient receives treatment'],
                ['x_i = 0',     'Patient Rejected',   'Patient cannot be treated (insufficient resources)'],
              ].map(([k, h, m]) => (
                <tr key={k} className="hover:bg-white/[0.02]">
                  <td className="py-2 px-3 font-mono text-purple-400 text-xs">{k}</td>
                  <td className="py-2 px-3 text-white font-medium text-xs">{h}</td>
                  <td className="py-2 px-3 text-slate-400 text-xs">{m}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-slate-900 rounded-xl p-4 font-mono text-xs">
          <p className="text-slate-400">{'// Objective Function'}</p>
          <p className="text-white">Maximize: Σ(v_i × x_i) for i = 1 to n</p>
          <p className="text-slate-400 mt-1">{'// Constraint'}</p>
          <p className="text-white">Subject to: Σ(w_i × x_i) ≤ W,  x_i ∈ {'{0, 1}'}</p>
        </div>
      </div>
    ),
  },
  {
    id: 'dp-concept',
    icon: Layers,
    title: 'Dynamic Programming Concept',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/20',
    content: (
      <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
        <p>
          <strong className="text-white">Dynamic Programming (DP)</strong> is an algorithmic paradigm that solves complex
          problems by breaking them into overlapping subproblems, solving each once, and storing results to avoid
          redundant computation (<em>memoization / tabulation</em>).
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { title:'Optimal Substructure', desc:'The optimal solution to the full problem contains optimal solutions to its subproblems.' },
            { title:'Overlapping Subproblems', desc:'The same subproblems are solved repeatedly — DP caches results in a 2D table.' },
            { title:'Bottom-Up Tabulation', desc:'We fill the DP table iteratively from base cases (i=0, w=0) upward to (n, W).' },
          ].map(({ title, desc }) => (
            <div key={title} className="bg-slate-800/50 rounded-xl p-4">
              <p className="font-semibold text-white text-xs mb-1">{title}</p>
              <p className="text-slate-400 text-xs">{desc}</p>
            </div>
          ))}
        </div>
        <p>
          The DP table has dimensions <code className="text-purple-300">(n+1) × (W+1)</code> where
          <code className="text-purple-300 ml-1">DP[i][w]</code> represents the maximum benefit
          achievable using the first <code className="text-purple-300">i</code> patients with a
          resource budget of <code className="text-purple-300">w</code>.
        </p>
      </div>
    ),
  },
  {
    id: 'recurrence',
    icon: Code2,
    title: 'Recurrence Relation',
    color: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    content: (
      <div className="space-y-3">
        <div className="bg-slate-900 rounded-xl p-5 font-mono text-sm space-y-3">
          <div>
            <p className="text-slate-500 text-xs mb-1">{'// Base case'}</p>
            <p className="text-white">DP[0][w] = 0  <span className="text-slate-500">{'// No patients → 0 benefit'}</span></p>
            <p className="text-white">DP[i][0] = 0  <span className="text-slate-500">{'// Zero capacity → 0 benefit'}</span></p>
          </div>
          <div>
            <p className="text-slate-500 text-xs mb-1">{'// Recursive case'}</p>
            <p>
              <span className="text-purple-400">if</span>
              <span className="text-white"> weight[i] {'>'} w:</span>
            </p>
            <p className="pl-6 text-yellow-300">DP[i][w] = DP[i-1][w]  <span className="text-slate-500">{'// Cannot include'}</span></p>
            <p>
              <span className="text-purple-400">else</span>
              <span className="text-white">:</span>
            </p>
            <p className="pl-6">
              <span className="text-green-400">DP[i][w] = max(</span>
            </p>
            <p className="pl-12 text-yellow-300">DP[i-1][w],  <span className="text-slate-500">{'// Exclude patient i'}</span></p>
            <p className="pl-12 text-cyan-300">value[i] + DP[i-1][w - weight[i]]  <span className="text-slate-500">{'// Include patient i'}</span></p>
            <p className="pl-6 text-green-400">)</p>
          </div>
        </div>
        <div className="text-xs text-slate-400 space-y-1">
          <p><span className="text-yellow-400">DP[i-1][w]</span> = Best benefit <em>without</em> patient i (exclude)</p>
          <p><span className="text-cyan-400">value[i] + DP[i-1][w - weight[i]]</span> = Benefit <em>with</em> patient i + best for remaining capacity</p>
        </div>
      </div>
    ),
  },
  {
    id: 'pseudocode',
    icon: Code2,
    title: 'Pseudocode',
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20',
    content: (
      <pre className="bg-slate-900 rounded-xl p-5 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed">
{`FUNCTION Knapsack_0_1(patients[], n, W):

  // Initialize (n+1) x (W+1) table with zeros
  DP[0..n][0..W] = 0

  // Fill table bottom-up
  FOR i = 1 TO n:
    FOR w = 0 TO W:
      IF patients[i].weight > w:
        DP[i][w] = DP[i-1][w]            // Cannot include — too heavy
      ELSE:
        DP[i][w] = MAX(
          DP[i-1][w],                    // Exclude patient i
          patients[i].value + DP[i-1][w - patients[i].weight]  // Include
        )
      END IF
    END FOR
  END FOR

  maxBenefit = DP[n][W]

  // Traceback to find selected patients
  selected = []
  w = W
  FOR i = n DOWNTO 1:
    IF DP[i][w] ≠ DP[i-1][w]:
      selected.append(patients[i])
      w = w - patients[i].weight
    END IF
  END FOR

  RETURN maxBenefit, selected

END FUNCTION`}
      </pre>
    ),
  },
  {
    id: 'complexity',
    icon: Clock,
    title: 'Time & Space Complexity',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20',
    content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          {
            type: 'Time Complexity',
            value: 'O(n × W)',
            detail: 'n = number of patients, W = total resource capacity',
            breakdown: [
              'Outer loop: n iterations (one per patient)',
              'Inner loop: W+1 iterations (one per capacity unit)',
              'Each cell computed in O(1) — just a max() comparison',
              'Traceback: O(n) additional',
            ],
          },
          {
            type: 'Space Complexity',
            value: 'O(n × W)',
            detail: 'Full 2D table stored for visualization and traceback',
            breakdown: [
              '(n+1) × (W+1) table of integers',
              'Optimized to O(W) if traceback not needed',
              'Traceback requires the full table',
              'Snapshot storage for animation: O(steps × n × W)',
            ],
          },
        ].map(({ type, value, detail, breakdown }) => (
          <div key={type} className="bg-slate-800/50 rounded-xl p-4">
            <p className="font-semibold text-white text-sm mb-1">{type}</p>
            <p className="text-3xl font-bold text-orange-400 font-mono mb-2">{value}</p>
            <p className="text-xs text-slate-400 mb-3">{detail}</p>
            <ul className="space-y-1">
              {breakdown.map((b, i) => (
                <li key={i} className="text-xs text-slate-500 flex items-start gap-1.5">
                  <span className="text-orange-400 mt-0.5">→</span>{b}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'advantages',
    icon: CheckCircle,
    title: 'Advantages of 0/1 Knapsack DP',
    color: 'text-success-400',
    bg: 'bg-success-600/10',
    border: 'border-success-600/20',
    content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          ['Mathematically Optimal', 'Guarantees the globally maximum benefit — no other algorithm can do better for this exact problem.'],
          ['Handles Any Data Distribution', 'Works correctly regardless of value/weight ratios, unlike greedy approaches.'],
          ['Deterministic Results', 'Given the same inputs, always produces the same optimal output.'],
          ['Subproblem Reuse', 'Avoids recomputing overlapping subproblems by storing results in the DP table.'],
          ['Traceback Capability', 'Can determine which exact items (patients) were selected, not just the optimal value.'],
          ['Well-Studied Algorithm', 'Extensively analyzed, proven correct, and widely used in operations research.'],
        ].map(([title, desc]) => (
          <div key={title} className="flex items-start gap-3 p-3 bg-slate-800/40 rounded-xl">
            <CheckCircle className="w-4 h-4 text-success-400 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-white text-xs">{title}</p>
              <p className="text-slate-400 text-xs mt-0.5">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    ),
  },
  {
    id: 'limitations',
    icon: XCircle,
    title: 'Limitations',
    color: 'text-danger-500',
    bg: 'bg-danger-500/10',
    border: 'border-danger-500/20',
    content: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[
          ['Pseudo-polynomial Time', 'O(n×W) is only polynomial if W is bounded — for very large W it becomes infeasible.'],
          ['Integer Weights Only', 'The standard DP formulation requires integer resource values.'],
          ['Memory Intensive', 'Large n and W lead to very large DP tables — potential memory constraints.'],
          ['Not Suitable for Fractional Items', 'For fractional knapsack (partial treatment), greedy is actually optimal.'],
        ].map(([title, desc]) => (
          <div key={title} className="flex items-start gap-3 p-3 bg-slate-800/40 rounded-xl">
            <XCircle className="w-4 h-4 text-danger-500 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-white text-xs">{title}</p>
              <p className="text-slate-400 text-xs mt-0.5">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    ),
  },
];

function Section({ section }) {
  const [open, setOpen] = useState(true);
  const { icon: Icon, title, color, bg, border, content } = section;

  return (
    <div className={`glass-card border ${border} overflow-hidden`}>
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-white/[0.02] transition-colors"
      >
        <div className={`p-2 rounded-xl ${bg}`}>
          <Icon className={`w-4 h-4 ${color}`} />
        </div>
        <span className="font-semibold text-white text-sm flex-1 text-left">{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
      </button>
      {open && (
        <div className="px-5 pb-5 border-t border-white/5 pt-4 animate-fade-in">
          {content}
        </div>
      )}
    </div>
  );
}

export default function AlgorithmExplanation() {
  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="glass-card p-6 gradient-border">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-medical-600/20 border border-medical-500/30 flex items-center justify-center">
            <BookOpen className="w-7 h-7 text-medical-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Algorithm Guide</h2>
            <p className="text-slate-400 text-sm mt-0.5">
              Complete reference for the 0/1 Knapsack algorithm — perfect for viva preparation
            </p>
            <div className="flex items-center gap-3 mt-2">
              {[
                'Design and Analysis of Algorithms',
                'Dynamic Programming',
                'DAA Module',
              ].map(tag => (
                <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-medical-600/20 text-medical-400 border border-medical-500/20">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {SECTIONS.map(section => (
        <Section key={section.id} section={section} />
      ))}
    </div>
  );
}
