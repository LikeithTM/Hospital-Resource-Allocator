import { useStore } from '../../store/useStore';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Server, Zap, BarChart3,
  BookOpen, GitCompare, Activity, Heart
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/',            label: 'Dashboard',         icon: LayoutDashboard },
  { path: '/patients',   label: 'Patient Management', icon: Users },
  { path: '/resources',  label: 'Resource Setup',     icon: Server },
  { path: '/optimize',   label: 'Optimization',       icon: Zap },
  { path: '/results',    label: 'Allocation Results', icon: BarChart3 },
  { path: '/comparison', label: 'Greedy vs DP',       icon: GitCompare },
  { path: '/algorithm',  label: 'Algorithm Guide',    icon: BookOpen },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const patients = useStore(s => s.patients);
  const optimizationResult = useStore(s => s.optimizationResult);

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 flex flex-col z-30
                      border-r border-white/10 backdrop-blur-xl"
           style={{ background: 'linear-gradient(180deg, rgba(15,23,42,0.98) 0%, rgba(11,17,32,0.98) 100%)' }}>

      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-medical-600 flex items-center justify-center shadow-glow-blue">
            <Heart className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <p className="font-bold text-white text-sm leading-tight">MediAlloc</p>
            <p className="text-xs text-slate-500 leading-tight">Emergency Resource System</p>
          </div>
        </div>
      </div>

      {/* Status indicator */}
      <div className="px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-success-600/10 border border-success-600/20">
          <div className="w-2 h-2 rounded-full bg-success-500 animate-pulse" />
          <span className="text-xs text-success-400 font-medium">System Online</span>
          <span className="ml-auto text-xs text-slate-500">{patients.length} patients</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        <p className="text-[10px] uppercase tracking-widest text-slate-600 font-semibold px-3 mb-2">Main Modules</p>
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
          const isActive = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={isActive ? 'nav-item-active w-full text-left' : 'nav-item w-full text-left'}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1 text-sm">{label}</span>
              {path === '/results' && optimizationResult && (
                <span className="text-xs bg-success-600 text-white px-1.5 py-0.5 rounded-full font-bold">
                  {optimizationResult.selected.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-white/10">
        <div className="glass-card px-3 py-2.5">
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-3.5 h-3.5 text-medical-400" />
            <span className="text-xs font-semibold text-slate-300">Algorithm</span>
          </div>
          <p className="text-xs text-slate-500">0/1 Knapsack (DP)</p>
          <p className="text-xs text-slate-600 mt-0.5">DAA — Dynamic Programming</p>
        </div>
      </div>
    </aside>
  );
}
