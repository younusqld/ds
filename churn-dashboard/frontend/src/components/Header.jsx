// src/components/Header.jsx
import { motion } from 'framer-motion';
import { Bell, Search, User, Activity } from 'lucide-react';

export default function Header({ title, subtitle }) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="sticky top-0 z-30 flex items-center justify-between px-6 py-4"
      style={{
        background: 'rgba(245, 245, 247, 0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid #e5e5ea',
      }}
    >
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold" style={{ color: '#1d1d1f' }}>{title}</h1>
        {subtitle && <p className="text-sm mt-0.5" style={{ color: '#86868b' }}>{subtitle}</p>}
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div
          className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl text-sm"
          style={{ background: '#ffffff', border: '1px solid #e5e5ea', color: '#86868b' }}
        >
          <Search size={14} />
          <span>Search customers...</span>
        </div>

        {/* Status Indicator */}
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium"
          style={{ background: '#ecfdf3', border: '1px solid #a7f3d0' }}
        >
          <Activity size={12} style={{ color: '#059669' }} />
          <span className="hidden sm:block" style={{ color: '#059669' }}>Models Active</span>
        </div>

        {/* Notifications */}
        <button
          className="relative p-2.5 rounded-xl transition-colors"
          style={{ color: '#86868b' }}
          onMouseEnter={e => e.target.style.background = '#f5f5f7'}
          onMouseLeave={e => e.target.style.background = 'transparent'}
        >
          <Bell size={18} />
          <span
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
            style={{ background: '#ff3b30' }}
          />
        </button>

        {/* User Avatar */}
        <button className="flex items-center gap-2 p-1.5 rounded-xl transition-all">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: '#1d1d1f' }}
          >
            <User size={14} className="text-white" />
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-semibold" style={{ color: '#1d1d1f' }}>Analyst</div>
            <div className="text-xs" style={{ color: '#86868b' }}>Admin</div>
          </div>
        </button>
      </div>
    </motion.header>
  );
}
