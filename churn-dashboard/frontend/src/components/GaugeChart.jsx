// src/components/GaugeChart.jsx — Dynamic gauge for churn probability (Apple style)
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

function polarToCartesian(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx, cy, r, startDeg, endDeg) {
  const start = polarToCartesian(cx, cy, r, endDeg);
  const end = polarToCartesian(cx, cy, r, startDeg);
  const large = endDeg - startDeg <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 0 ${end.x} ${end.y}`;
}

export default function GaugeChart({ probability = 0 }) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setDisplayed((prev) => {
        if (prev >= probability) { clearInterval(timer); return probability; }
        return Math.min(prev + 1, probability);
      });
    }, 12);
    return () => clearInterval(timer);
  }, [probability]);

  const cx = 100, cy = 100, r = 75;
  const startDeg = -135, endDeg = 135;
  const totalArc = endDeg - startDeg;
  const fillDeg = startDeg + (displayed / 100) * totalArc;

  const bgPath = describeArc(cx, cy, r, startDeg, endDeg);
  const fillPath = describeArc(cx, cy, r, startDeg, fillDeg);

  const riskColor = displayed >= 70 ? '#ff3b30' : displayed >= 40 ? '#ff9500' : '#34c759';
  const riskLabel = displayed >= 70 ? 'HIGH RISK' : displayed >= 40 ? 'MEDIUM RISK' : 'LOW RISK';
  const riskClass = displayed >= 70 ? 'risk-high' : displayed >= 40 ? 'risk-medium' : 'risk-low';

  // Needle
  const needleDeg = -135 + (displayed / 100) * 270;
  const needleRad = ((needleDeg - 90) * Math.PI) / 180;
  const nx = cx + 55 * Math.cos(needleRad);
  const ny = cy + 55 * Math.sin(needleRad);

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 140" className="w-full max-w-xs">
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#34c759" />
            <stop offset="50%" stopColor="#ff9500" />
            <stop offset="100%" stopColor="#ff3b30" />
          </linearGradient>
        </defs>

        {/* Background arc */}
        <path d={bgPath} fill="none" stroke="#e5e5ea" strokeWidth="14" strokeLinecap="round" />

        {/* Colored fill arc */}
        <motion.path
          d={fillPath}
          fill="none"
          stroke="url(#gaugeGrad)"
          strokeWidth="14"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />

        {/* Tick marks */}
        {[0, 25, 50, 75, 100].map((tick) => {
          const deg = -135 + (tick / 100) * 270;
          const inner = polarToCartesian(cx, cy, 60, deg);
          const outer = polarToCartesian(cx, cy, 67, deg);
          return (
            <line
              key={tick}
              x1={inner.x} y1={inner.y}
              x2={outer.x} y2={outer.y}
              stroke="#d2d2d7"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          );
        })}

        {/* Tick labels */}
        {[0, 50, 100].map((tick) => {
          const deg = -135 + (tick / 100) * 270;
          const pt = polarToCartesian(cx, cy, 48, deg);
          return (
            <text
              key={tick}
              x={pt.x} y={pt.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#86868b"
              fontSize="7"
              fontWeight="600"
            >
              {tick}%
            </text>
          );
        })}

        {/* Needle */}
        <motion.line
          x1={cx} y1={cy}
          x2={nx} y2={ny}
          stroke={riskColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r="5" fill={riskColor} />
        <circle cx={cx} cy={cy} r="2.5" fill="#ffffff" />
      </svg>

      {/* Probability number */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center -mt-4"
      >
        <div className="text-5xl font-bold mb-1" style={{ color: '#1d1d1f' }}>{displayed}%</div>
        <div className="text-sm mb-2" style={{ color: '#86868b' }}>Churn Probability</div>
        <span className={`model-badge ${riskClass} text-xs px-3 py-1 rounded-full`}>{riskLabel}</span>
      </motion.div>
    </div>
  );
}
