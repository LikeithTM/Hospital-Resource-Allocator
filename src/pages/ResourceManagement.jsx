import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Bed, Wind, Package, Save, RefreshCw, Info } from 'lucide-react';

function ResourceCard({ icon: Icon, title, description, color, fields, values, onChange }) {
  return (
    <div className={`glass-card p-6 border ${color.border}`}>
      <div className="flex items-center gap-3 mb-5">
        <div className={`p-3 rounded-xl ${color.bg}`}>
          <Icon className={`w-5 h-5 ${color.text}`} />
        </div>
        <div>
          <h3 className="font-semibold text-white text-sm">{title}</h3>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
      </div>
      <div className="space-y-4">
        {fields.map(({ key, label, sublabel, min = 1, max = 100 }) => (
          <div key={key}>
            <label className="form-label">{label}</label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={min} max={max}
                value={values[key] ?? ''}
                onChange={e => onChange(key, Number(e.target.value))}
                className="form-input w-28 text-center font-semibold text-lg"
              />
              <div className="flex-1">
                <input
                  type="range"
                  min={min} max={max}
                  value={values[key] ?? min}
                  onChange={e => onChange(key, Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
                <p className="text-xs text-slate-600 mt-0.5">{sublabel}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ResourceManagement() {
  const resources = useStore(s => s.resources);
  const updateResources = useStore(s => s.updateResources);
  const getTotalCapacity = useStore(s => s.getTotalCapacity);

  const [local, setLocal] = useState({ ...resources });
  const [saved, setSaved] = useState(false);

  const handleChange = (key, val) => {
    setLocal(prev => ({ ...prev, [key]: val }));
    setSaved(false);
  };

  const localCapacity =
    local.icuBeds * local.icuBedWeight +
    local.ventilators * local.ventilatorWeight +
    local.emergencyEquipment * local.equipmentWeight;

  const handleSave = () => {
    updateResources(local);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    const def = { icuBeds:10, ventilators:8, emergencyEquipment:15, icuBedWeight:3, ventilatorWeight:4, equipmentWeight:2 };
    setLocal(def);
    updateResources(def);
  };

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Info banner */}
      <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-medical-600/10 border border-medical-500/20">
        <Info className="w-4 h-4 text-medical-400 mt-0.5 shrink-0" />
        <div className="text-sm text-slate-300">
          <strong className="text-white">How capacity is calculated:</strong> Total Capacity =
          (ICU Beds × Bed Weight) + (Ventilators × Ventilator Weight) + (Equipment Units × Equipment Weight).
          This becomes the <em>knapsack capacity W</em> in the DP algorithm.
        </div>
      </div>

      {/* Resource Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <ResourceCard
          icon={Bed}
          title="ICU Beds"
          description="Intensive care unit capacity"
          color={{ border:'border-blue-500/20', bg:'bg-blue-500/10', text:'text-blue-400' }}
          values={local}
          onChange={handleChange}
          fields={[
            { key:'icuBeds',     label:'Number of ICU Beds',      sublabel:'Total physical beds (1–100)',   max:100 },
            { key:'icuBedWeight',label:'Resource Weight per Bed', sublabel:'Units each bed costs (1–20)',   max:20  },
          ]}
        />
        <ResourceCard
          icon={Wind}
          title="Ventilators"
          description="Mechanical ventilation units"
          color={{ border:'border-purple-500/20', bg:'bg-purple-500/10', text:'text-purple-400' }}
          values={local}
          onChange={handleChange}
          fields={[
            { key:'ventilators',      label:'Number of Ventilators',        sublabel:'Available ventilator machines',  max:50 },
            { key:'ventilatorWeight', label:'Resource Weight per Ventilator',sublabel:'Units each ventilator costs',   max:20 },
          ]}
        />
        <ResourceCard
          icon={Package}
          title="Emergency Equipment"
          description="Monitors, defibrillators, pumps"
          color={{ border:'border-cyan-500/20', bg:'bg-cyan-500/10', text:'text-cyan-400' }}
          values={local}
          onChange={handleChange}
          fields={[
            { key:'emergencyEquipment', label:'Equipment Units Available', sublabel:'Total equipment count', max:100 },
            { key:'equipmentWeight',    label:'Resource Weight per Unit', sublabel:'Units each item costs',  max:10  },
          ]}
        />
      </div>

      {/* Total Capacity Summary */}
      <div className="glass-card p-6 gradient-border">
        <h3 className="text-sm font-semibold text-white mb-4">Total Resource Capacity Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
          {[
            { label: 'ICU Contribution',        value: local.icuBeds * local.icuBedWeight,               color: 'text-blue-400'   },
            { label: 'Ventilator Contribution', value: local.ventilators * local.ventilatorWeight,        color: 'text-purple-400' },
            { label: 'Equipment Contribution',  value: local.emergencyEquipment * local.equipmentWeight,  color: 'text-cyan-400'   },
            { label: '⚡ Total Capacity (W)',    value: localCapacity,                                     color: 'text-white',  big: true },
          ].map(({ label, value, color, big }) => (
            <div key={label} className={`text-center p-4 rounded-xl ${big ? 'bg-medical-600/20 border border-medical-500/30' : 'bg-slate-800/50'}`}>
              <p className={`font-bold ${big ? 'text-3xl' : 'text-2xl'} ${color}`}>{value}</p>
              <p className="text-xs text-slate-500 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Formula display */}
        <div className="bg-slate-900/80 rounded-xl px-4 py-3 font-mono text-xs text-slate-300 mb-5">
          W = ({local.icuBeds} × {local.icuBedWeight}) + ({local.ventilators} × {local.ventilatorWeight}) + ({local.emergencyEquipment} × {local.equipmentWeight})
          {' = '}<strong className="text-medical-400">{localCapacity}</strong>
        </div>

        {/* Visual meter */}
        <div className="mb-5">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Capacity Distribution</span>
            <span>{localCapacity} total units</span>
          </div>
          <div className="h-4 rounded-full bg-slate-800 overflow-hidden flex gap-0.5">
            {[
              { width: local.icuBeds * local.icuBedWeight,              color: 'bg-blue-500' },
              { width: local.ventilators * local.ventilatorWeight,       color: 'bg-purple-500' },
              { width: local.emergencyEquipment * local.equipmentWeight, color: 'bg-cyan-500' },
            ].map(({ width, color }, i) => (
              <div
                key={i}
                className={`${color} h-full transition-all duration-500 rounded-full`}
                style={{ width: `${localCapacity > 0 ? (width / localCapacity) * 100 : 0}%` }}
              />
            ))}
          </div>
          <div className="flex gap-4 mt-1.5">
            {[['ICU Beds','text-blue-400'],['Ventilators','text-purple-400'],['Equipment','text-cyan-400']].map(([l,c]) => (
              <div key={l} className="flex items-center gap-1">
                <span className={`text-[10px] ${c}`}>●</span>
                <span className="text-[10px] text-slate-500">{l}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={handleSave} className="btn-primary flex-1">
            <Save className="w-4 h-4" />
            {saved ? '✓ Saved Successfully!' : 'Save Resource Configuration'}
          </button>
          <button onClick={handleReset} className="btn-ghost">
            <RefreshCw className="w-4 h-4" /> Reset Defaults
          </button>
        </div>
      </div>
    </div>
  );
}
