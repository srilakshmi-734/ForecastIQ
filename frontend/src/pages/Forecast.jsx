import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Download } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { SkeletonChart, SkeletonText } from '../components/Skeleton';

const Forecast = () => {
  const [loading, setLoading] = useState(true);
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const [forecastData, setForecastData] = useState(null);
  const { addToast } = useToast();

  useEffect(() => {
    const fetchStates = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/models');
        const trainedStates = res.data.trained_states || [];
        setStates(trainedStates);
        if (trainedStates.length > 0) {
          setSelectedState(trainedStates[0]);
        }
      } catch (error) {
        addToast("Failed to fetch available states", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchStates();
  }, [addToast]);

  useEffect(() => {
    const fetchForecast = async () => {
      if (!selectedState) return;
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:8000/api/forecast/${selectedState}`);
        setForecastData(res.data);
      } catch (error) {
        addToast(`Failed to fetch forecast for ${selectedState}`, "error");
        setForecastData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchForecast();
  }, [selectedState, addToast]);

  const handleDownloadCSV = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/api/forecast/${selectedState}/download`, {
        responseType: 'blob',
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${selectedState}_forecast.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      addToast("CSV downloaded successfully!", "success");
    } catch (error) {
      addToast("Failed to download CSV", "error");
    }
  };

  if (loading && !states.length) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
        <SkeletonChart />
      </div>
    );
  }

  // Prepare chart data combining historical and forecast
  let chartData = [];
  if (forecastData && forecastData.historical_dates) {
    const histDates = forecastData.historical_dates || [];
    const histVals = forecastData.historical_values || [];
    const futDates = forecastData.dates || [];
    const futVals = forecastData.forecast || [];
    const confLower = forecastData.confidence_lower || [];
    const confUpper = forecastData.confidence_upper || [];
    
    // Take last 24 weeks of history for better visualization
    const histLength = histDates.length;
    const startIdx = Math.max(0, histLength - 24);
    
    for (let i = startIdx; i < histLength; i++) {
      chartData.push({
        date: histDates[i],
        actual: histVals[i],
        forecast: null,
        confidence: null
      });
    }
    
    for (let i = 0; i < futDates.length; i++) {
      chartData.push({
        date: futDates[i],
        actual: null,
        forecast: futVals[i],
        confidence: confLower.length > i && confUpper.length > i ? [confLower[i], confUpper[i]] : null
      });
    }
    
    // Connect the lines by adding the last actual point to forecast as well
    if (chartData.length > futDates.length) {
      const lastActualIdx = chartData.length - futDates.length - 1;
      chartData[lastActualIdx].forecast = chartData[lastActualIdx].actual;
      chartData[lastActualIdx].confidence = [chartData[lastActualIdx].actual, chartData[lastActualIdx].actual];
    }
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Forecast Visualization</h1>
        
        <div className="flex gap-4">
          {states.length > 0 && (
            <select 
              value={selectedState} 
              onChange={(e) => setSelectedState(e.target.value)}
              className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            >
              {states.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          )}
          
          {forecastData && (
            <button 
              onClick={handleDownloadCSV}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-colors shadow-sm"
            >
              <Download size={16} />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          )}
        </div>
      </motion.div>

      {loading && states.length > 0 ? (
        <SkeletonChart />
      ) : forecastData ? (
        <>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{selectedState} - 8 Week Forecast</h3>
                <p className="text-sm text-slate-500 mt-1">Generated by <span className="font-semibold text-blue-500">{forecastData.best_model}</span></p>
              </div>
              {forecastData.confidence_lower && forecastData.confidence_lower.length > 0 && (
                <div className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                  95% Confidence Interval Shown
                </div>
              )}
            </div>
            
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.2} />
                  <XAxis dataKey="date" stroke="#94a3b8" tick={{fontSize: 12}} minTickGap={30} />
                  <YAxis stroke="#94a3b8" tickFormatter={(val) => `$${(val/1000).toFixed(0)}k`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px' }}
                    labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                    formatter={(value, name) => {
                      if (Array.isArray(value)) return [`$${value[0].toFixed(2)} - $${value[1].toFixed(2)}`, 'Confidence Interval'];
                      return [`$${value.toFixed(2)}`, name];
                    }}
                  />
                  <Legend />
                  {/* Vertical line indicating present day / start of forecast */}
                  {forecastData.dates && forecastData.dates.length > 0 && (
                    <ReferenceLine x={forecastData.dates[0]} stroke="#f59e0b" strokeDasharray="3 3" label={{ position: 'top', value: 'Forecast Start', fill: '#f59e0b', fontSize: 12 }} />
                  )}
                  
                  {/* Area must come before Lines so it renders behind them */}
                  <Area type="monotone" dataKey="confidence" name="Confidence Bounds" fill="#10b981" stroke="none" fillOpacity={0.15} />
                  <Line type="monotone" dataKey="actual" name="Historical Sales" stroke="#3b82f6" strokeWidth={3} dot={{r: 3}} activeDot={{r: 6}} />
                  <Line type="monotone" dataKey="forecast" name="Forecast Prediction" stroke="#10b981" strokeWidth={3} strokeDasharray="5 5" dot={{r: 4, fill: '#10b981'}} activeDot={{r: 6}} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {forecastData.dates?.slice(0, 4).map((date, idx) => (
              <motion.div 
                key={date}
                initial={{ opacity: 0, scale: 0.9 }} 
                animate={{ opacity: 1, scale: 1 }} 
                transition={{ delay: 0.1 * idx }}
                className="glass-card p-4 flex flex-col justify-center items-center text-center"
              >
                <p className="text-sm text-slate-500 mb-2">Week {idx + 1} ({date})</p>
                <p className="text-xl font-bold text-emerald-500">${forecastData.forecast[idx]?.toFixed(2)}</p>
              </motion.div>
            ))}
          </div>
        </>
      ) : (
        <div className="glass-card p-12 text-center text-slate-500 flex flex-col items-center">
          <p className="text-lg">No forecast data available.</p>
          <p className="text-sm mt-2">Please run the data pipeline to train models and generate forecasts.</p>
        </div>
      )}
    </div>
  );
};

export default Forecast;
