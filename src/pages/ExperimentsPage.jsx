import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FlaskConical, Plus } from 'lucide-react';
import { api } from '../api/client';
import { Badge, Card, EmptyState, ErrorState, Loading, Modal, PageHeader, StatusBadge } from '../components/Ui';

export default function ExperimentsPage(){
  const [experiments,setExperiments]=useState(null),[models,setModels]=useState([]),[tasks,setTasks]=useState([]),[error,setError]=useState(null),[modal,setModal]=useState(false),[busy,setBusy]=useState(false);
  const [form,setForm]=useState({name:'',model_ids:[],task_ids:[],attempts_per_task:1,temperature:0.2,top_p:0.95,max_tokens:1024}); const navigate=useNavigate();
  async function load(){try{const [e,m,t]=await Promise.all([api.experiments(),api.models(),api.tasks()]);setExperiments(e);setModels(m);setTasks(t);setError(null);}catch(err){setError(err)}}
  useEffect(()=>{load()},[]);
  function toggle(key,id){setForm(f=>({...f,[key]:f[key].includes(id)?f[key].filter(x=>x!==id):[...f[key],id]}))}
  async function create(e){e.preventDefault();if(!form.model_ids.length||!form.task_ids.length)return;setBusy(true);try{const exp=await api.createExperiment(form);setModal(false);navigate(`/experiments/${exp.id}`);}catch(err){setError(err)}finally{setBusy(false)}}
  const generationCount=useMemo(()=>tasks.filter(t=>t.task_type==='code_generation').length,[tasks]);
  if(error&&!experiments)return <ErrorState error={error} onRetry={load}/>; if(!experiments)return <Loading label="Loading experiments"/>;
  return <>
   <PageHeader eyebrow="Research runs" title="Experiments" description="Freeze a model/task configuration, run independent attempts, and preserve every generated response for reproducible analysis." actions={<button className="btn btn-primary" onClick={()=>setModal(true)}><Plus size={17}/> New experiment</button>}/>
   {error&&<div className="notice danger-notice">{error.message}</div>}
   {experiments.length?<div className="experiment-grid">{experiments.map(exp=><Link className="experiment-card" key={exp.id} to={`/experiments/${exp.id}`}><div className="experiment-card-top"><div className="experiment-number">#{exp.id}</div><StatusBadge status={exp.status}/></div><h3>{exp.name}</h3><div className="experiment-stats"><div><span>Attempts</span><strong>{exp.attempts_per_task}</strong></div><div><span>Temp.</span><strong>{exp.temperature}</strong></div><div><span>Max tokens</span><strong>{exp.max_tokens}</strong></div></div></Link>)}</div>:<Card><EmptyState icon={<FlaskConical/>} title="No experiments yet" description="Create your first comparison by selecting models, tasks and attempts per task." action={<button className="btn btn-primary" onClick={()=>setModal(true)}>Create experiment</button>}/></Card>}
   <Modal open={modal} onClose={()=>setModal(false)} title="Create experiment" size="lg" footer={<><button className="btn btn-secondary" onClick={()=>setModal(false)}>Cancel</button><button className="btn btn-primary" form="experiment-form" disabled={busy||!form.model_ids.length||!form.task_ids.length}>Create experiment</button></>}>
    <form id="experiment-form" onSubmit={create} className="stack-gap">
      <div className="form-grid"><label className="span-2"><span>Experiment name</span><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Final coding benchmark"/></label><label><span>Attempts per task</span><input type="number" min="1" max="100" value={form.attempts_per_task} onChange={e=>setForm({...form,attempts_per_task:Number(e.target.value)})}/><small>Use ≥5 for Pass@5; 10 is recommended.</small></label><label><span>Max output tokens</span><input type="number" min="1" value={form.max_tokens} onChange={e=>setForm({...form,max_tokens:Number(e.target.value)})}/></label><label><span>Temperature</span><input type="number" step="0.05" value={form.temperature} onChange={e=>setForm({...form,temperature:Number(e.target.value)})}/></label><label><span>Top P</span><input type="number" step="0.05" value={form.top_p} onChange={e=>setForm({...form,top_p:Number(e.target.value)})}/></label></div>
      <div><div className="field-title">Select models <Badge tone="info">{form.model_ids.length} selected</Badge></div><div className="selection-grid">{models.map(m=><button type="button" key={m.id} className={`selection-card ${form.model_ids.includes(m.id)?'selected':''}`} onClick={()=>toggle('model_ids',m.id)}><strong>{m.display_name||m.name}</strong><span>{m.adapter_type}</span></button>)}</div></div>
      <div><div className="field-title">Select tasks <Badge tone="info">{form.task_ids.length} selected</Badge></div><div className="selection-list">{tasks.map(t=><label key={t.id} className="check-row"><input type="checkbox" checked={form.task_ids.includes(t.id)} onChange={()=>toggle('task_ids',t.id)}/><div><strong>{t.title}</strong><span>{t.task_type} · {t.difficulty||'unrated'} · {t.tests.length} tests</span></div></label>)}</div>{!tasks.length&&<div className="notice">Import tasks first.</div>}</div>
    </form>
   </Modal>
  </>
}
