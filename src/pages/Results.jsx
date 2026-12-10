import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { SeverityBadge, StatusBadge } from '../components/ui/Badge';
import {
  CheckCircle2, XCircle, BarChart3, TrendingUp,
  AlertTriangle, ArrowRight, Award, Activity
} from 'lucide-react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="glass-card px-3 py-2 border border-white/20 text-xs">
        <p className="text-slate-300 font-semibold mb-1">{label}</p>
        {payload.map(p => (
          <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Results() {
  const navigate = useNavigate();
  const optimizationResult = useStore(s => s.optimizationResult);
  const patients = useStore(s => s.patients);

  if (!optimizationResult) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-warning-500/10 border border-warning-500/20 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-warning-500" />
        </div>
        <h2 className="text-lg font-bold text-white">No Results Yet</h2>
        <p className="text-slate-400 text-sm text-center max-w-sm">
          Run the 0/1 Knapsack optimization first to see allocation results.
        </p>
        <button onClick={() => navigate('/optimize')} className="btn-primary">
          <ArrowRight className="w-4 h-4" /> Go to Optimization Engine
        </button>
      </div>
    );
  }

  const { selected, rejected, maxBenefit, totalWeightUsed, unusedCapacity, utilizationPercent, capacity } = optimizationResult;

  // Pie data
  const pieData = [
    { name: 'Selected', value: selected.length,  color: '#22c55e' },
    { name: 'Rejected', value: rejected.length,  color: '#64748b' },
  ];

  // Resource pie
  const resourcePie = [
    { name: 'Used',   value: totalWeightUsed,  color: '#3b82f6' },
    { name: 'Unused', value: unusedCapacity,   color: '#1e3a5f' },
  ];

  // Per-patient bar data
  const barData = [...selected, ...rejected].map(p => ({
    name: p.name.split(' ')[0],
    weight: p.weight,
    value: p.value,
    status: selected.find(s => s.id === p.id) ? 'Selected' : 'Rejected',
  }));

  // Benefit breakdown
  const benefitBar = selected.map(p => ({
    name: p.name.split(' ')[0],
    score: p.value,
  })).sort((a, b) => b.score - a.score);

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Award,     label: 'Maximum Benefit Score', value: maxBenefit,          color: 'from-green-600/20 to-green-600/5 border-green-500/20 text-green-400' },
          { icon: CheckCircle2, label: 'Patients Selected',  value: selected.length,     color: 'from-blue-600/20 to-blue-600/5 border-blue-500/20 text-blue-400' },
          { icon: Activity,  label: 'Resources Used / Total',value: `${totalWeightUsed} / ${totalWeightUsed + unusedCapacity}`, color: 'from-purple-600/20 to-purple-600/5 border-purple-500/20 text-purple-400' },
          { icon: TrendingUp, label: 'Resource Utilization', value: `${utilizationPercent}%`, color: 'from-orange-600/20 to-orange-600/5 border-orange-500/20 text-orange-400' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className={`glass-card p-5 bg-gradient-to-br ${color} border rounded-2xl`}>
            <Icon className="w-5 h-5 mb-3" />
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-xs text-slate-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Utilization bar */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-white">Resource Utilization</h3>
          <span className="text-xs text-slate-500">{totalWeightUsed} of {totalWeightUsed + unusedCapacity} units used</span>
        </div>
        <div className="progress-bar h-4 mb-2">
          <div
            className="progress-fill h-full rounded-full"
            style={{
              width: `${utilizationPercent}%`,
              background: utilizationPercent > 90 ? '#ef4444'
                        : utilizationPercent > 70 ? '#f59e0b'
                        : '#22c55e',
            }}
          />
        </div>
        <p className="text-xs text-slate-500">{utilizationPercent}% utilization — {unusedCapacity} units remaining</p>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Patient Allocation Pie */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Patient Allocation</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                   paddingAngle={4} dataKey="value" label={({ name, value }) => `${name}: ${value}`}
                   labelLine={false}>
                {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Resource Usage Pie */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Resource Usage</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={resourcePie} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                   paddingAngle={4} dataKey="value">
                {resourcePie.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend formatter={v => <span className="text-xs text-slate-400">{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Benefit Score Bar */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Selected — Benefit Scores</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={benefitBar} margin={{ top:0, right:4, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill:'#94a3b8', fontSize:10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#94a3b8', fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="score" name="Priority Score" fill="#22c55e" radius={[4,4,0,0]} fillOpacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Per-patient resource bar */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Per-Patient Resource Requirements vs Priority Score</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={barData} margin={{ top:4, right:4, left:-20, bottom:0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="name" tick={{ fill:'#94a3b8', fontSize:10 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill:'#94a3b8', fontSize:10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={v => <span className="text-xs text-slate-400">{v}</span>} />
            <Bar dataKey="weight" name="Resource Units" fill="#3b82f6" radius={[3,3,0,0]} fillOpacity={0.8} />
            <Bar dataKey="value"  name="Priority Score" fill="#22c55e" radius={[3,3,0,0]} fillOpacity={0.8} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Selected Patients Table */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-success-400" />
          <h3 className="text-sm font-semibold text-white">Selected Patients ({selected.length})</h3>
        </div>
        <div className="overflow-x-auto">
          {selected.length === 0 ? (
            <p className="text-center text-slate-600 py-8 text-sm">No patients selected</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient ID</th><th>Name</th><th>Age</th><th>Condition</th>
                  <th>Severity</th><th>Resources</th><th>Priority Score</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {selected.map((p, i) => (
                  <tr key={p.id} style={{ animationDelay: `${i*40}ms` }} className="animate-fade-in">
                    <td><code className="text-xs text-medical-400 bg-medical-900/20 px-2 py-0.5 rounded">{p.id}</code></td>
                    <td className="font-medium text-white">{p.name}</td>
                    <td className="text-slate-400">{p.age}y</td>
                    <td className="text-slate-300">{p.condition}</td>
                    <td><SeverityBadge severity={p.severity} /></td>
                    <td className="text-medical-400 font-semibold">{p.weight}</td>
                    <td className="text-success-400 font-bold">{p.value}</td>
                    <td><StatusBadge selected={true} /></td>
                  </tr>
                ))}
                <tr className="border-t border-slate-600/50 font-bold bg-slate-800/20">
                  <td colSpan={5} className="text-right text-slate-400 text-xs uppercase tracking-wider">Totals →</td>
                  <td className="text-medical-400">{totalWeightUsed}</td>
                  <td className="text-success-400 text-base">{maxBenefit}</td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Rejected Patients Table */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2">
          <XCircle className="w-4 h-4 text-slate-500" />
          <h3 className="text-sm font-semibold text-white">Rejected Patients ({rejected.length})</h3>
          <span className="text-xs text-slate-600 ml-1">(insufficient resources or lower priority)</span>
        </div>
        <div className="overflow-x-auto">
          {rejected.length === 0 ? (
            <p className="text-center text-slate-600 py-8 text-sm">All patients selected!</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient ID</th><th>Name</th><th>Age</th><th>Condition</th>
                  <th>Severity</th><th>Resources</th><th>Priority Score</th><th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rejected.map((p, i) => (
                  <tr key={p.id} style={{ animationDelay: `${i*40}ms` }} className="animate-fade-in opacity-70">
                    <td><code className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded">{p.id}</code></td>
                    <td className="font-medium text-slate-400">{p.name}</td>
                    <td className="text-slate-500">{p.age}y</td>
                    <td className="text-slate-500">{p.condition}</td>
                    <td><SeverityBadge severity={p.severity} /></td>
                    <td className="text-slate-500">{p.weight}</td>
                    <td className="text-slate-500">{p.value}</td>
                    <td><StatusBadge selected={false} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
