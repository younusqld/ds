// src/components/MetricsCard.jsx
import { motion } from 'framer-motion';
import { TrendingUp, Award } from 'lucide-react';

const MODEL_COLORS = {
  'Logistic Regression': { bg: '#eff6ff', border: '#bfdbfe', accent: '#2563eb' },
  'Random Forest':       { bg: '#ecfdf5', border: '#a7f3d0', accent: '#059669' },
  'XGBoost':             { bg: '#fffbeb', border: '#fde68a', accent: '#d97706' },
  'SVM':                 { bg: '#f5f3ff', border: '#ddd6fe', accent: '#7c3aed' },
  'Neural Network':      { bg: '#fdf2f8', border: '#fbcfe8', accent: '#db2777' },
};

function MetricBar({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span style={{ color: '#86868b' }}>{label}</span>
        <span className="font-semibold" style={{ color }}>{value}%</span>
      </div>
      <div className="progress-bar">
        <motion.div
          className="progress-fill"
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
          style={{ background: color }}
        />
      </div>
    </div>
  );
}

export default function MetricsCard({ name, metrics, isBest, index }) {
  const colors = MODEL_COLORS[name] || MODEL_COLORS['Logistic Regression'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="glass-card glass-card-hover p-5 relative overflow-hidden"
      style={isBest ? { borderColor: '#fde68a', boxShadow: '0 2px 8px rgba(217,119,6,0.1)' } : {}}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            {isBest && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5 + index * 0.08, type: 'spring' }}
                className="model-badge model-badge-best"
              >
                <Award size={10} /> Best
              </motion.span>
            )}
          </div>
          <h3 className="font-semibold text-sm" style={{ color: '#1d1d1f' }}>{name}</h3>
        </div>
        <div
          className="flex items-center justify-center w-10 h-10 rounded-xl"
          style={{ background: colors.bg, border: `1px solid ${colors.border}` }}
        >
          <TrendingUp size={16} style={{ color: colors.accent }} />
        </div>
      </div>

      {/* Big Accuracy */}
      <div className="mb-4">
        <div className="text-3xl font-bold mb-0.5" style={{ color: '#1d1d1f' }}>{metrics.accuracy}%</div>
        <div className="text-xs" style={{ color: '#86868b' }}>Overall Accuracy</div>
      </div>

      {/* Metric Bars */}
      <div className="space-y-2.5">
        <MetricBar label="Precision" value={metrics.precision} color={colors.accent} />
        <MetricBar label="Recall"    value={metrics.recall}    color={colors.accent} />
        <MetricBar label="F1-Score"  value={metrics.f1}        color={colors.accent} />
      </div>
    </motion.div>
  );
}

export function MetricsCardSkeleton() {
  return (
    <div className="glass-card p-5">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="skeleton h-4 w-32 mb-2" />
        </div>
        <div className="skeleton w-10 h-10 rounded-xl" />
      </div>
      <div className="skeleton h-8 w-20 mb-1" />
      <div className="skeleton h-3 w-28 mb-4" />
      <div className="space-y-3">
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-full" />
      </div>
    </div>
  );
}
