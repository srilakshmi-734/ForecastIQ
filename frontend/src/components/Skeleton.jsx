import React from 'react';
import { motion } from 'framer-motion';

export const SkeletonCard = ({ height = "h-32" }) => (
  <motion.div 
    initial={{ opacity: 0 }} 
    animate={{ opacity: 1 }} 
    className={`w-full ${height} bg-slate-200 dark:bg-slate-800 rounded-xl overflow-hidden relative shadow-sm`}
  >
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/40 dark:via-white/10 to-transparent" />
  </motion.div>
);

export const SkeletonText = ({ lines = 3, className = "" }) => (
  <div className={`space-y-3 ${className}`}>
    {[...Array(lines)].map((_, i) => (
      <motion.div 
        key={i}
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        className={`h-4 bg-slate-200 dark:bg-slate-800 rounded-md relative overflow-hidden ${
          i === lines - 1 ? 'w-2/3' : 'w-full'
        }`}
      >
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/40 dark:via-white/10 to-transparent" />
      </motion.div>
    ))}
  </div>
);

export const SkeletonChart = () => (
  <div className="glass-card p-6 h-full flex flex-col">
    <div className="flex justify-between items-center mb-6">
      <SkeletonText lines={1} className="w-1/3" />
      <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 rounded-xl relative overflow-hidden">
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/40 dark:via-white/10 to-transparent" />
      </div>
    </div>
    <SkeletonCard height="h-[300px]" />
  </div>
);

export const SkeletonDashboard = () => (
  <div className="space-y-6 w-full">
    <div className="flex justify-between items-center">
      <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-md relative overflow-hidden">
         <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/40 dark:via-white/10 to-transparent" />
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <SkeletonCard height="h-32" />
      <SkeletonCard height="h-32" />
      <SkeletonCard height="h-32" />
      <SkeletonCard height="h-32" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <SkeletonChart />
      </div>
      <div>
        <div className="glass-card p-6 h-[400px]">
          <SkeletonText lines={6} />
        </div>
      </div>
    </div>
  </div>
);
