// src/pages/Dashboard.jsx — Apple-style overview
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingDown, Users, AlertTriangle, CheckCircle, BarChart2, Zap } from 'lucide-react';
import { fetchMetrics } from '../api/client';
import ModelComparisonChart from '../components/ModelComparisonChart';
import Header from '../components/Header';

function KpiCard({ icon: Icon, label, value, sub, color, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass-card glass-card-hover p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ background: `${color}12`, border: `1px solid ${color}30` }}
        >
          <Icon size={20} style={{ color }} />
        </div>
        <span className="text-xs font-medium" style={{ color: '#86868b' }}>{sub}</span>
      </div>
      <div className="text-2xl font-bold mb-1" style={{ color: '#1d1d1f' }}>{value}</div>
      <div className="text-sm" style={{ color: '#86868b' }}>{label}</div>
    </motion.div>
  );
}

export default function Dashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bestModel, setBestModel] = useState(null);

  useEffect(() => {
    fetchMetrics()
      .then((data) => {
        setMetrics(data.metrics);
        const best = Object.entries(data.metrics).reduce((a, b) => (b[1].f1 > a[1].f1 ? b : a));
        setBestModel({ name: best[0], ...best[1] });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <Header title="Dashboard" subtitle="Customer churn analytics overview" />
      <div className="p-6 space-y-6">

        {/* KPI strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard icon={Users}        label="Total Customers"  value="6,000"  sub="Dataset"  color="#0071e3" delay={0} />
          <KpiCard icon={AlertTriangle} label="Churn Rate"      value="26.3%"  sub="Overall"  color="#ff3b30" delay={0.07} />
          <KpiCard icon={CheckCircle}  label="Retention Rate"   value="73.7%"  sub="Healthy"  color="#34c759" delay={0.14} />
          <KpiCard icon={Zap}          label="Models Deployed"  value="5"      sub="Active"   color="#5856d6" delay={0.21} />
        </div>

        {/* Main content row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Model Radar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="glass-card p-6 lg:col-span-2"
          >
            <div className="flex items-center gap-2 mb-1">
              <BarChart2 size={16} style={{ color: '#0071e3' }} />
              <h2 className="font-semibold" style={{ color: '#1d1d1f' }}>Model Performance Radar</h2>
            </div>
            <p className="text-sm mb-4" style={{ color: '#86868b' }}>Comparing all 5 ML models across key metrics</p>
            {loading ? (
              <div className="skeleton h-64 w-full rounded-xl" />
            ) : (
              <ModelComparisonChart metrics={metrics} />
            )}
          </motion.div>

          {/* Best Model Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="glass-card p-6 flex flex-col"
            style={{ borderColor: '#fde68a' }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#fffbeb', border: '1px solid #fde68a' }}>
                <TrendingDown size={16} style={{ color: '#d97706' }} />
              </div>
              <div>
                <h3 className="text-sm font-semibold" style={{ color: '#1d1d1f' }}>Best Model</h3>
                <p className="text-xs" style={{ color: '#86868b' }}>Highest F1-Score</p>
              </div>
            </div>
            {loading ? (
              <>
                <div className="skeleton h-5 w-32 mb-4" />
                <div className="skeleton h-10 w-20 mb-2" />
              </>
            ) : bestModel && (
              <>
                <div className="text-sm font-semibold mb-4" style={{ color: '#d97706' }}>{bestModel.name}</div>
                <div className="space-y-3 flex-1">
                  {[
                    { label: 'Accuracy',  value: bestModel.accuracy,  color: '#0071e3' },
                    { label: 'Precision', value: bestModel.precision, color: '#34c759' },
                    { label: 'Recall',    value: bestModel.recall,    color: '#ff9500' },
                    { label: 'F1-Score',  value: bestModel.f1,        color: '#ff2d55' },
                  ].map(({ label, value, color }) => (
                    <div key={label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span style={{ color: '#86868b' }}>{label}</span>
                        <span className="font-bold" style={{ color }}>{value}%</span>
                      </div>
                      <div className="progress-bar">
                        <motion.div
                          className="progress-fill"
                          initial={{ width: 0 }}
                          animate={{ width: `${value}%` }}
                          transition={{ duration: 1, delay: 0.6, ease: 'easeOut' }}
                          style={{ background: color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </div>

        {/* Churn Risk Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="glass-card p-6"
        >
          <h2 className="font-semibold mb-1" style={{ color: '#1d1d1f' }}>Churn Risk Distribution</h2>
          <p className="text-sm mb-4" style={{ color: '#86868b' }}>Estimated customer segments by churn probability</p>
          <div className="flex gap-4 flex-wrap">
            {[
              { label: 'Low Risk (0-40%)',    pct: 55, color: '#34c759', bg: '#ecfdf3', border: '#a7f3d0' },
              { label: 'Medium Risk (40-70%)', pct: 19, color: '#ff9500', bg: '#fffbeb', border: '#fde68a' },
              { label: 'High Risk (70-100%)',  pct: 26, color: '#ff3b30', bg: '#fef2f2', border: '#fecaca' },
            ].map(({ label, pct, color, bg, border }) => (
              <div key={label} className="flex-1 min-w-[140px] rounded-xl p-4" style={{ background: bg, border: `1px solid ${border}` }}>
                <div className="text-2xl font-bold mb-1" style={{ color }}>{pct}%</div>
                <div className="text-xs" style={{ color: '#86868b' }}>{label}</div>
                <div className="progress-bar mt-2">
                  <motion.div
                    className="progress-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 1.2, delay: 0.7, ease: 'easeOut' }}
                    style={{ background: color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
