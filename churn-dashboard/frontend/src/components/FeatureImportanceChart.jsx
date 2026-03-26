// src/components/FeatureImportanceChart.jsx
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';

const FEATURE_LABELS = {
  tenure: 'Customer Tenure',
  monthly_charges: 'Monthly Charges',
  total_charges: 'Total Charges',
  contract: 'Contract Type',
  internet_service: 'Internet Service',
  payment_method: 'Payment Method',
  tech_support: 'Tech Support',
  online_security: 'Online Security',
  paperless_billing: 'Paperless Billing',
  senior_citizen: 'Senior Citizen',
  gender: 'Gender',
  partner: 'Has Partner',
  dependents: 'Has Dependents',
  phone_service: 'Phone Service',
  multiple_lines: 'Multiple Lines',
};

const COLORS = [
  '#0071e3', '#2563eb', '#5856d6', '#af52de', '#ff2d55',
  '#ff9500', '#34c759', '#00c7be',
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#1d1d1f', color: '#fff', padding: '8px 12px',
        borderRadius: 8, fontSize: 12, position: 'relative'
      }}>
        <p className="font-semibold mb-1">{payload[0].payload.label}</p>
        <p>
          Importance: <strong>{payload[0].value.toFixed(1)}%</strong>
        </p>
      </div>
    );
  }
  return null;
};

export default function FeatureImportanceChart({ data = [] }) {
  const chartData = data.slice(0, 8).map((d) => ({
    feature: d.feature,
    label: FEATURE_LABELS[d.feature] || d.feature,
    value: d.importance,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <ResponsiveContainer width="100%" height={280}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 5, right: 20, left: 120, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e5ea" horizontal={false} />
          <XAxis
            type="number"
            domain={[0, 'dataMax + 2']}
            tick={{ fill: '#86868b', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: '#e5e5ea' }}
            tickFormatter={(v) => `${v.toFixed(0)}%`}
          />
          <YAxis
            type="category"
            dataKey="label"
            tick={{ fill: '#1d1d1f', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={115}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
          <Bar dataKey="value" radius={[0, 6, 6, 0]}>
            {chartData.map((_, idx) => (
              <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
