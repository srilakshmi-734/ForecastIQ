import React, { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Play, Terminal } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const Playground = () => {
  const [endpoint, setEndpoint] = useState('/api/health');
  const [method, setMethod] = useState('GET');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const endpoints = [
    { method: 'GET', path: '/api/health', desc: 'Health Check' },
    { method: 'GET', path: '/api/models', desc: 'List Trained Models' },
    { method: 'GET', path: '/api/metrics', desc: 'Get Evaluation Metrics' },
    { method: 'GET', path: '/api/forecast/California', desc: 'Get Forecast (Example: California)' },
    { method: 'POST', path: '/api/train', desc: 'Trigger Training Pipeline' }
  ];

  const handleTest = async () => {
    setLoading(true);
    try {
      let res;
      if (method === 'GET') {
        res = await axios.get(`http://localhost:8000${endpoint}`);
      } else {
        res = await axios.post(`http://localhost:8000${endpoint}`);
      }
      setResponse(res.data);
      addToast("Request successful", "success");
    } catch (error) {
      setResponse(error.response?.data || error.message);
      addToast("Request failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-2xl font-bold">API Playground</h1>
        <p className="text-slate-500 mt-1">Test ForecastIQ backend endpoints directly.</p>
      </motion.div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">Endpoints</h3>
          <div className="space-y-2">
            {endpoints.map((ep, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setEndpoint(ep.path);
                  setMethod(ep.method);
                }}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center gap-3 ${
                  endpoint === ep.path 
                    ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' 
                    : 'bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
                }`}
              >
                <span className={`text-xs font-bold px-2 py-1 rounded ${
                  ep.method === 'GET' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                }`}>
                  {ep.method}
                </span>
                <div className="flex flex-col overflow-hidden">
                  <span className="font-mono text-sm truncate">{ep.path}</span>
                  <span className="text-xs text-slate-500 truncate">{ep.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 glass-card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex items-center gap-4">
            <div className="flex-1 flex bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
              <div className={`px-4 py-3 font-bold text-sm border-r border-slate-200 dark:border-slate-700 ${
                method === 'GET' ? 'text-emerald-500' : 'text-orange-500'
              }`}>
                {method}
              </div>
              <input 
                type="text" 
                value={`http://localhost:8000${endpoint}`} 
                onChange={(e) => setEndpoint(e.target.value.replace('http://localhost:8000', ''))}
                className="flex-1 px-4 py-2 bg-transparent focus:outline-none font-mono text-sm text-slate-800 dark:text-slate-200"
              />
            </div>
            
            <button 
              onClick={handleTest}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors disabled:opacity-70"
            >
              <Play size={16} />
              {loading ? 'Sending...' : 'Send'}
            </button>
          </div>
          
          <div className="flex-1 p-0 bg-slate-900 text-emerald-400 font-mono text-sm overflow-auto min-h-[400px] max-h-[600px] relative">
            <div className="sticky top-0 p-2 bg-slate-800/80 backdrop-blur-sm border-b border-slate-700 flex items-center gap-2 text-slate-400">
              <Terminal size={14} />
              <span className="text-xs">Response Viewer</span>
            </div>
            <pre className="p-4 overflow-auto">
              {response ? JSON.stringify(response, null, 2) : '// Click Send to test the endpoint'}
            </pre>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Playground;
