// src/pages/PredictPage.jsx — Apple-style churn prediction
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { predictChurn } from '../api/client';
import PredictionForm from '../components/PredictionForm';
import GaugeChart from '../components/GaugeChart';
import FeatureImportanceChart from '../components/FeatureImportanceChart';
import Header from '../components/Header';
import { AlertCircle, RefreshCw, CheckCircle } from 'lucide-react';

export default function PredictPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handlePredict = async (customer, model) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await predictChurn(customer, model);
      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || 'Prediction failed');
      }
    } catch (e) {
      setError(e.message || 'Unable to reach the API. Is the Flask server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Header title="Predict Churn" subtitle="Enter customer details to get an instant churn prediction" />
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left: Form */}
          <div>
            <PredictionForm onPredict={handlePredict} loading={loading} />
          </div>

          {/* Right: Results */}
          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {!result && !error && !loading && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="glass-card p-8 flex flex-col items-center justify-center text-center min-h-[300px]"
                >
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                    style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}>
                    <CheckCircle size={28} style={{ color: '#0071e3' }} />
                  </div>
                  <h3 className="font-semibold mb-2" style={{ color: '#1d1d1f' }}>Ready to Predict</h3>
                  <p className="text-sm max-w-xs" style={{ color: '#86868b' }}>
                    Fill in customer details and click "Predict Churn" to see an AI-powered churn probability score.
                  </p>
                </motion.div>
              )}

              {loading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="glass-card p-8 flex flex-col items-center justify-center min-h-[300px] gap-4"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    className="w-12 h-12 rounded-full"
                    style={{ border: '3px solid #e5e5ea', borderTopColor: '#0071e3' }}
                  />
                  <div>
                    <p className="font-semibold text-center" style={{ color: '#1d1d1f' }}>Running ML Model...</p>
                    <p className="text-sm text-center" style={{ color: '#86868b' }}>Analyzing customer features</p>
                  </div>
                  <div className="w-full space-y-2 mt-2 max-w-xs">
                    {['Loading model', 'Processing features', 'Computing probability'].map((s, i) => (
                      <motion.div
                        key={s}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.3 }}
                        className="flex items-center gap-2 text-xs"
                        style={{ color: '#86868b' }}
                      >
                        <motion.div
                          animate={{ scale: [1, 1.3, 1] }}
                          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.3 }}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: '#0071e3' }}
                        />
                        {s}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="glass-card p-6"
                  style={{ borderColor: '#fecaca' }}
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle size={20} style={{ color: '#ff3b30' }} className="flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold mb-1" style={{ color: '#ff3b30' }}>Prediction Error</h3>
                      <p className="text-sm" style={{ color: '#86868b' }}>{error}</p>
                      <p className="text-xs mt-2" style={{ color: '#aeaeb2' }}>
                        Make sure the Flask backend is running: <code style={{ color: '#0071e3' }}>python app.py</code>
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {result && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  {/* Gauge Card */}
                  <div className="glass-card p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold" style={{ color: '#1d1d1f' }}>Churn Probability</h3>
                        <p className="text-xs" style={{ color: '#86868b' }}>Model: {result.prediction.model_used}</p>
                      </div>
                      <button
                        onClick={() => setResult(null)}
                        className="p-1.5 rounded-lg transition-colors"
                        style={{ color: '#86868b' }}
                      >
                        <RefreshCw size={14} />
                      </button>
                    </div>
                    <GaugeChart probability={result.prediction.churn_probability} />
                  </div>

                  {/* Feature importance */}
                  {result.feature_importance?.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                      className="glass-card p-6"
                    >
                      <h3 className="font-semibold mb-1" style={{ color: '#1d1d1f' }}>Feature Importance</h3>
                      <p className="text-sm mb-4" style={{ color: '#86868b' }}>Why did the model make this prediction?</p>
                      <FeatureImportanceChart data={result.feature_importance} />
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
