import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { knapsack } from '../algorithms/knapsack';
import { greedyKnapsack } from '../algorithms/greedy';

const DEFAULT_RESOURCES = {
  icuBeds: 10,
  ventilators: 8,
  emergencyEquipment: 15,
  icuBedWeight: 3,
  ventilatorWeight: 4,
  equipmentWeight: 2,
};

const computeCapacity = (r) =>
  r.icuBeds * r.icuBedWeight +
  r.ventilators * r.ventilatorWeight +
  r.emergencyEquipment * r.equipmentWeight;

export const useStore = create(
  persist(
    (set, get) => ({
      // ── State ──────────────────────────────────────────
      patients: [],
      resources: DEFAULT_RESOURCES,
      optimizationResult: null,
      greedyResult: null,
      activeTab: 'dashboard',

      // ── Computed ────────────────────────────────────────
      getTotalCapacity: () => computeCapacity(get().resources),

      // ── Patient Actions ─────────────────────────────────
      addPatient: (patient) =>
        set((state) => ({
          patients: [...state.patients, { ...patient, id: patient.id || `P${Date.now()}` }],
          optimizationResult: null,
          greedyResult: null,
        })),

      updatePatient: (id, updates) =>
        set((state) => ({
          patients: state.patients.map((p) => (p.id === id ? { ...p, ...updates } : p)),
          optimizationResult: null,
          greedyResult: null,
        })),

      deletePatient: (id) =>
        set((state) => ({
          patients: state.patients.filter((p) => p.id !== id),
          optimizationResult: null,
          greedyResult: null,
        })),

      setPatients: (patients) =>
        set({ patients, optimizationResult: null, greedyResult: null }),

      // ── Resource Actions ─────────────────────────────────
      updateResources: (updates) =>
        set((state) => ({
          resources: { ...state.resources, ...updates },
          optimizationResult: null,
          greedyResult: null,
        })),

      // ── Algorithm Actions ────────────────────────────────
      runOptimization: () => {
        const { patients, getTotalCapacity } = get();
        if (patients.length === 0) return;
        const capacity = getTotalCapacity();
        const result = knapsack(patients, capacity);
        const greedy = greedyKnapsack(patients, capacity);
        set({ optimizationResult: result, greedyResult: greedy });
        return result;
      },

      clearResults: () =>
        set({ optimizationResult: null, greedyResult: null }),

      // ── Navigation ───────────────────────────────────────
      setActiveTab: (tab) => set({ activeTab: tab }),
    }),
    {
      name: 'hospital-knapsack-store',
      partialize: (state) => ({
        patients: state.patients,
        resources: state.resources,
      }),
    }
  )
);
