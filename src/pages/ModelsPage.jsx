import { useEffect, useState } from 'react';
import { BrainCircuit, Plus, RefreshCw, ServerCog } from 'lucide-react';
import { api } from '../api/client';
import { Badge, Card, EmptyState, ErrorState, Loading, Modal, PageHeader } from '../components/Ui';
import {
  buttonClass,
  cx,
  fieldLabelClass,
  fieldLabelTextClass,
  fieldSmallClass,
  inputClass,
  noticeClass,
} from '../styles/tailwind';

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
      <PageHeader
        eyebrow="Configuration"
        title="Models"
        description="Manage local Ollama models and API-backed models without changing the evaluation engine."
        actions={
          <>
            <button className={buttonClass('secondary')} onClick={sync} disabled={busy}>
              <RefreshCw size={17} className={busy ? 'animate-spin' : ''} style={busy ? { animationDuration: '800ms' } : undefined} /> Sync Ollama
            </button>
            <button className={buttonClass('primary')} onClick={() => setModal(true)}><Plus size={17} /> Add model</button>
          </>
        }
      />
      {notice && <div className={noticeClass('success')}>{notice}</div>}
      {error && <div className={noticeClass('danger')}>{error.message}</div>}

      {models.length ? (
        <div className="grid grid-cols-3 gap-[15px] max-[1180px]:grid-cols-2 max-[900px]:grid-cols-1">
          {models.map((model) => (
            <Card key={model.id} className="flex items-start gap-[14px]">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[13px] border border-[rgba(124,140,255,.16)] bg-[linear-gradient(145deg,rgba(124,140,255,.18),rgba(124,140,255,.06))] text-[#97a2ff]">
                <BrainCircuit size={23} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2 [&_h3]:mb-[5px] [&_h3]:mt-px [&_h3]:text-[14px] [&_h3]:leading-[1.3]">
                  <h3>{model.display_name || model.name}</h3>
                  <Badge tone={model.is_enabled ? 'success' : 'neutral'}>{model.is_enabled ? 'Enabled' : 'Disabled'}</Badge>
                </div>
                <code className="font-mono text-[10px] text-[#8ca1be]">{model.name}</code>
                <div className="mt-[13px] flex items-center justify-between gap-[10px] text-[10px] text-[#8fa0b8] [&_span]:flex [&_span]:items-center [&_span]:gap-[5px]">
                  <span><ServerCog size={14} /> {model.adapter_type}</span>
                  <span className="truncate">{model.base_url}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState icon={<BrainCircuit />} title="No models yet" description="Sync your installed Ollama models or add an API model." action={<button className={buttonClass('primary')} onClick={sync}>Sync Ollama</button>} />
        </Card>
      )}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Add model"
        footer={
          <>
            <button className={buttonClass('secondary')} onClick={() => setModal(false)}>Cancel</button>
            <button className={buttonClass('primary')} form="model-form" disabled={busy}>Save model</button>
          </>
        }
      >
        <form id="model-form" className="grid grid-cols-2 gap-[14px] max-[600px]:grid-cols-1" onSubmit={create}>
          <label className={fieldLabelClass}><span className={fieldLabelTextClass}>Model name</span><input className={inputClass} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="gpt-4o-mini" /></label>
          <label className={fieldLabelClass}><span className={fieldLabelTextClass}>Display name</span><input className={inputClass} required value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value })} placeholder="GPT-4o mini" /></label>
          <label className={fieldLabelClass}><span className={fieldLabelTextClass}>Adapter type</span><select className={inputClass} value={form.adapter_type} onChange={(e) => setForm({ ...form, adapter_type: e.target.value })}><option value="ollama">ollama</option><option value="openai">openai</option></select></label>
          <label className={fieldLabelClass}><span className={fieldLabelTextClass}>Base URL</span><input className={inputClass} required value={form.base_url} onChange={(e) => setForm({ ...form, base_url: e.target.value })} /></label>
          <label className={cx(fieldLabelClass, 'col-span-2 max-[600px]:col-span-1')}><span className={fieldLabelTextClass}>API key environment variable <small className={fieldSmallClass}>optional</small></span><input className={inputClass} value={form.api_key_env} onChange={(e) => setForm({ ...form, api_key_env: e.target.value })} placeholder="OPENAI_API_KEY" /></label>
        </form>
      </Modal>
    </>
  );
}
