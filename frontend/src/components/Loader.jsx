import React from 'react';
import { motion } from 'framer-motion';

const Loader = ({ message = "Loading data..." }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 h-full w-full min-h-[300px]">
      <div className="relative w-16 h-16">
        <motion.span 
          className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        <motion.span 
          className="absolute inset-2 border-4 border-emerald-400 rounded-full border-b-transparent opacity-70"
          animate={{ rotate: -360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        />
      </div>
      <p className="mt-6 text-slate-500 font-medium animate-pulse">{message}</p>
    </div>
  );
};

export default Loader;
