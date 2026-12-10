import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import {
  Users, Bed, Wind, Package, CheckCircle, TrendingUp,
  Zap, AlertTriangle, ArrowRight, Activity
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, Legend
} from 'recharts';

const SEVERITY_COLORS = {
  Critical: '#ef4444',
  High:     '#f97316',
  Medium:   '#eab308',
  Low:      '#22c55e',
};

function StatCard({ icon: Icon, label, value, sub, color = 'blue', trend }) {
  const colorMap = {
    blue:   'from-blue-600/20 to-blue-600/5 border-blue-500/20 text-blue-400',
    green:  'from-green-600/20 to-green-600/5 border-green-500/20 text-green-400',
    purple: 'from-purple-600/20 to-purple-600/5 border-purple-500/20 text-purple-400',
    orange: 'from-orange-600/20 to-orange-600/5 border-orange-500/20 text-orange-400',
    cyan:   'from-cyan-600/20 to-cyan-600/5 border-cyan-500/20 text-cyan-400',
    rose:   'from-rose-600/20 to-rose-600/5 border-rose-500/20 text-rose-400',
  };
  return (
    <div className={`stat-card bg-gradient-to-br ${colorMap[color]} border rounded-2xl`}>
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${colorMap[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-lg ${trend >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="mt-3">
        <p className="text-3xl font-bold text-white">{value}</p>
        <p className="text-xs text-slate-400 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card px-3 py-2 border border-white/20 text-xs">
        <p className="text-slate-300 font-semibold mb-1">{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const navigate = useNavigate();
  const patients = useStore(s => s.patients);
  const resources = useStore(s => s.resources);
  const getTotalCapacity = useStore(s => s.getTotalCapacity);
  const optimizationResult = useStore(s => s.optimizationResult);

  const totalCapacity = getTotalCapacity();
  const selectedCount = optimizationResult?.selected?.length ?? 0;
  const maxBenefit   = optimizationResult?.maxBenefit ?? 0;
  const utilization  = optimizationResult?.utilizationPercent ?? 0;

  // Severity distribution for pie chart
  const severityCounts = patients.reduce((acc, p) => {
    acc[p.severity] = (acc[p.severity] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.entries(severityCounts).map(([name, value]) => ({ name, value }));

  // Resource bar chart data
  const resourceData = [
    { name: 'ICU Beds',   total: resources.icuBeds,           unit: resources.icuBedWeight,       color: '#3b82f6' },
    { name: 'Ventilators',total: resources.ventilators,        unit: resources.ventilatorWeight,   color: '#8b5cf6' },
    { name: 'Equipment',  total: resources.emergencyEquipment, unit: resources.equipmentWeight,    color: '#06b6d4' },
  ].map(r => ({ ...r, capacity: r.total * r.unit }));

  // Patient priority score bar data
  const priorityData = [...patients]
    .sort((a, b) => b.value - a.value)
    .slice(0, 8)
    .map(p => ({
      name: p.name.split(' ')[0],
      score: p.value,
      weight: p.weight,
      fill: optimizationResult?.selected?.find(s => s.id === p.id) ? '#22c55e' : '#64748b',
    }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Alert banner */}
      {patients.length === 0 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-warning-500/10 border border-warning-500/30">
          <AlertTriangle className="w-4 h-4 text-warning-500 shrink-0" />
          <p className="text-sm text-warning-400">No patients loaded. Go to <strong>Patient Management</strong> to add patients or generate a sample scenario.</p>
          <button onClick={() => navigate('/patients')} className="ml-auto btn-outline text-xs py-1.5 px-3">
            Add Patients <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Stat Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Users}       label="Total Patients"    value={patients.length}         color="blue"   />
        <StatCard icon={Bed}         label="ICU Beds"          value={resources.icuBeds}        color="cyan"   sub={`${resources.icuBedWeight} units each`} />
        <StatCard icon={Wind}        label="Ventilators"       value={resources.ventilators}    color="purple" sub={`${resources.ventilatorWeight} units each`} />
        <StatCard icon={Package}     label="Total Capacity"    value={totalCapacity}            color="orange" sub="resource units" />
        <StatCard icon={CheckCircle} label="Selected Patients" value={selectedCount}            color="green"  sub={optimizationResult ? 'by DP algorithm' : 'run optimization'} />
        <StatCard icon={TrendingUp}  label="Max Benefit Score" value={maxBenefit}               color="rose"   sub={optimizationResult ? `${utilization}% utilization` : '—'} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Resource Capacity Bar */}
        <div className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Resource Capacity Breakdown</h3>
              <p className="text-xs text-slate-500">Units contributed by each resource type</p>
            </div>
            <Activity className="w-4 h-4 text-slate-500" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={resourceData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="capacity" name="Capacity Units" radius={[6,6,0,0]}>
                {resourceData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Severity Pie */}
        <div className="glass-card p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-white">Severity Distribution</h3>
            <p className="text-xs text-slate-500">Patient triage breakdown</p>
          </div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                     paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={SEVERITY_COLORS[entry.name] || '#64748b'} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span className="text-xs text-slate-400">{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex items-center justify-center">
              <p className="text-sm text-slate-600">No patient data</p>
            </div>
          )}
        </div>
      </div>

      {/* Priority Score Chart */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Patient Priority Scores (Top 8)</h3>
            <p className="text-xs text-slate-500">
              {optimizationResult ? <span className="text-green-400">Green = selected by DP algorithm</span> : 'Run optimization to see selected patients highlighted'}
            </p>
          </div>
          {!optimizationResult && patients.length > 0 && (
            <button onClick={() => navigate('/optimize')} className="btn-primary text-xs py-1.5 px-3">
              <Zap className="w-3.5 h-3.5" /> Run Optimization
            </button>
          )}
        </div>
        {priorityData.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={priorityData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="score" name="Priority Score" radius={[6,6,0,0]}>
                {priorityData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} fillOpacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[200px] flex items-center justify-center">
            <p className="text-sm text-slate-600">No patient data — add patients to see chart</p>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Manage Patients', path: '/patients', icon: Users, color: 'text-blue-400' },
          { label: 'Set Resources',   path: '/resources', icon: Package, color: 'text-cyan-400' },
          { label: 'Run Optimization',path: '/optimize',  icon: Zap,   color: 'text-yellow-400' },
          { label: 'View Results',    path: '/results',   icon: TrendingUp, color: 'text-green-400' },
        ].map(({ label, path, icon: Icon, color }) => (
          <button
            key={path}
            onClick={() => navigate(path)}
            className="glass-card-hover p-4 flex flex-col items-center gap-2 cursor-pointer border border-white/10 hover:border-white/20 rounded-2xl transition-all"
          >
            <Icon className={`w-6 h-6 ${color}`} />
            <span className="text-xs font-medium text-slate-300 text-center">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
