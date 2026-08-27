const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');

function errorMessage(payload, fallback) {
  if (!payload) return fallback;
  if (typeof payload === 'string') return payload;
  if (typeof payload.detail === 'string') return payload.detail;
  if (payload.detail?.message) return payload.detail.message;
  if (Array.isArray(payload.detail)) {
    return payload.detail.map((item) => item.msg || JSON.stringify(item)).join(', ');
  }
  if (payload.message) return payload.message;
  return fallback;
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const type = response.headers.get('content-type') || '';
  const payload = type.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const error = new Error(errorMessage(payload, `${response.status} ${response.statusText}`));
    error.status = response.status;
    error.payload = payload;
    throw error;
  }
  return payload;
}

export const api = {
  health: () => request('/health'),

  models: () => request('/models'),
  createModel: (payload) => request('/models', { method: 'POST', body: JSON.stringify(payload) }),
  syncOllama: (baseUrl) => request(`/models/sync-ollama${baseUrl ? `?base_url=${encodeURIComponent(baseUrl)}` : ''}`, { method: 'POST' }),

  tasks: () => request('/tasks'),
  task: (id) => request(`/tasks/${id}`),
  createTask: (payload) => request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  uploadTasks: (file) => {
    const form = new FormData();
    form.append('file', file);
    return request('/tasks/upload-excel', { method: 'POST', body: form });
  },
  taskTemplateUrl: `${API_BASE}/tasks/excel-template`,

  experiments: () => request('/experiments'),
  experiment: (id) => request(`/experiments/${id}`),
  createExperiment: (payload) => request('/experiments', { method: 'POST', body: JSON.stringify(payload) }),
  cloneExperiment: (id, payload = {}) => request(`/experiments/${id}/clone`, { method: 'POST', body: JSON.stringify(payload) }),
  runExperiment: (id) => request(`/experiments/${id}/run`, { method: 'POST' }),
  retryFailed: (id) => request(`/experiments/${id}/retry-failed`, { method: 'POST' }),
  experimentRuns: (id) => request(`/experiments/${id}/runs`),
  experimentMetrics: (id) => request(`/experiments/${id}/metrics`),

  run: (id) => request(`/runs/${id}`),
};

export { API_BASE };
