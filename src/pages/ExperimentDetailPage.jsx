import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Activity, CheckCircle2, Copy, Gauge, Play, RefreshCw, ShieldCheck, Timer, Wrench, Zap } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../api/client';
import MetricCard from '../components/MetricCard';
import { Badge, Card, ErrorState, Loading, Modal, PageHeader, StatusBadge } from '../components/Ui';
import { latency, number, pct, titleCase } from '../utils/format';

function normalizeMetric(key, metric, models) {
  const modelId = metric.model_id ?? Number(key);
  const model = models.find((m) => String(m.id) === String(modelId));
  return {
    ...metric,
    model_id: modelId,
    model_name: metric.model_name || model?.display_name || model?.name || `Model ${modelId}`,
    tests_total: metric.tests_total ?? null,
    tests_passed: metric.tests_passed ?? null,
    tests_failed: metric.tests_failed ?? null,
    regression_tests_passed: metric.regression_tests_passed ?? (
      metric.regression_tests_total != null && metric.regression_tests_failed != null
        ? metric.regression_tests_total - metric.regression_tests_failed : null
    ),
  };
}

export default function ExperimentDetailPage() {
  const { experimentId } = useParams(); const navigate = useNavigate();
  const [detail,setDetail]=useState(null),[runs,setRuns]=useState(null),[metrics,setMetrics]=useState(null),[error,setError]=useState(null),[busy,setBusy]=useState(''),[cloneOpen,setCloneOpen]=useState(false),[cloneForm,setCloneForm]=useState({name:'',attempts_per_task:''});

  async function load(){ try{const [d,r,m]=await Promise.all([api.experiment(experimentId),api.experimentRuns(experimentId),api.experimentMetrics(experimentId).catch(()=>({}))]);setDetail(d);setRuns(r);setMetrics(m);setCloneForm(f=>({...f,name:f.name||`${d.name} (repeat)`}));setError(null);}catch(e){setError(e)} }
  useEffect(()=>{load()},[experimentId]);

  async function action(kind){setBusy(kind);setError(null);try{if(kind==='run')await api.runExperiment(experimentId);if(kind==='retry')await api.retryFailed(experimentId);await load();}catch(e){setError(e)}finally{setBusy('')}}
  async function clone(e){e.preventDefault();setBusy('clone');try{const payload={name:cloneForm.name||null};if(cloneForm.attempts_per_task)payload.attempts_per_task=Number(cloneForm.attempts_per_task);const created=await api.cloneExperiment(experimentId,payload);setCloneOpen(false);navigate(`/experiments/${created.id}`);}catch(e){setError(e)}finally{setBusy('')}}

  const metricRows=useMemo(()=>metrics&&detail?Object.entries(metrics).map(([k,m])=>normalizeMetric(k,m,detail.models)):[],[metrics,detail]);
  const chartData=metricRows.map(m=>({name:m.model_name,pass1:m.pass_at_1==null?null:m.pass_at_1*100,pass5:m.pass_at_5==null?null:m.pass_at_5*100,test:m.test_case_pass_rate==null?null:m.test_case_pass_rate*100,bug:m.bug_fix_success_rate==null?null:m.bug_fix_success_rate*100}));
  const failedRuns=(runs||[]).filter(r=>r.status==='failed').length;

  if(error&&!detail)return <ErrorState error={error} onRetry={load}/>; if(!detail||!runs||!metrics)return <Loading label="Loading experiment"/>;

  return <>
    <PageHeader eyebrow={`Experiment #${detail.id}`} title={detail.name} description={`${detail.models.length} model${detail.models.length===1?'':'s'} · ${detail.tasks.length} task${detail.tasks.length===1?'':'s'} · ${detail.attempts_per_task} attempt${detail.attempts_per_task===1?'':'s'} per task`} actions={<><button className="btn btn-secondary" onClick={()=>setCloneOpen(true)}><Copy size={17}/> Clone</button>{failedRuns>0&&<button className="btn btn-secondary" disabled={!!busy} onClick={()=>action('retry')}><RefreshCw size={17} className={busy==='retry'?'spin':''}/> Retry failed</button>}<button className="btn btn-primary" disabled={!!busy} onClick={()=>action('run')}><Play size={17}/> {busy==='run'?'Running…':'Run / resume'}</button></>}/>
    {error&&<div className="notice danger-notice">{error.message}</div>}

    <Card className="experiment-summary"><div><span>Status</span><StatusBadge status={detail.status}/></div><div><span>Temperature</span><strong>{detail.temperature}</strong></div><div><span>Top P</span><strong>{detail.top_p}</strong></div><div><span>Max tokens</span><strong>{detail.max_tokens}</strong></div><div><span>Recorded runs</span><strong>{runs.length}</strong></div></Card>

    {metricRows.map((m)=><section key={m.model_id} className="model-metrics-section">
      <div className="model-metrics-heading"><div><span className="eyebrow">Model #{m.model_id}</span><h2>{m.model_name}</h2></div><Badge tone="info">{m.runs ?? 0} runs</Badge></div>
      <div className="metric-grid metric-grid-4">
        <MetricCard label="Pass@1" value={pct(m.pass_at_1)} hint="Complete solution success" icon={CheckCircle2} tone="accent"/>
        <MetricCard label="Pass@5" value={pct(m.pass_at_5)} hint={m.pass_at_5==null?'Requires ≥5 attempts/task':'At least one success in 5'} icon={Activity}/>
        <MetricCard label="Test-case pass rate" value={pct(m.test_case_pass_rate)} hint={m.tests_total!=null?`${m.tests_passed ?? '—'} / ${m.tests_total} normal tests passed`:'Across normal task tests'} icon={Gauge}/>
        <MetricCard label="Bug-fix success" value={pct(m.bug_fix_success_rate)} hint={m.debugging_runs!=null?`${m.bug_fix_successes ?? 0} / ${m.debugging_runs} debugging runs`:'Debugging runs only'} icon={Wrench}/>
        <MetricCard label="Regression rate" value={pct(m.regression_rate)} hint="Lower is better" icon={ShieldCheck}/>
        <MetricCard label="Regression test pass" value={pct(m.regression_test_pass_rate)} hint={m.regression_tests_total!=null?`${m.regression_tests_passed ?? '—'} / ${m.regression_tests_total} passed`:'Preserved existing behaviour'} icon={CheckCircle2}/>
        <MetricCard label="Average latency" value={latency(m.average_latency_ms)} hint="Mean model response time" icon={Timer}/>
        <MetricCard label="Throughput" value={`${number(m.average_tokens_per_second)} tok/s`} hint="Average generation speed" icon={Zap}/>
      </div>
    </section>)}

    {metricRows.length>1&&<Card className="chart-card"><div className="section-heading"><div><h2>Model comparison</h2><p>Correctness metrics by model</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{top:10,right:10,left:-12,bottom:5}}><CartesianGrid vertical={false} stroke="rgba(148,163,184,.12)"/><XAxis dataKey="name" tick={{fill:'#94a3b8',fontSize:12}} axisLine={false} tickLine={false}/><YAxis domain={[0,100]} tick={{fill:'#94a3b8',fontSize:12}} axisLine={false} tickLine={false}/><Tooltip contentStyle={{background:'#0f1b2d',border:'1px solid #22324a',borderRadius:12}}/><Legend/><Bar dataKey="pass1" name="Pass@1 %" fill="#7c8cff" radius={[5,5,0,0]}/><Bar dataKey="pass5" name="Pass@5 %" fill="#a78bfa" radius={[5,5,0,0]}/><Bar dataKey="test" name="Test pass %" fill="#38bdf8" radius={[5,5,0,0]}/><Bar dataKey="bug" name="Bug fix %" fill="#34d399" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div></Card>}

    <Card padding={false}><div className="section-heading card-section-pad"><div><h2>Runs</h2><p>Every model response is preserved for auditing and manual verification.</p></div></div><div className="table-scroll"><table><thead><tr><th>Run</th><th>Model</th><th>Task</th><th>Attempt</th><th>Status</th><th>Tests</th><th>Latency</th><th>Tok/s</th><th></th></tr></thead><tbody>{runs.map(run=>{const model=detail.models.find(m=>m.id===run.model_id),task=detail.tasks.find(t=>t.id===run.task_id);return <tr key={run.id}><td className="muted">#{run.id}</td><td><div className="primary-cell">{model?.display_name||model?.name||`Model ${run.model_id}`}</div></td><td><div className="primary-cell">{task?.title||`Task ${run.task_id}`}</div><div className="secondary-cell">{task?titleCase(task.task_type):''}</div></td><td>{run.attempt_number}</td><td><StatusBadge status={run.status}/></td><td>{run.tests_passed}/{run.tests_total}</td><td>{latency(run.latency_ms)}</td><td>{number(run.tokens_per_second)}</td><td className="align-right"><Link className="btn btn-ghost btn-sm" to={`/runs/${run.id}`}>Inspect</Link></td></tr>})}{!runs.length&&<tr><td colSpan="9" className="table-empty">No runs yet. Choose “Run / resume” to start the experiment.</td></tr>}</tbody></table></div></Card>

    <Modal open={cloneOpen} onClose={()=>setCloneOpen(false)} title="Clone experiment" footer={<><button className="btn btn-secondary" onClick={()=>setCloneOpen(false)}>Cancel</button><button className="btn btn-primary" form="clone-form" disabled={busy==='clone'}>Create fresh experiment</button></>}><form id="clone-form" className="form-grid" onSubmit={clone}><label className="span-2"><span>Name</span><input value={cloneForm.name} onChange={e=>setCloneForm({...cloneForm,name:e.target.value})}/></label><label className="span-2"><span>Attempts per task <small>leave blank to keep {detail.attempts_per_task}</small></span><input type="number" min="1" max="100" value={cloneForm.attempts_per_task} onChange={e=>setCloneForm({...cloneForm,attempts_per_task:e.target.value})}/></label></form></Modal>
  </>
}
