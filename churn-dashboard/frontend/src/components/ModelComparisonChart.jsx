// src/components/ModelComparisonChart.jsx
import { motion } from 'framer-motion';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend
} from 'recharts';

const MODEL_COLORS = {
  'Logistic Regression': '#0071e3',
  'Random Forest':       '#34c759',
  'XGBoost':             '#ff9500',
  'SVM':                 '#5856d6',
  'Neural Network':      '#ff2d55',
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: '#ffffff', border: '1px solid #e5e5ea',
          borderRadius: 12, padding: 12, fontSize: 12,
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)', minWidth: 140, position: 'relative'
        }}
      >
        <p className="font-semibold mb-2" style={{ color: '#1d1d1f' }}>{payload[0]?.payload?.metric}</p>
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4 mb-1">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
              <span style={{ color: '#86868b', fontSize: 11 }}>{entry.name}</span>
            </div>
            <span className="font-semibold" style={{ color: entry.color }}>{entry.value}%</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function ModelComparisonChart({ metrics }) {
  if (!metrics) return null;

  const radarData = [
    { metric: 'Accuracy',  ...Object.fromEntries(Object.entries(metrics).map(([k, v]) => [k, v.accuracy]))  },
    { metric: 'Precision', ...Object.fromEntries(Object.entries(metrics).map(([k, v]) => [k, v.precision])) },
    { metric: 'Recall',    ...Object.fromEntries(Object.entries(metrics).map(([k, v]) => [k, v.recall]))    },
    { metric: 'F1-Score',  ...Object.fromEntries(Object.entries(metrics).map(([k, v]) => [k, v.f1]))        },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <ResponsiveContainer width="100%" height={320}>
        <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
          <PolarGrid stroke="#e5e5ea" />
          <PolarAngleAxis
            dataKey="metric"
            tick={{ fill: '#1d1d1f', fontSize: 12, fontWeight: 600 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[60, 100]}
            tick={{ fill: '#86868b', fontSize: 10 }}
            axisLine={false}
          />
          {Object.keys(metrics).map((modelName) => (
            <Radar
              key={modelName}
              name={modelName}
              dataKey={modelName}
              stroke={MODEL_COLORS[modelName]}
              fill={MODEL_COLORS[modelName]}
              fillOpacity={0.08}
              strokeWidth={2}
              dot={{ fill: MODEL_COLORS[modelName], r: 3 }}
            />
          ))}
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 11, paddingTop: 10 }}
            formatter={(value) => <span style={{ color: MODEL_COLORS[value] }}>{value}</span>}
          />
        </RadarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
