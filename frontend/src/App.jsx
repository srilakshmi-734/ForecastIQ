import { BrowserRouter as Router, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Forecast from './pages/Forecast';
import Compare from './pages/Compare';
import Playground from './pages/Playground';
import Pipeline from './pages/Pipeline';

const Layout = () => {
  const location = useLocation();
  const getTitle = () => {
    switch (location.pathname) {
      case '/dashboard': return 'Dashboard Overview';
      case '/forecast': return 'Forecast Visualization';
      case '/compare': return 'Model Comparison';
      case '/pipeline': return 'Data Pipeline Workflow';
      case '/api-playground': return 'API Playground';
      default: return 'ForecastIQ';
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 flex flex-col relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] dark:opacity-[0.05] pointer-events-none z-0"></div>
        <Navbar title={getTitle()} />
        <main className="flex-1 p-8 overflow-y-auto z-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/forecast" element={<Forecast />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/api-playground" element={<Playground />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
