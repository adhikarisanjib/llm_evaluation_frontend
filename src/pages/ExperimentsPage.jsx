import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FlaskConical, Plus } from 'lucide-react';
import { api } from '../api/client';
import { Badge, Card, EmptyState, ErrorState, Loading, Modal, PageHeader, StatusBadge } from '../components/Ui';
import {
  buttonClass,
  cx,
  fieldLabelClass,
  fieldLabelTextClass,
  fieldSmallClass,
  inputClass,
  noticeClass,
} from '../styles/tailwind';

export default function ExperimentsPage() {
  const [experiments, setExperiments] = useState(null);
  const [models, setModels] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', model_ids: [], task_ids: [], attempts_per_task: 1, temperature: 0.2, top_p: 0.95, max_tokens: 1024 });
  const navigate = useNavigate();

  async function load() {
    try {
      const [e, m, t] = await Promise.all([api.experiments(), api.models(), api.tasks()]);
      setExperiments(e); setModels(m); setTasks(t); setError(null);
    } catch (err) { setError(err); }
  }
  useEffect(() => { load(); }, []);

  function toggle(key, id) {
    setForm((f) => ({ ...f, [key]: f[key].includes(id) ? f[key].filter((x) => x !== id) : [...f[key], id] }));
  }

  async function create(e) {
    e.preventDefault();
    if (!form.model_ids.length || !form.task_ids.length) return;
    setBusy(true);
    try {
      const exp = await api.createExperiment(form);
      setModal(false);
      navigate(`/experiments/${exp.id}`);
    } catch (err) { setError(err); } finally { setBusy(false); }
  }


  if (error && !experiments) return <ErrorState error={error} onRetry={load} />;
  if (!experiments) return <Loading label="Loading experiments" />;

  return (
    <>
      <PageHeader
        eyebrow="Research runs"
        title="Experiments"
        description="Freeze a model/task configuration, run independent attempts, and preserve every generated response for reproducible analysis."
        actions={<button className={buttonClass('primary')} onClick={() => setModal(true)}><Plus size={17} /> New experiment</button>}
      />
      {error && <div className={noticeClass('danger')}>{error.message}</div>}

      {experiments.length ? (
        <div className="grid grid-cols-3 gap-[15px] max-[1180px]:grid-cols-2 max-[900px]:grid-cols-1">
          {experiments.map((exp) => (
            <Link
              className="block rounded-[16px] text-inherit no-underline border border-[#20314b] bg-[linear-gradient(145deg,#0d192a,#101d30)] p-[18px] [transition:.18s_ease] hover:-translate-y-0.5 hover:border-[#354a6c] hover:shadow-[0_18px_45px_rgba(0,0,0,.22)]"
              key={exp.id}
              to={`/experiments/${exp.id}`}
            >
              <div className="flex items-center justify-between">
                <div className="text-[10px] font-[750] text-[#8290ff]">#{exp.id}</div>
                <StatusBadge status={exp.status} />
              </div>
              <h3 className="mb-[18px] mt-[17px] text-[15px]">{exp.name}</h3>
              <div className="grid grid-cols-3 gap-2 border-t border-[rgba(148,163,184,.12)] pt-[13px] [&_div]:flex [&_div]:flex-col [&_div]:gap-1 [&_span]:text-[9px] [&_span]:text-[#8fa0b8] [&_strong]:text-[12px]">
                <div><span>Attempts</span><strong>{exp.attempts_per_task}</strong></div>
                <div><span>Temp.</span><strong>{exp.temperature}</strong></div>
                <div><span>Max tokens</span><strong>{exp.max_tokens}</strong></div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState icon={<FlaskConical />} title="No experiments yet" description="Create your first comparison by selecting models, tasks and attempts per task." action={<button className={buttonClass('primary')} onClick={() => setModal(true)}>Create experiment</button>} />
        </Card>
      )}

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        title="Create experiment"
        size="lg"
        footer={
          <>
            <button className={buttonClass('secondary')} onClick={() => setModal(false)}>Cancel</button>
            <button className={buttonClass('primary')} form="experiment-form" disabled={busy || !form.model_ids.length || !form.task_ids.length}>Create experiment</button>
          </>
        }
      >
        <form id="experiment-form" onSubmit={create} className="grid gap-[19px]">
          <div className="grid grid-cols-2 gap-[14px] max-[600px]:grid-cols-1">
            <label className={cx(fieldLabelClass, 'col-span-2 max-[600px]:col-span-1')}>
              <span className={fieldLabelTextClass}>Experiment name</span>
              <input className={inputClass} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Final coding benchmark" />
            </label>
            <label className={fieldLabelClass}>
              <span className={fieldLabelTextClass}>Attempts per task</span>
              <input className={inputClass} type="number" min="1" max="100" value={form.attempts_per_task} onChange={(e) => setForm({ ...form, attempts_per_task: Number(e.target.value) })} />
              <small className={fieldSmallClass}>Use ≥5 for Pass@5; 10 is recommended.</small>
            </label>
            <label className={fieldLabelClass}>
              <span className={fieldLabelTextClass}>Max output tokens</span>
              <input className={inputClass} type="number" min="1" value={form.max_tokens} onChange={(e) => setForm({ ...form, max_tokens: Number(e.target.value) })} />
            </label>
            <label className={fieldLabelClass}>
              <span className={fieldLabelTextClass}>Temperature</span>
              <input className={inputClass} type="number" step="0.05" value={form.temperature} onChange={(e) => setForm({ ...form, temperature: Number(e.target.value) })} />
            </label>
            <label className={fieldLabelClass}>
              <span className={fieldLabelTextClass}>Top P</span>
              <input className={inputClass} type="number" step="0.05" value={form.top_p} onChange={(e) => setForm({ ...form, top_p: Number(e.target.value) })} />
            </label>
          </div>

          <div>
            <div className="mb-[9px] flex items-center gap-2 text-[10px] font-bold text-[#9cadc3]">Select models <Badge tone="info">{form.model_ids.length} selected</Badge></div>
            <div className="grid grid-cols-2 gap-2 max-[600px]:grid-cols-1">
              {models.map((m) => {
                const selected = form.model_ids.includes(m.id);
                return (
                  <button
                    type="button"
                    key={m.id}
                    className={cx(
                      'flex cursor-pointer flex-col gap-1 rounded-[10px] border p-[11px] text-left text-inherit [transition:.18s_ease] [&_strong]:text-[11px] [&_span]:text-[9px] [&_span]:text-[#8fa0b8]',
                      selected
                        ? 'border-[#6676d9] bg-[rgba(124,140,255,.09)] shadow-[inset_0_0_0_1px_rgba(124,140,255,.18)]'
                        : 'border-[#20314b] bg-[#0c1727]',
                    )}
                    onClick={() => toggle('model_ids', m.id)}
                  >
                    <strong>{m.display_name || m.name}</strong>
                    <span>{m.adapter_type}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-[9px] flex items-center gap-2 text-[10px] font-bold text-[#9cadc3]">Select tasks <Badge tone="info">{form.task_ids.length} selected</Badge></div>
            <div className="max-h-[260px] overflow-auto rounded-[11px] border border-[#20314b]">
              {tasks.map((t) => (
                <label key={t.id} className="flex cursor-pointer flex-row items-start gap-[10px] border-b border-[rgba(148,163,184,.12)] px-3 py-[10px] last:border-b-0">
                  <input className="mt-[3px] h-auto w-auto rounded-[9px] border border-[#263852] bg-[#0a1525] px-[11px] py-[10px] text-[#dce7f5] outline-none focus:border-[#6677d9] focus:shadow-[0_0_0_3px_rgba(124,140,255,.09)]" type="checkbox" checked={form.task_ids.includes(t.id)} onChange={() => toggle('task_ids', t.id)} />
                  <div className="flex flex-col gap-[3px]"><strong className="text-[11px]">{t.title}</strong><span className="text-[9px] text-[#8fa0b8]">{t.task_type} · {t.difficulty || 'unrated'} · {t.tests.length} tests</span></div>
                </label>
              ))}
            </div>
            {!tasks.length && <div className={`${noticeClass()} mt-3`}>Import tasks first.</div>}
          </div>
        </form>
      </Modal>
    </>
  );
}
