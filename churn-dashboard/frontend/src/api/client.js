// src/api/client.js — Centralized API calls to Flask backend

const BASE = '/api';

export async function fetchMetrics() {
  const res = await fetch(`${BASE}/metrics`);
  if (!res.ok) throw new Error('Failed to fetch metrics');
  return res.json();
}

export async function fetchFeatureImportance(model = 'Random Forest') {
  const res = await fetch(`${BASE}/feature-importance?model=${encodeURIComponent(model)}`);
  if (!res.ok) throw new Error('Failed to fetch feature importance');
  return res.json();
}

export async function predictChurn(customer, model = 'Random Forest') {
  const res = await fetch(`${BASE}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customer, model }),
  });
  if (!res.ok) throw new Error('Failed to predict churn');
  return res.json();
}

export async function fetchModels() {
  const res = await fetch(`${BASE}/models`);
  if (!res.ok) throw new Error('Failed to fetch models');
  return res.json();
}
