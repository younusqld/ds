// src/App.jsx — Root app with sidebar navigation (Apple style)
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import PredictPage from './pages/PredictPage';
import ModelPerformance from './pages/ModelPerformance';

const PAGE_VARIANTS = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
};

function PlaceholderPage({ title, desc }) {
  return (
    <div className="p-6 flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="glass-card px-10 py-14 max-w-md">
        <div className="text-3xl mb-4">🚧</div>
        <h2 className="text-lg font-bold mb-2" style={{ color: '#1d1d1f' }}>{title}</h2>
        <p className="text-sm" style={{ color: '#86868b' }}>{desc}</p>
      </div>
    </div>
  );
}

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');

  const PAGES = {
    dashboard:   <Dashboard />,
    predict:     <PredictPage />,
    performance: <ModelPerformance />,
    insights:    <PlaceholderPage title="Customer Insights" desc="Deep dive analytics coming soon." />,
    settings:    <PlaceholderPage title="Settings" desc="Configuration options coming soon." />,
  };

  return (
    <div className="hero-gradient min-h-screen flex">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <main
        className="flex-1 min-h-screen overflow-x-hidden"
        style={{ marginLeft: 260 }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            variants={PAGE_VARIANTS}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            {PAGES[activePage]}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
