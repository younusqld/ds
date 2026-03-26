// src/pages/ModelPerformance.jsx — Apple-style model comparison
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fetchMetrics, fetchFeatureImportance } from '../api/client';
import MetricsCard, { MetricsCardSkeleton } from '../components/MetricsCard';
import ModelComparisonChart from '../components/ModelComparisonChart';
import FeatureImportanceChart from '../components/FeatureImportanceChart';
import Header from '../components/Header';
import { BarChart3, Award } from 'lucide-react';

const MODELS = ['Logistic Regression', 'Random Forest', 'XGBoost', 'SVM', 'Neural Network'];

export default function ModelPerformance() {
  const [metrics, setMetrics] = useState(null);
  const [fi, setFi] = useState([]);
  const [selectedModel, setSelectedModel] = useState('Random Forest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics()
      .then((d) => setMetrics(d.metrics))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchFeatureImportance(selectedModel)
      .then((d) => setFi(d.feature_importance || []))
      .catch(console.error);
  }, [selectedModel]);

  const bestModelName = metrics
    ? Object.entries(metrics).reduce((a, b) => (b[1].f1 > a[1].f1 ? b : a))[0]
    : null;

  return (
    <div>
      <Header title="Model Performance" subtitle="Detailed evaluation metrics for all 5 ML classifiers" />
      <div className="p-6 space-y-6">

        {/* Metrics Cards */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Award size={16} style={{ color: '#d97706' }} />
            <h2 className="font-semibold" style={{ color: '#1d1d1f' }}>Classifier Benchmarks</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-4">
            {loading
              ? Array(5).fill(0).map((_, i) => <MetricsCardSkeleton key={i} />)
              : metrics && MODELS.map((name, i) => (
                  <MetricsCard
                    key={name}
                    name={name}
                    metrics={metrics[name]}
                    isBest={name === bestModelName}
                    index={i}
                  />
                ))
            }
          </div>
        </div>

        {/* Radar + Feature Importance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="glass-card p-6"
          >
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 size={16} style={{ color: '#0071e3' }} />
              <h2 className="font-semibold" style={{ color: '#1d1d1f' }}>Performance Radar</h2>
            </div>
            <p className="text-sm mb-4" style={{ color: '#86868b' }}>All metrics at a glance</p>
            {loading ? (
              <div className="skeleton h-72 w-full rounded-xl" />
            ) : (
              <ModelComparisonChart metrics={metrics} />
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="glass-card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold mb-1" style={{ color: '#1d1d1f' }}>Feature Importance</h2>
                <p className="text-sm" style={{ color: '#86868b' }}>Top predictors of churn</p>
              </div>
              <select
                className="form-input text-xs py-2"
                style={{ width: 'auto', minWidth: 140 }}
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                {MODELS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            {fi.length === 0 ? (
              <div className="skeleton h-64 w-full rounded-xl" />
            ) : (
              <FeatureImportanceChart data={fi} />
            )}
          </motion.div>
        </div>

        {/* Comparison Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="glass-card p-6"
        >
          <h2 className="font-semibold mb-4" style={{ color: '#1d1d1f' }}>Side-by-Side Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid #e5e5ea' }}>
                  <th className="text-left py-3 pr-6 font-semibold text-xs uppercase tracking-wide" style={{ color: '#86868b' }}>Model</th>
                  {['Accuracy', 'Precision', 'Recall', 'F1-Score'].map((h) => (
                    <th key={h} className="text-right py-3 px-4 font-semibold text-xs uppercase tracking-wide" style={{ color: '#86868b' }}>{h}</th>
                  ))}
                  <th className="text-center py-3 px-4 font-semibold text-xs uppercase tracking-wide" style={{ color: '#86868b' }}>Rank</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i}>
                      {Array(6).fill(0).map((__, j) => (
                        <td key={j} className="py-3 px-2"><div className="skeleton h-4 w-16" /></td>
                      ))}
                    </tr>
                  ))
                ) : metrics && (
                  [...MODELS]
                    .sort((a, b) => (metrics[b]?.f1 || 0) - (metrics[a]?.f1 || 0))
                    .map((name, rank) => {
                      const m = metrics[name];
                      if (!m) return null;
                      const isBest = name === bestModelName;
                      return (
                        <motion.tr
                          key={name}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.6 + rank * 0.06 }}
                          className="transition-colors"
                          style={{
                            borderBottom: '1px solid #f0f0f5',
                            background: isBest ? '#fffbeb' : undefined,
                          }}
                        >
                          <td className="py-3.5 pr-6">
                            <div className="flex items-center gap-2">
                              <span className="font-medium" style={{ color: '#1d1d1f' }}>{name}</span>
                              {isBest && (
                                <span className="model-badge model-badge-best text-xs">
                                  <Award size={8} /> Best
                                </span>
                              )}
                            </div>
                          </td>
                          {[m.accuracy, m.precision, m.recall, m.f1].map((v, i) => (
                            <td key={i} className="text-right py-3.5 px-4">
                              <span
                                className="font-semibold"
                                style={{ color: v >= 80 ? '#059669' : v >= 60 ? '#0071e3' : '#86868b' }}
                              >
                                {v}%
                              </span>
                            </td>
                          ))}
                          <td className="text-center py-3.5 px-4">
                            <span
                              className="inline-flex w-6 h-6 items-center justify-center rounded-full text-xs font-bold"
                              style={{
                                background: rank === 0 ? '#fffbeb' : '#f5f5f7',
                                color: rank === 0 ? '#d97706' : '#86868b',
                                border: rank === 0 ? '1px solid #fde68a' : '1px solid #e5e5ea',
                              }}
                            >
                              #{rank + 1}
                            </span>
                          </td>
                        </motion.tr>
                      );
                    })
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
