import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BarChart3, GitCompare, TerminalSquare, GitMerge, LogOut, Activity } from 'lucide-react';

const Sidebar = () => {
  const menuItems = [
    { path: '/dashboard', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/forecast', name: 'Forecast', icon: <BarChart3 size={20} /> },
    { path: '/compare', name: 'Compare', icon: <GitCompare size={20} /> },
    { path: '/pipeline', name: 'Pipeline', icon: <GitMerge size={20} /> },
    { path: '/api-playground', name: 'API Playground', icon: <TerminalSquare size={20} /> },
  ];

  return (
    <div className="w-64 h-screen fixed left-0 top-0 glass border-r border-slate-200 dark:border-slate-800 z-20 flex flex-col">
      <div className="p-6 flex items-center gap-3">
        <Activity className="text-blue-500" size={28} />
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-emerald-400">
          ForecastIQ
        </h1>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive 
                  ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium border border-blue-500/20' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'
              }`
            }
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <NavLink to="/" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-colors">
          <LogOut size={20} />
          <span>Logout</span>
        </NavLink>
      </div>
    </div>
  );
};

export default Sidebar;
