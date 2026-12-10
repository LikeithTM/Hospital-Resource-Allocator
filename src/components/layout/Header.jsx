import { useLocation } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';

const PAGE_TITLES = {
  '/':           { title: 'Dashboard',           subtitle: 'Hospital overview and key metrics' },
  '/patients':   { title: 'Patient Management',  subtitle: 'Add, edit, and manage patient records' },
  '/resources':  { title: 'Resource Setup',       subtitle: 'Configure ICU beds, ventilators, and equipment' },
  '/optimize':   { title: 'Optimization Engine', subtitle: 'Run 0/1 Knapsack DP algorithm with live visualization' },
  '/results':    { title: 'Allocation Results',  subtitle: 'Selected patients and resource utilization breakdown' },
  '/comparison': { title: 'Greedy vs DP',        subtitle: 'Side-by-side algorithm comparison' },
  '/algorithm':  { title: 'Algorithm Guide',     subtitle: 'Dynamic programming concepts, complexity & pseudocode' },
};

export default function Header() {
  const location = useLocation();
  const { title, subtitle } = PAGE_TITLES[location.pathname] || PAGE_TITLES['/'];
  const now = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium', timeStyle: 'short'
  });

  return (
    <header className="sticky top-0 z-20 flex items-center gap-4 px-6 py-4
                       border-b border-white/10 backdrop-blur-xl"
            style={{ background: 'rgba(11,17,32,0.85)' }}>
      {/* Page title */}
      <div className="flex-1">
        <h1 className="text-lg font-bold text-white tracking-tight">{title}</h1>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2">
        {/* Time display */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
          <div className="w-1.5 h-1.5 rounded-full bg-success-500 animate-pulse" />
          <span className="text-xs text-slate-400 font-medium">{now}</span>
        </div>

        {/* Notification */}
        <button className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-danger-500 rounded-full" />
        </button>
      </div>
    </header>
  );
}
