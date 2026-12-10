import { useState } from 'react';
import { useStore } from '../store/useStore';
import { generateSamplePatients } from '../data/sampleData';
import Modal from '../components/ui/Modal';
import { SeverityBadge } from '../components/ui/Badge';
import {
  UserPlus, Pencil, Trash2, Sparkles, Search,
  ChevronUp, ChevronDown, FlaskConical
} from 'lucide-react';

const SEVERITY_OPTIONS = ['Critical', 'High', 'Medium', 'Low'];
const EMPTY_FORM = { id: '', name: '', age: '', condition: '', severity: 'High', weight: '', value: '' };

function PatientForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim())     e.name     = 'Name is required';
    if (!form.age || form.age <= 0 || form.age > 120) e.age = 'Valid age required (1–120)';
    if (!form.condition.trim()) e.condition = 'Condition is required';
    if (!form.weight || form.weight <= 0)  e.weight  = 'Resource units must be > 0';
    if (!form.value  || form.value  <= 0)  e.value   = 'Priority score must be > 0';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const set = (field, val) => {
    setForm(f => ({ ...f, [field]: val }));
    setErrors(e => ({ ...e, [field]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      id: form.id || `P${Date.now().toString().slice(-5)}`,
      age:    Number(form.age),
      weight: Number(form.weight),
      value:  Number(form.value),
    });
  };

  const Field = ({ label, name, type = 'text', placeholder, min, max, children }) => (
    <div>
      <label className="form-label">{label}</label>
      {children || (
        <input
          type={type}
          className={`form-input ${errors[name] ? 'border-danger-500' : ''}`}
          placeholder={placeholder}
          value={form[name]}
          min={min} max={max}
          onChange={e => set(name, e.target.value)}
        />
      )}
      {errors[name] && <p className="text-xs text-danger-500 mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Patient ID" name="id" placeholder="Auto-generated" />
        <Field label="Age" name="age" type="number" placeholder="35" min={1} max={120} />
      </div>
      <Field label="Full Name" name="name" placeholder="e.g. Priya Sharma" />
      <Field label="Disease / Condition" name="condition" placeholder="e.g. Acute Respiratory Failure" />

      <div>
        <label className="form-label">Severity Level</label>
        <select className="form-select" value={form.severity} onChange={e => set('severity', e.target.value)}>
          {SEVERITY_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Resource Units Required (Weight)" name="weight" type="number" placeholder="e.g. 8" min={1} />
        <Field label="Priority Score (Value)" name="value" type="number" placeholder="e.g. 85" min={1} />
      </div>

      {/* Hint */}
      <div className="flex items-start gap-2 text-xs text-slate-500 bg-slate-800/50 rounded-xl p-3">
        <FlaskConical className="w-3.5 h-3.5 mt-0.5 shrink-0 text-medical-400" />
        <span>Resource Units = how much ICU/ventilator capacity this patient needs. Priority Score = medical benefit of treating them.</span>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">Save Patient</button>
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function PatientManagement() {
  const patients = useStore(s => s.patients);
  const addPatient = useStore(s => s.addPatient);
  const updatePatient = useStore(s => s.updatePatient);
  const deletePatient = useStore(s => s.deletePatient);
  const setPatients = useStore(s => s.setPatients);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editPatient, setEditPatient] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('value');
  const [sortDir, setSortDir] = useState('desc');
  const [generating, setGenerating] = useState(false);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const filtered = patients
    .filter(p =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase()) ||
      p.condition.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      if (typeof av === 'number') return sortDir === 'asc' ? av - bv : bv - av;
      return sortDir === 'asc' ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
    });

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      const samples = generateSamplePatients(12);
      setPatients(samples);
      setGenerating(false);
    }, 600);
  };

  const SortIcon = ({ col }) =>
    sortKey === col
      ? (sortDir === 'asc' ? <ChevronUp className="w-3 h-3 inline" /> : <ChevronDown className="w-3 h-3 inline" />)
      : <ChevronDown className="w-3 h-3 inline opacity-30" />;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            className="form-input pl-9"
            placeholder="Search patients by name, ID, or condition…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button onClick={handleGenerate} disabled={generating} className="btn-outline">
          <Sparkles className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'Generating…' : 'Generate Sample Scenario'}
        </button>
        <button onClick={() => setShowAddModal(true)} className="btn-primary">
          <UserPlus className="w-4 h-4" /> Add Patient
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Patients',   value: patients.length },
          { label: 'Critical',         value: patients.filter(p => p.severity === 'Critical').length, color: 'text-red-400' },
          { label: 'High Priority',    value: patients.filter(p => p.severity === 'High').length,     color: 'text-orange-400' },
          { label: 'Avg Priority Score', value: patients.length ? Math.round(patients.reduce((s,p)=>s+p.value,0)/patients.length) : 0 },
        ].map(({ label, value, color = 'text-white' }) => (
          <div key={label} className="glass-card p-4 text-center">
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Patient Registry</h3>
          <span className="text-xs text-slate-500">{filtered.length} of {patients.length} patients</span>
        </div>

        <div className="overflow-x-auto">
          {patients.length === 0 ? (
            <div className="py-16 flex flex-col items-center gap-3 text-slate-600">
              <UserPlus className="w-10 h-10 opacity-40" />
              <p className="text-sm">No patients yet. Click <strong className="text-slate-400">Add Patient</strong> or <strong className="text-slate-400">Generate Sample Scenario</strong>.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  {[
                    { key: 'id',        label: 'ID' },
                    { key: 'name',      label: 'Patient Name' },
                    { key: 'age',       label: 'Age' },
                    { key: 'condition', label: 'Condition' },
                    { key: 'severity',  label: 'Severity' },
                    { key: 'weight',    label: 'Resource Units' },
                    { key: 'value',     label: 'Priority Score' },
                  ].map(({ key, label }) => (
                    <th key={key}
                        className="cursor-pointer hover:text-white transition-colors select-none"
                        onClick={() => handleSort(key)}>
                      {label} <SortIcon col={key} />
                    </th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, i) => (
                  <tr key={p.id} style={{ animationDelay: `${i * 30}ms` }} className="animate-fade-in">
                    <td><code className="text-xs text-medical-400 bg-medical-900/20 px-2 py-0.5 rounded">{p.id}</code></td>
                    <td className="font-medium text-white">{p.name}</td>
                    <td className="text-slate-400">{p.age}y</td>
                    <td className="text-slate-300 max-w-40 truncate" title={p.condition}>{p.condition}</td>
                    <td><SeverityBadge severity={p.severity} /></td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-medical-500 rounded-full" style={{ width: `${Math.min((p.weight / 20) * 100, 100)}%` }} />
                        </div>
                        <span className="text-medical-400 font-semibold">{p.weight}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-success-500 rounded-full" style={{ width: `${Math.min(p.value, 100)}%` }} />
                        </div>
                        <span className="text-success-400 font-semibold">{p.value}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setEditPatient(p)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 transition-all">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeleteConfirm(p.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Patient">
        <PatientForm onSave={(p) => { addPatient(p); setShowAddModal(false); }} onCancel={() => setShowAddModal(false)} />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editPatient} onClose={() => setEditPatient(null)} title="Edit Patient">
        {editPatient && (
          <PatientForm
            initial={editPatient}
            onSave={(p) => { updatePatient(p.id, p); setEditPatient(null); }}
            onCancel={() => setEditPatient(null)}
          />
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Patient" size="sm">
        <p className="text-sm text-slate-300 mb-5">Are you sure you want to remove this patient? This cannot be undone.</p>
        <div className="flex gap-3">
          <button className="btn-danger flex-1" onClick={() => { deletePatient(deleteConfirm); setDeleteConfirm(null); }}>
            <Trash2 className="w-4 h-4" /> Delete
          </button>
          <button className="btn-ghost" onClick={() => setDeleteConfirm(null)}>Cancel</button>
        </div>
      </Modal>
    </div>
  );
}
