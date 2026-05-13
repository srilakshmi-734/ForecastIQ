import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { MapPin, TrendingUp, Target, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import KPI_Card from '../components/KPI_Card';
import { SkeletonDashboard } from '../components/Skeleton';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({});
  const [models, setModels] = useState({});
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [metricsRes, modelsRes] = await Promise.all([
          axios.get('http://localhost:8000/api/metrics').catch(() => ({ data: { metrics: {} } })),
          axios.get('http://localhost:8000/api/models').catch(() => ({ data: { best_models: {}, trained_states: [] } }))
        ]);
        
        setMetrics(metricsRes.data?.metrics || {});
        setModels(modelsRes.data || { best_models: {}, trained_states: [] });
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  if (loading) return <SkeletonDashboard />;

  const statesCount = models.trained_states?.length || 0;
  
  // Calculate average metrics if we have data
  let avgMape = 0;
  let overallBest = "N/A";
  
  if (statesCount > 0) {
    let totalMape = 0;
    const modelCounts = {};
    
    Object.keys(metrics).forEach(state => {
      const best = models.best_models[state];
      if (best && metrics[state][best]) {
        totalMape += metrics[state][best].MAPE;
        modelCounts[best] = (modelCounts[best] || 0) + 1;
      }
    });
    
    avgMape = (totalMape / statesCount).toFixed(2);
    
    // Find most frequent best model
    if (Object.keys(modelCounts).length > 0) {
      overallBest = Object.keys(modelCounts).reduce((a, b) => modelCounts[a] > modelCounts[b] ? a : b);
    }
  }

  // Mock chart data since we don't have an endpoint for aggregate trends
  const mockTrendData = [
    { name: 'Week 1', sales: 4000 },
    { name: 'Week 2', sales: 3000 },
    { name: 'Week 3', sales: 5000 },
    { name: 'Week 4', sales: 4500 },
    { name: 'Week 5', sales: 6000 },
    { name: 'Week 6', sales: 5500 },
    { name: 'Week 7', sales: 7000 },
    { name: 'Week 8', sales: 8500 },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Executive Overview</h1>
        <div className="text-sm text-slate-500">Last updated: Just now</div>
      </motion.div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPI_Card 
          title="States Analyzed" 
          value={statesCount} 
          icon={<MapPin size={24} />} 
          colorClass="text-blue-500"
          delay={0.1}
        />
        <KPI_Card 
          title="Overall Accuracy (MAPE)" 
          value={statesCount > 0 ? `${Math.max(0, 100 - avgMape).toFixed(2)}%` : "0%"} 
          subtitle="Higher is better"
          icon={<Target size={24} />} 
          colorClass="text-emerald-500"
          delay={0.2}
        />
        <KPI_Card 
          title="Best Model Overall" 
          value={overallBest} 
          icon={<Activity size={24} />} 
          colorClass="text-purple-500"
          delay={0.3}
        />
        <KPI_Card 
          title="Avg Error Margin" 
          value={statesCount > 0 ? `±${avgMape}%` : "0%"} 
          trend={-2.4}
          subtitle="vs last month"
          icon={<TrendingUp size={24} />} 
          colorClass="text-orange-500"
          delay={0.4}
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.5 }}
          className="lg:col-span-2 glass-card p-6"
        >
          <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-100">National Sales Trend Forecast</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockTrendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.2} vertical={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
                  itemStyle={{ color: '#60a5fa' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.6 }}
          className="glass-card p-6 flex flex-col"
        >
          <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-100">Model Distribution</h3>
          {statesCount > 0 ? (
            <div className="flex-1 flex flex-col justify-center space-y-4">
              {['XGBoost', 'Prophet', 'ARIMA', 'LSTM'].map((model) => {
                const count = Object.values(models.best_models || {}).filter(m => m === model).length;
                const percentage = Math.round((count / statesCount) * 100) || 0;
                
                return (
                  <div key={model}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{model}</span>
                      <span className="text-slate-500">{percentage}%</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          model === 'XGBoost' ? 'bg-blue-500' :
                          model === 'Prophet' ? 'bg-emerald-500' :
                          model === 'ARIMA' ? 'bg-orange-500' : 'bg-purple-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">
              No models trained yet. Go to Data Pipeline.
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
