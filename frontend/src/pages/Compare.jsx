import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { SkeletonChart } from '../components/Skeleton';
import { useToast } from '../context/ToastContext';

const Compare = () => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({});
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const [bestModel, setBestModel] = useState('');
  const { addToast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [metricsRes, modelsRes] = await Promise.all([
          axios.get('http://localhost:8000/api/metrics').catch(() => ({ data: { metrics: {} } })),
          axios.get('http://localhost:8000/api/models').catch(() => ({ data: { best_models: {} } }))
        ]);
        
        const metricsData = metricsRes.data?.metrics || {};
        setMetrics(metricsData);
        
        const trainedStates = Object.keys(metricsData);
        setStates(trainedStates);
        
        if (trainedStates.length > 0) {
          setSelectedState(trainedStates[0]);
          setBestModel(modelsRes.data?.best_models[trainedStates[0]] || '');
        }
      } catch (error) {
        addToast("Failed to fetch metrics", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [addToast]);

  const handleStateChange = async (state) => {
    setSelectedState(state);
    try {
      const res = await axios.get('http://localhost:8000/api/models');
      setBestModel(res.data.best_models[state] || '');
    } catch (e) {}
  };

  if (loading) return (
    <div className="space-y-6">
      <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SkeletonChart />
        </div>
      </div>
    </div>
  );

  if (states.length === 0) {
    return (
      <div className="glass-card p-12 text-center text-slate-500 flex flex-col items-center">
        <p className="text-lg">No models trained yet.</p>
        <p className="text-sm mt-2">Go to Data Pipeline to start training.</p>
      </div>
    );
  }

  const stateMetrics = metrics[selectedState] || {};
  const modelsList = Object.keys(stateMetrics);
  
  // Transform data for Recharts
  const comparisonData = modelsList.map(model => ({
    name: model,
    RMSE: stateMetrics[model].RMSE,
    MAE: stateMetrics[model].MAE,
    MAPE: stateMetrics[model].MAPE
  }));

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Model Comparison</h1>
        
        <select 
          value={selectedState} 
          onChange={(e) => handleStateChange(e.target.value)}
          className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
        >
          {states.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </motion.div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 glass-card p-6">
          <h3 className="text-lg font-semibold mb-6">Error Metrics Comparison (Lower is Better)</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.2} vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis yAxisId="left" orientation="left" stroke="#94a3b8" />
                <YAxis yAxisId="right" orientation="right" stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="RMSE" fill="#3b82f6" radius={[4, 4, 0, 0]} name="RMSE ($)" />
                <Bar yAxisId="left" dataKey="MAE" fill="#f59e0b" radius={[4, 4, 0, 0]} name="MAE ($)" />
                <Bar yAxisId="right" dataKey="MAPE" fill="#10b981" radius={[4, 4, 0, 0]} name="MAPE (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
        
        <div className="space-y-6">
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6 flex flex-col items-center justify-center text-center">
            <p className="text-slate-500 mb-2">Selected Best Model</p>
            <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-emerald-400 mb-4">{bestModel}</h2>
            <div className="px-4 py-1 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium">
              Deployed to Production
            </div>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="glass-card p-0 overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Model</th>
                  <th className="px-4 py-3 font-medium">MAPE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {modelsList.sort((a, b) => stateMetrics[a].MAPE - stateMetrics[b].MAPE).map(model => (
                  <tr key={model} className={model === bestModel ? "bg-blue-50 dark:bg-blue-900/10" : ""}>
                    <td className="px-4 py-3 flex items-center gap-2">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{model}</span>
                      {model === bestModel && <span className="w-2 h-2 rounded-full bg-emerald-500"></span>}
                    </td>
                    <td className="px-4 py-3 font-mono">{stateMetrics[model].MAPE.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Compare;
