import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import PatientManagement from './pages/PatientManagement';
import ResourceManagement from './pages/ResourceManagement';
import Optimization from './pages/Optimization';
import Results from './pages/Results';
import Comparison from './pages/Comparison';
import AlgorithmExplanation from './pages/AlgorithmExplanation';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/"            element={<Dashboard />} />
          <Route path="/patients"    element={<PatientManagement />} />
          <Route path="/resources"   element={<ResourceManagement />} />
          <Route path="/optimize"    element={<Optimization />} />
          <Route path="/results"     element={<Results />} />
          <Route path="/comparison"  element={<Comparison />} />
          <Route path="/algorithm"   element={<AlgorithmExplanation />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
