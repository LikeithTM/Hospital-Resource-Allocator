# 🏥 MediAlloc — Hospital Emergency Resource Allocation System

A hospital decision-support web application that models emergency triage and resource allocation as a **0/1 Knapsack Optimization Problem**, solved via **Dynamic Programming** with an interactive, step-by-step animated DP table and a side-by-side **Greedy vs. DP** comparison.

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Problem Mapping](#-problem-mapping)
- [Algorithm & Complexity](#-algorithm--complexity)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Demo Walkthrough](#-demo-walkthrough)
- [Future Enhancements](#-future-enhancements)
- [License](#-license)

---

## 🎯 Overview

During mass-casualty incidents or ICU surges, hospitals must decide which patients receive limited critical-care resources (ICU beds, ventilators, and emergency equipment) to maximize overall patient survival and clinical benefit without exceeding available capacity.

**MediAlloc** demonstrates how **0/1 Knapsack Dynamic Programming** guarantees the mathematically optimal patient allocation, and contrasts it with a **Greedy** heuristic (sorting by priority-to-resource ratio) that can leave capacity underutilized or miss higher-value combinations.

---

## 🔗 Problem Mapping

| 0/1 Knapsack Concept | Hospital Domain Equivalent |
|---|---|
| **Item ($i$)** | Patient |
| **Weight ($w_i$)** | Resource units required by the patient |
| **Value ($v_i$)** | Clinical priority score |
| **Capacity ($W$)** | Total available resource units |
| **Optimal Subset** | Selected patients maximizing total clinical priority |

Total resource capacity $W$ is computed from configurable hospital inventory and unit weights:

$$
W = (\text{ICU Beds} \times w_{\text{ICU}}) + (\text{Ventilators} \times w_{\text{vent}}) + (\text{Emergency Equipment} \times w_{\text{equip}})
$$

---

## 🧠 Algorithm & Complexity

### 0/1 Knapsack (Dynamic Programming)

Given $n$ patients, each with resource demand `weight[i]` and priority `value[i]`, and total capacity $W$:

```text
DP[i][w] = DP[i-1][w]                                               if weight[i] > w
DP[i][w] = max(DP[i-1][w], value[i] + DP[i-1][w - weight[i]])       otherwise
```

1. **Table Construction:** Builds an $(n + 1) \times (W + 1)$ DP matrix while recording every cell evaluation (`include` vs. `exclude`) for step-by-step replay.
2. **Traceback:** Walks backward from `DP[n][W]` to reconstruct the exact set of selected and rejected patients, total capacity used, and utilization percentage.

| Metric | 0/1 Knapsack (DP) | Greedy (Value/Weight Ratio) |
|---|---|---|
| **Time Complexity** | $O(n \times W)$ | $O(n \log n)$ |
| **Space Complexity** | $O(n \times W)$ | $O(n)$ |
| **Optimality** | Guaranteed global optimum | Heuristic (may be suboptimal for 0/1 constraints) |

---

## ✨ Features

| Module | Route | Description |
|---|---|---|
| **Dashboard** | `/` | System overview KPIs, severity/priority distribution charts, and quick actions |
| **Patient Management** | `/patients` | Add, edit, and delete patient records; sortable table; 12-patient sample scenario generator |
| **Resource Setup** | `/resources` | Configure ICU beds, ventilators, emergency equipment counts, and unit weights |
| **Optimization Engine** | `/optimize` | Interactive **animated DP table** with Play, Pause, Step, and Speed controls |
| **Allocation Results** | `/results` | Selected vs. rejected patient tables, utilization meter, and breakdown charts |
| **Greedy vs. DP** | `/comparison` | Side-by-side comparison of DP and Greedy outcomes with radar chart and patient diff |
| **Algorithm Guide** | `/algorithm` | Built-in reference covering problem mapping, recurrence relation, pseudocode, and complexity |

---

## 🛠 Tech Stack

- **Frontend:** React 19, Vite 8
- **Routing:** React Router v7 (`react-router-dom`)
- **State Management:** Zustand 5 (with `localStorage` persistence)
- **Styling & Animation:** TailwindCSS v3, Framer Motion
- **Data Visualization:** Recharts 3 (Bar, Pie, Radar charts)
- **Icons:** Lucide React

---

## 📁 Project Structure

```text
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── algorithms/
│   │   ├── knapsack.js              # 0/1 Knapsack DP, traceback, and step snapshots
│   │   └── greedy.js                # Greedy ratio-based allocation for comparison
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.jsx
│   │   │   ├── Layout.jsx
│   │   │   └── Sidebar.jsx
│   │   └── ui/
│   │       ├── Badge.jsx
│   │       └── Modal.jsx
│   ├── data/
│   │   └── sampleData.js            # Random realistic patient scenario generator
│   ├── pages/
│   │   ├── Dashboard.jsx            # Overview stats & visualizations
│   │   ├── PatientManagement.jsx    # Patient CRUD & sample generator
│   │   ├── ResourceManagement.jsx   # Hospital resource & weight configuration
│   │   ├── Optimization.jsx         # Animated DP table simulation
│   │   ├── Results.jsx              # Allocation results & utilization metrics
│   │   ├── Comparison.jsx           # Greedy vs. DP side-by-side analysis
│   │   └── AlgorithmExplanation.jsx # Interactive algorithm reference
│   ├── store/
│   │   └── useStore.js              # Persisted Zustand store
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm**

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/LikeithTM/Hospital-Resource-Allocator.git
cd Hospital-Resource-Allocator

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint across the project |

---

## 👨‍💻 Demo Walkthrough

1. **Dashboard (`/`)** — Inspect current patient counts, total capacity, and summary charts.
2. **Patient Management (`/patients`)** — Click **Generate Sample Scenario** to populate 12 patients with varying medical conditions, severities (`Critical`, `High`, `Medium`, `Low`), resource demands, and priority scores.
3. **Resource Setup (`/resources`)** — Adjust ICU beds, ventilators, and emergency equipment counts/weights to observe how total capacity $W$ updates.
4. **Optimization (`/optimize`)** — Run the 0/1 Knapsack solver and use **Play / Step** controls to watch the DP table compute cell by cell.
5. **Results (`/results`)** — Review the optimal patient subset, rejected patients, and resource utilization.
6. **Greedy vs. DP (`/comparison`)** — Compare the optimal DP benefit against the Greedy ratio heuristic.
7. **Algorithm Guide (`/algorithm`)** — Review the recurrence relation, pseudocode, and complexity breakdown.

---

## 🔮 Future Enhancements

- [ ] Multi-dimensional knapsack (separate independent constraints for ICU beds, ventilators, and equipment)
- [ ] Time-sensitive priority decay for waiting patients
- [ ] Export allocation reports to PDF / CSV
- [ ] Backend persistence with REST API and role-based access (clinician vs. administrator)
- [ ] Real-time patient arrival stream simulation

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
