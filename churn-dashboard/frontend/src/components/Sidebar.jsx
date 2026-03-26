// src/components/Sidebar.jsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Brain, BarChart3, Users, Settings,
  ChevronLeft, ChevronRight, TrendingDown, Zap
} from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
  { icon: Brain, label: 'Predict Churn', id: 'predict' },
  { icon: BarChart3, label: 'Model Performance', id: 'performance' },
  { icon: Users, label: 'Customer Insights', id: 'insights' },
  { icon: Settings, label: 'Settings', id: 'settings' },
];

export default function Sidebar({ activePage, setActivePage }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="h-screen fixed left-0 top-0 z-40 flex flex-col overflow-hidden"
      style={{
        background: '#ffffff',
        borderRight: '1px solid #e5e5ea',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: '#e5e5ea' }}>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: '#1d1d1f' }}
        >
          <TrendingDown size={18} className="text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="font-bold text-sm leading-tight" style={{ color: '#1d1d1f' }}>ChurnGuard</div>
              <div className="text-xs font-medium" style={{ color: '#86868b' }}>ML Dashboard</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const active = activePage === item.id;
          return (
            <motion.button
              key={item.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActivePage(item.id)}
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group"
              style={{
                borderLeft: active ? '3px solid #0071e3' : '3px solid transparent',
                background: active ? 'rgba(0,113,227,0.06)' : 'transparent',
                color: active ? '#0071e3' : '#86868b',
              }}
              title={collapsed ? item.label : ''}
            >
              <item.icon
                size={18}
                className="flex-shrink-0 transition-colors"
                style={{ color: active ? '#0071e3' : '#86868b' }}
              />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="text-sm font-medium whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>

      {/* AI Badge */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-3 mb-3 p-3 rounded-xl"
            style={{ background: '#f5f5f7', border: '1px solid #e5e5ea' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Zap size={12} style={{ color: '#0071e3' }} />
              <span className="text-xs font-semibold" style={{ color: '#0071e3' }}>AI Powered</span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: '#86868b' }}>5 ML models analyzing your customer data</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapse Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center py-4 transition-colors"
        style={{ borderTop: '1px solid #e5e5ea', color: '#86868b' }}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </motion.aside>
  );
}
