import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Database, Scissors, Cpu, BarChart2, TrendingUp, Play, CheckCircle, Loader2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const Pipeline = () => {
  const [training, setTraining] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [forceRetrain, setForceRetrain] = useState(false);
  const { addToast } = useToast();

  const steps = [
    { title: 'Data Loading & Cleaning', icon: <Database size={24} />, desc: 'Loads sales dataset, handles missing values, and fixes date parsing.' },
    { title: 'Feature Engineering', icon: <Scissors size={24} />, desc: 'Creates lag features, rolling windows, and calendar indicators.' },
    { title: 'Model Training', icon: <Cpu size={24} />, desc: 'Trains ARIMA, Prophet, XGBoost, and LSTM models per state.' },
    { title: 'Model Evaluation', icon: <BarChart2 size={24} />, desc: 'Calculates RMSE, MAE, MAPE to determine the best model.' },
    { title: 'Forecast Generation', icon: <TrendingUp size={24} />, desc: 'Generates final 8-week predictions for all states.' },
  ];

  useEffect(() => {
    let intervalId;
    
    if (training) {
      intervalId = setInterval(async () => {
        try {
          const res = await axios.get('http://localhost:8000/api/training/status');
          const data = res.data;
          
          if (data.status === 'running') {
            setProgress(data.progress || 0);
            setStatusMessage(data.message || "Processing...");
            
            // Map progress percentage to visual steps roughly
            if (data.progress < 10) setActiveStep(0);
            else if (data.progress < 20) setActiveStep(1);
            else if (data.progress < 80) setActiveStep(2);
            else if (data.progress < 90) setActiveStep(3);
            else setActiveStep(4);
            
          } else if (data.status === 'completed' && activeStep !== steps.length) {
            setActiveStep(steps.length);
            setProgress(100);
            setStatusMessage("Pipeline completed successfully");
            setTraining(false);
            addToast("Training pipeline finished!", "success");
          } else if (data.status === 'error') {
            setTraining(false);
            addToast(`Training failed: ${data.message}`, "error");
            clearInterval(intervalId);
          }
        } catch (error) {
          console.error("Failed to fetch status", error);
        }
      }, 2000);
    }
    
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [training, activeStep, addToast, steps.length]);

  const handleTrain = async () => {
    setTraining(true);
    setActiveStep(0);
    setProgress(0);
    setStatusMessage("Initializing...");
    
    try {
      const res = await axios.post('http://localhost:8000/api/train', {
        force_retrain: forceRetrain
      });
      addToast(res.data.message, "success");
    } catch (error) {
      addToast(error.response?.data?.detail || "Failed to start training", "error");
      setTraining(false);
      setActiveStep(-1);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Data Pipeline Workflow</h1>
          <p className="text-slate-500 mt-1">Manage the end-to-end ML forecasting pipeline.</p>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <button 
            onClick={handleTrain}
            disabled={training}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-emerald-400 hover:from-blue-600 hover:to-emerald-500 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {training ? <Loader2 size={20} className="animate-spin" /> : <Play size={20} />}
            {training ? 'Pipeline Running...' : 'Run Full Pipeline'}
          </button>
          
          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 cursor-pointer">
            <input 
              type="checkbox" 
              checked={forceRetrain}
              onChange={(e) => setForceRetrain(e.target.checked)}
              disabled={training}
              className="rounded text-blue-500 focus:ring-blue-500 bg-slate-100 border-slate-300 dark:bg-slate-800 dark:border-slate-600"
            />
            Force Retrain Models (ignore cache)
          </label>
        </div>
      </motion.div>
      
      {training && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="glass-card p-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium text-slate-700 dark:text-slate-200">{statusMessage}</span>
            <span className="text-blue-500 font-bold">{progress}%</span>
          </div>
          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
            <div 
              className="h-full bg-blue-500 transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </motion.div>
      )}
      
      <div className="max-w-4xl mx-auto py-8 relative">
        <div className="absolute left-[39px] top-8 bottom-8 w-0.5 bg-slate-200 dark:bg-slate-700 -z-10"></div>
        
        <div className="space-y-8">
          {steps.map((step, idx) => {
            const isActive = activeStep === idx;
            const isCompleted = activeStep > idx;
            
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`flex items-start gap-6 relative ${isActive ? 'scale-[1.02] transition-transform' : ''}`}
              >
                <div className={`w-20 h-20 rounded-full flex items-center justify-center shrink-0 border-4 shadow-lg z-10 transition-colors duration-500
                  ${isActive ? 'bg-blue-500 border-blue-200 text-white animate-pulse' : 
                    isCompleted ? 'bg-emerald-500 border-emerald-200 text-white' : 
                    'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'}
                `}>
                  {isCompleted ? <CheckCircle size={32} /> : step.icon}
                </div>
                
                <div className={`flex-1 glass-card p-6 transition-all duration-500 ${
                  isActive ? 'border-blue-500/50 shadow-blue-500/10' : 
                  isCompleted ? 'border-emerald-500/50 opacity-80' : 'opacity-60'
                }`}>
                  <h3 className={`text-xl font-bold mb-2 ${
                    isActive ? 'text-blue-500 dark:text-blue-400' : 
                    isCompleted ? 'text-emerald-500 dark:text-emerald-400' : 
                    'text-slate-800 dark:text-slate-200'
                  }`}>
                    {step.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400">{step.desc}</p>
                  
                  {isActive && (
                    <div className="mt-4 flex items-center gap-2 text-sm text-blue-500">
                      <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
                      {statusMessage || "Processing..."}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Pipeline;
