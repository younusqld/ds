// src/components/PredictionForm.jsx — Multi-step customer data input form (Apple style)
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, User, CreditCard, Wifi, Brain } from 'lucide-react';

const INITIAL = {
  tenure: 12,
  monthly_charges: 65,
  total_charges: 780,
  contract: 'Month-to-month',
  internet_service: 'Fiber optic',
  payment_method: 'Electronic check',
  tech_support: 'No',
  online_security: 'No',
  paperless_billing: 1,
  senior_citizen: 0,
  gender: 0,
  partner: 0,
  dependents: 0,
  phone_service: 1,
  multiple_lines: 'No',
};

const STEPS = [
  { id: 0, title: 'Demographics', subtitle: 'Customer profile information', icon: User },
  { id: 1, title: 'Services',     subtitle: 'Subscription & services', icon: Wifi },
  { id: 2, title: 'Billing',      subtitle: 'Charges & payment method', icon: CreditCard },
  { id: 3, title: 'Run Model',    subtitle: 'Select and predict', icon: Brain },
];

const MODELS = ['Logistic Regression', 'Random Forest', 'XGBoost', 'SVM', 'Neural Network'];

function FormField({ label, children, hint }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: '#86868b' }}>
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs" style={{ color: '#aeaeb2' }}>{hint}</p>}
    </div>
  );
}

function SliderField({ label, name, min, max, step = 1, value, onChange, prefix = '', suffix = '' }) {
  return (
    <div>
      <div className="flex justify-between mb-1.5">
        <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#86868b' }}>{label}</label>
        <span className="text-sm font-bold" style={{ color: '#0071e3' }}>{prefix}{Number(value).toFixed(step < 1 ? 2 : 0)}{suffix}</span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={(e) => onChange(name, step < 1 ? parseFloat(e.target.value) : parseInt(e.target.value))}
        className="w-full h-1.5 rounded-full outline-none cursor-pointer"
        style={{ accentColor: '#0071e3' }}
      />
      <div className="flex justify-between text-xs mt-1" style={{ color: '#aeaeb2' }}>
        <span>{prefix}{min}{suffix}</span>
        <span>{prefix}{max}{suffix}</span>
      </div>
    </div>
  );
}

function ToggleField({ label, name, value, onChange, trueLabel = 'Yes', falseLabel = 'No' }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: '#86868b' }}>{label}</label>
      <div className="flex rounded-xl overflow-hidden" style={{ border: '1px solid #e5e5ea' }}>
        {[{ v: 0, l: falseLabel }, { v: 1, l: trueLabel }].map(({ v, l }) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(name, v)}
            className="flex-1 py-2.5 text-sm font-medium transition-all"
            style={{
              background: value === v ? '#0071e3' : '#ffffff',
              color: value === v ? '#ffffff' : '#86868b',
            }}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

function SelectField({ name, value, onChange, options }) {
  return (
    <select
      className="form-input"
      value={value}
      onChange={(e) => onChange(name, e.target.value)}
    >
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export default function PredictionForm({ onPredict, loading }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL);
  const [selectedModel, setSelectedModel] = useState('Random Forest');

  const update = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === 'tenure' || name === 'monthly_charges') {
      const t = name === 'tenure' ? value : form.tenure;
      const m = name === 'monthly_charges' ? value : form.monthly_charges;
      setForm((prev) => ({ ...prev, [name]: value, total_charges: Math.round(t * m) }));
    }
  };

  const handleSubmit = () => {
    onPredict(form, selectedModel);
  };

  const steps = [
    // Step 0: Demographics
    <div key={0} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <ToggleField label="Gender" name="gender" value={form.gender} onChange={update} trueLabel="Male" falseLabel="Female" />
      <ToggleField label="Senior Citizen" name="senior_citizen" value={form.senior_citizen} onChange={update} />
      <ToggleField label="Has Partner" name="partner" value={form.partner} onChange={update} />
      <ToggleField label="Has Dependents" name="dependents" value={form.dependents} onChange={update} />
      <div className="sm:col-span-2">
        <SliderField label="Tenure (months)" name="tenure" min={1} max={72} value={form.tenure} onChange={update} suffix=" mo" />
      </div>
    </div>,

    // Step 1: Services
    <div key={1} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <FormField label="Internet Service">
        <SelectField name="internet_service" value={form.internet_service} onChange={update}
          options={['Fiber optic', 'DSL', 'No']} />
      </FormField>
      <FormField label="Tech Support">
        <SelectField name="tech_support" value={form.tech_support} onChange={update}
          options={['Yes', 'No', 'No internet service']} />
      </FormField>
      <FormField label="Online Security">
        <SelectField name="online_security" value={form.online_security} onChange={update}
          options={['Yes', 'No', 'No internet service']} />
      </FormField>
      <FormField label="Multiple Lines">
        <SelectField name="multiple_lines" value={form.multiple_lines} onChange={update}
          options={['Yes', 'No', 'No phone service']} />
      </FormField>
      <ToggleField label="Phone Service" name="phone_service" value={form.phone_service} onChange={update} />
      <ToggleField label="Paperless Billing" name="paperless_billing" value={form.paperless_billing} onChange={update} />
    </div>,

    // Step 2: Billing
    <div key={2} className="space-y-4">
      <SliderField label="Monthly Charges" name="monthly_charges" min={18} max={120} step={0.5}
        value={form.monthly_charges} onChange={update} prefix="$" />
      <FormField label="Contract Type">
        <SelectField name="contract" value={form.contract} onChange={update}
          options={['Month-to-month', 'One year', 'Two year']} />
      </FormField>
      <FormField label="Payment Method">
        <SelectField name="payment_method" value={form.payment_method} onChange={update}
          options={['Electronic check', 'Mailed check', 'Bank transfer (automatic)', 'Credit card (automatic)']} />
      </FormField>
      <div
        className="flex items-center justify-between px-4 py-3 rounded-xl"
        style={{ background: '#f5f5f7', border: '1px solid #e5e5ea' }}
      >
        <span className="text-sm" style={{ color: '#86868b' }}>Estimated Total Charges</span>
        <span className="text-lg font-bold" style={{ color: '#1d1d1f' }}>${form.total_charges.toLocaleString()}</span>
      </div>
    </div>,

    // Step 3: Model Selection
    <div key={3} className="space-y-4">
      <p className="text-sm" style={{ color: '#86868b' }}>Choose the ML model to run the prediction with:</p>
      <div className="space-y-2">
        {MODELS.map((m) => (
          <motion.button
            key={m}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            type="button"
            onClick={() => setSelectedModel(m)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all text-left"
            style={{
              background: selectedModel === m ? 'rgba(0,113,227,0.06)' : '#ffffff',
              border: `1px solid ${selectedModel === m ? '#0071e3' : '#e5e5ea'}`,
            }}
          >
            <span className="text-sm font-medium" style={{ color: selectedModel === m ? '#0071e3' : '#1d1d1f' }}>{m}</span>
            {selectedModel === m && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: '#0071e3' }}
              >
                <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                  <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.div>
            )}
          </motion.button>
        ))}
      </div>
    </div>,
  ];

  return (
    <div className="glass-card p-6">
      {/* Step Progress */}
      <div className="flex items-center gap-2 mb-6">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center gap-2 flex-1">
            <button
              onClick={() => setStep(i)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all"
              style={{
                background: i <= step ? '#0071e3' : '#e5e5ea',
                color: i <= step ? '#ffffff' : '#86868b',
                boxShadow: i === step ? '0 0 0 3px rgba(0,113,227,0.15)' : 'none',
              }}
            >
              {i < step ? '✓' : i + 1}
            </button>
            {i < STEPS.length - 1 && (
              <div className="h-px flex-1" style={{ background: i < step ? '#0071e3' : '#e5e5ea' }} />
            )}
          </div>
        ))}
      </div>

      {/* Step Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-0.5">
          {(() => { const Icon = STEPS[step].icon; return <Icon size={16} style={{ color: '#0071e3' }} />; })()}
          <h3 className="font-semibold" style={{ color: '#1d1d1f' }}>{STEPS[step].title}</h3>
        </div>
        <p className="text-sm ml-6" style={{ color: '#86868b' }}>{STEPS[step].subtitle}</p>
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -15 }}
          transition={{ duration: 0.2 }}
        >
          {steps[step]}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex gap-3 mt-6">
        {step > 0 && (
          <button className="btn-secondary flex items-center gap-2" onClick={() => setStep(step - 1)}>
            <ChevronLeft size={16} /> Back
          </button>
        )}
        {step < STEPS.length - 1 ? (
          <button className="btn-primary flex items-center gap-2 ml-auto" onClick={() => setStep(step + 1)}>
            Next <ChevronRight size={16} />
          </button>
        ) : (
          <motion.button
            whileTap={{ scale: 0.97 }}
            className="btn-primary ml-auto flex items-center gap-2 px-6"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-4 h-4 border-2 rounded-full"
                  style={{ borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#ffffff' }}
                />
                <span>Predicting...</span>
              </>
            ) : (
              <>
                <Brain size={16} />
                <span>Predict Churn</span>
              </>
            )}
          </motion.button>
        )}
      </div>
    </div>
  );
}
