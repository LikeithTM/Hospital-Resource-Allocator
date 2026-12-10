import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, XCircle, Trophy, TrendingUp } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { SeverityBadge } from '../components/ui/Badge';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 border border-white/20 text-xs">
        <p className="text-slate-300 font-semibold mb-1">{label}</p>
        {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>)}
      </div>
    );
  }
  return null;
};

export default function Comparison() {
  const navigate = useNavigate();
  const optimizationResult = useStore(s => s.optimizationResult);
  const greedyResult = useStore(s => s.greedyResult);
  const patients = useStore(s => s.patients);

  if (!optimizationResult || !greedyResult) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-warning-500/10 border border-warning-500/20 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-warning-500" />
        </div>
        <h2 className="text-lg font-bold text-white">Run Optimization First</h2>
        <p className="text-slate-400 text-sm text-center max-w-sm">
          Both DP and Greedy algorithms need to run before comparison.
        </p>
        <button onClick={() => navigate('/optimize')} className="btn-primary">
          <ArrowRight className="w-4 h-4" /> Go to Optimization Engine
        </button>
      </div>
    );
  }

  const dp = optimizationResult;
  const greedy = greedyResult;
  const dpWins = dp.maxBenefit >= greedy.maxBenefit;

  const comparisonData = [
    {
      metric: 'Total Benefit',
      DP: dp.maxBenefit,
      Greedy: greedy.maxBenefit,
    },
    {
      metric: 'Patients Selected',
      DP: dp.selected.length,
      Greedy: greedy.selected.length,
    },
    {
      metric: 'Resources Used',
      DP: dp.totalWeightUsed,
      Greedy: greedy.totalWeightUsed,
    },
    {
      metric: 'Utilization %',
      DP: dp.utilizationPercent,
      Greedy: greedy.utilizationPercent,
    },
  ];

  const radarData = [
    { subject: 'Benefit',        DP: dp.maxBenefit, Greedy: greedy.maxBenefit },
    { subject: 'Patients',       DP: dp.selected.length * 10, Greedy: greedy.selected.length * 10 },
    { subject: 'Utilization',    DP: dp.utilizationPercent, Greedy: greedy.utilizationPercent },
    { subject: 'Optimality',     DP: 100, Greedy: dp.maxBenefit > 0 ? Math.round((greedy.maxBenefit / dp.maxBenefit) * 100) : 100 },
  ];

  // Determine which patients are unique to each algorithm
  const dpOnly = dp.selected.filter(p => !greedy.selected.find(g => g.id === p.id));
  const greedyOnly = greedy.selected.filter(p => !dp.selected.find(d => d.id === p.id));
  const both = dp.selected.filter(p => greedy.selected.find(g => g.id === p.id));

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Winner Banner */}
      <div className={`glass-card p-5 border ${dpWins ? 'border-green-500/30 bg-green-500/5' : 'border-yellow-500/30 bg-yellow-500/5'}`}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-yellow-500/20 flex items-center justify-center">
            <Trophy className="w-6 h-6 text-yellow-400" />
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-white text-base">
              {dpWins
                ? '✅ Dynamic Programming Wins!'
                : dp.maxBenefit === greedy.maxBenefit
                  ? '🤝 Both Algorithms Tied!'
                  : '⚠️ Unusual Result — Check Data'}
            </h2>
            <p className="text-sm text-slate-400 mt-0.5">
              {dp.maxBenefit > greedy.maxBenefit
                ? `DP achieves ${dp.maxBenefit - greedy.maxBenefit} more benefit points than the Greedy approach — proving DP's global optimality.`
                : dp.maxBenefit === greedy.maxBenefit
                  ? 'Both algorithms found the same benefit — this can happen when items are well-separated. DP is still guaranteed optimal.'
                  : 'DP is always mathematically optimal. Greedy matched or exceeded — verify patient data.'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-white">{dp.maxBenefit} <span className="text-sm text-slate-500">DP</span></p>
            <p className="text-lg font-semibold text-slate-500">{greedy.maxBenefit} <span className="text-xs">Greedy</span></p>
          </div>
        </div>
      </div>

      {/* Comparison Bar Chart + Radar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Side-by-Side Metrics</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={comparisonData} margin={{ top:4, right:4, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="metric" tick={{ fill:'#94a3b8', fontSize:10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#94a3b8', fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend formatter={v => <span className="text-xs text-slate-400">{v}</span>} />
              <Bar dataKey="DP"     name="DP (Optimal)" fill="#22c55e" radius={[4,4,0,0]} fillOpacity={0.85} />
              <Bar dataKey="Greedy" name="Greedy"       fill="#64748b" radius={[4,4,0,0]} fillOpacity={0.75} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Performance Radar</h3>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill:'#94a3b8', fontSize:10 }} />
              <PolarRadiusAxis tick={{ fill:'#64748b', fontSize:9 }} />
              <Radar name="DP (Optimal)" dataKey="DP"     stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} />
              <Radar name="Greedy"       dataKey="Greedy" stroke="#64748b" fill="#64748b" fillOpacity={0.2} />
              <Legend formatter={v => <span className="text-xs text-slate-400">{v}</span>} />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stats comparison table */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10">
          <h3 className="text-sm font-semibold text-white">Detailed Comparison</h3>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th className="text-green-400">Dynamic Programming</th>
              <th className="text-slate-400">Greedy Algorithm</th>
              <th>Difference</th>
            </tr>
          </thead>
          <tbody>
            {[
              { label:'Algorithm Type',         dp:'Bottom-up DP',       greedy:'Ratio-based heuristic', diff:'—', diffColor:'text-slate-400' },
              { label:'Optimality Guarantee',   dp:'✅ Always optimal',   greedy:'❌ Not guaranteed',      diff:'DP wins', diffColor:'text-green-400' },
              { label:'Maximum Benefit Score',  dp:dp.maxBenefit,        greedy:greedy.maxBenefit,        diff: dp.maxBenefit - greedy.maxBenefit >= 0 ? `+${dp.maxBenefit - greedy.maxBenefit} for DP` : `${dp.maxBenefit - greedy.maxBenefit} for DP`, diffColor: dp.maxBenefit >= greedy.maxBenefit ? 'text-green-400' : 'text-red-400' },
              { label:'Patients Selected',      dp:dp.selected.length,   greedy:greedy.selected.length,   diff:'—', diffColor:'text-slate-400' },
              { label:'Resources Used',         dp:dp.totalWeightUsed,   greedy:greedy.totalWeightUsed,   diff:'—', diffColor:'text-slate-400' },
              { label:'Resource Utilization',   dp:`${dp.utilizationPercent}%`, greedy:`${greedy.utilizationPercent}%`, diff:'—', diffColor:'text-slate-400' },
              { label:'Time Complexity',        dp:'O(n × W)',           greedy:'O(n log n)',              diff:'Trade-off', diffColor:'text-yellow-400' },
              { label:'Space Complexity',       dp:'O(n × W)',           greedy:'O(n)',                   diff:'DP uses more', diffColor:'text-yellow-400' },
            ].map(({ label, dp: dv, greedy: gv, diff, diffColor }) => (
              <tr key={label}>
                <td className="font-medium text-white">{label}</td>
                <td className="text-green-400 font-semibold">{String(dv)}</td>
                <td className="text-slate-400">{String(gv)}</td>
                <td className={`text-xs font-semibold ${diffColor}`}>{diff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Patient diff */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: 'Only in DP (not Greedy)', patients: dpOnly, color: 'border-green-500/30', badge: 'bg-green-500/10 text-green-400' },
          { title: 'Selected by Both',         patients: both,   color: 'border-blue-500/30',  badge: 'bg-blue-500/10 text-blue-400' },
          { title: 'Only in Greedy (not DP)',  patients: greedyOnly, color:'border-slate-600/30', badge: 'bg-slate-700/50 text-slate-400' },
        ].map(({ title, patients: pts, color, badge }) => (
          <div key={title} className={`glass-card p-5 border ${color}`}>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">{title}</h4>
            {pts.length === 0
              ? <p className="text-xs text-slate-600">None</p>
              : <div className="space-y-2">
                  {pts.map(p => (
                    <div key={p.id} className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-lg text-xs font-semibold ${badge}`}>
                        {p.name.split(' ')[0]}
                      </span>
                      <SeverityBadge severity={p.severity} />
                      <span className="text-xs text-slate-500 ml-auto">score: {p.value}</span>
                    </div>
                  ))}
                </div>
            }
          </div>
        ))}
      </div>

      {/* Explanation */}
      <div className="glass-card p-5 bg-blue-950/20 border border-blue-500/20">
        <h3 className="text-sm font-semibold text-white mb-3">Why Dynamic Programming is Superior</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-300">
          <div>
            <p className="font-semibold text-white mb-1.5">❌ Greedy Limitation</p>
            <p className="text-slate-400 text-xs leading-relaxed">
              Greedy selects patients by the <strong>highest value/weight ratio</strong>. While fast, this
              locally-optimal choice can miss combinations that yield a globally higher total benefit.
              For example, two medium-priority patients might together score more than one high-ratio patient.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1.5">✅ DP Guarantee</p>
            <p className="text-slate-400 text-xs leading-relaxed">
              The 0/1 Knapsack DP explores <strong>all possible combinations</strong> implicitly via its
              recurrence relation, guaranteeing the mathematically maximum benefit within the resource budget.
              It never misses a better combination — at the cost of O(n×W) time and space.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
