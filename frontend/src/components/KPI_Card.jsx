import React from 'react';
import { motion } from 'framer-motion';

const KPI_Card = ({ title, value, subtitle, icon, trend, colorClass = "text-blue-500", delay = 0 }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass-card p-6 flex items-start justify-between group hover:scale-[1.02] transition-transform cursor-pointer"
    >
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{value}</h3>
        {subtitle && (
          <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
            {trend && (
              <span className={trend > 0 ? "text-emerald-500" : "text-red-500"}>
                {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}%
              </span>
            )}
            <span>{subtitle}</span>
          </p>
        )}
      </div>
      <div className={`p-3 rounded-xl bg-slate-100 dark:bg-slate-800 ${colorClass} group-hover:rotate-12 transition-transform`}>
        {icon}
      </div>
    </motion.div>
  );
};

export default KPI_Card;
