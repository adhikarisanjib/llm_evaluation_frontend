import { useEffect, useState } from 'react';
import { BrainCircuit, Plus, RefreshCw, ServerCog } from 'lucide-react';
import { api } from '../api/client';
import { Badge, Card, EmptyState, ErrorState, Loading, Modal, PageHeader } from '../components/Ui';

const initialForm = { name: '', display_name: '', adapter_type: 'ollama', base_url: 'http://localhost:11434', api_key_env: '', metadata_json: {}, is_enabled: true };

export default function ModelsPage() {
  const [models, setModels] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [notice, setNotice] = useState('');

  async function load() {
    try { setModels(await api.models()); setError(null); } catch (e) { setError(e); }
  }
  useEffect(() => { load(); }, []);

  async function sync() {
    setBusy(true); setNotice('');
    try {
      const synced = await api.syncOllama();
      setNotice(`Synced ${synced.length} installed Ollama model${synced.length === 1 ? '' : 's'}.`);
      await load();
    } catch (e) { setError(e); } finally { setBusy(false); }
  }

  async function create(e) {
    e.preventDefault(); setBusy(true);
    try {
      await api.createModel({ ...form, api_key_env: form.api_key_env || null });
      setModal(false); setForm(initialForm); await load();
    } catch (e) { setError(e); } finally { setBusy(false); }
  }

  if (error && !models) return <ErrorState error={error} onRetry={load} />;
  if (!models) return <Loading label="Loading models" />;

  return (
    <>
      <PageHeader eyebrow="Configuration" title="Models" description="Manage local Ollama models and API-backed models without changing the evaluation engine." actions={<><button className="btn btn-secondary" onClick={sync} disabled={busy}><RefreshCw size={17} className={busy ? 'spin' : ''}/> Sync Ollama</button><button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={17}/> Add model</button></>} />
      {notice && <div className="notice success-notice">{notice}</div>}
      {error && <div className="notice danger-notice">{error.message}</div>}

      {models.length ? <div className="model-grid">{models.map((model) => (
        <Card key={model.id} className="model-card">
          <div className="model-icon"><BrainCircuit size={23}/></div>
          <div className="model-main"><div className="model-title-row"><h3>{model.display_name || model.name}</h3><Badge tone={model.is_enabled ? 'success' : 'neutral'}>{model.is_enabled ? 'Enabled' : 'Disabled'}</Badge></div><code>{model.name}</code><div className="model-meta"><span><ServerCog size={14}/> {model.adapter_type}</span><span className="truncate">{model.base_url}</span></div></div>
        </Card>
      ))}</div> : <Card><EmptyState icon={<BrainCircuit />} title="No models yet" description="Sync your installed Ollama models or add an API model." action={<button className="btn btn-primary" onClick={sync}>Sync Ollama</button>} /></Card>}

      <Modal open={modal} onClose={() => setModal(false)} title="Add model" footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" form="model-form" disabled={busy}>Save model</button></>}>
        <form id="model-form" className="form-grid" onSubmit={create}>
          <label><span>Model name</span><input required value={form.name} onChange={(e) => setForm({...form, name:e.target.value})} placeholder="gpt-4o-mini" /></label>
          <label><span>Display name</span><input required value={form.display_name} onChange={(e) => setForm({...form, display_name:e.target.value})} placeholder="GPT-4o mini" /></label>
          <label><span>Adapter type</span><select value={form.adapter_type} onChange={(e) => setForm({...form, adapter_type:e.target.value})}><option value="ollama">ollama</option><option value="openai">openai</option></select></label>
          <label><span>Base URL</span><input required value={form.base_url} onChange={(e) => setForm({...form, base_url:e.target.value})} /></label>
          <label className="span-2"><span>API key environment variable <small>optional</small></span><input value={form.api_key_env} onChange={(e) => setForm({...form, api_key_env:e.target.value})} placeholder="OPENAI_API_KEY" /></label>
        </form>
      </Modal>
    </>
  );
}
