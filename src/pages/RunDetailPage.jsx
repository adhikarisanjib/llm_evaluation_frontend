import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Braces, CheckCircle2, Clipboard, FileCode2, MessageSquareText, TerminalSquare, XCircle } from 'lucide-react';
import { api } from '../api/client';
import { Badge, Card, ErrorState, Loading, PageHeader, StatusBadge, TestIcon } from '../components/Ui';
import { latency, number } from '../utils/format';

function CodePanel({title,subtitle,code,icon:Icon}){
 const [copied,setCopied]=useState(false); async function copy(){await navigator.clipboard.writeText(code||'');setCopied(true);setTimeout(()=>setCopied(false),1200)}
 return <Card className="code-panel"><div className="code-panel-head"><div><span className="code-panel-title">{Icon&&<Icon size={17}/>} {title}</span>{subtitle&&<small>{subtitle}</small>}</div><button className="btn btn-ghost btn-sm" onClick={copy} disabled={!code}><Clipboard size={15}/> {copied?'Copied':'Copy'}</button></div><pre><code>{code||'No content recorded.'}</code></pre></Card>
}

export default function RunDetailPage(){
 const {runId}=useParams();const [run,setRun]=useState(null),[exp,setExp]=useState(null),[error,setError]=useState(null);
 async function load(){try{const r=await api.run(runId);const e=await api.experiment(r.experiment_id);setRun(r);setExp(e);setError(null)}catch(err){setError(err)}}useEffect(()=>{load()},[runId]);
 if(error)return <ErrorState error={error} onRetry={load}/>;if(!run||!exp)return <Loading label="Loading run audit"/>;
 const model=exp.models.find(m=>m.id===run.model_id),task=exp.tasks.find(t=>t.id===run.task_id);
 return <>
  <PageHeader eyebrow={`Run #${run.id} · Experiment #${run.experiment_id}`} title={`${model?.display_name||model?.name||`Model ${run.model_id}`} — ${task?.title||`Task ${run.task_id}`}`} description={`Attempt ${run.attempt_number}. This page shows exactly what was sent, returned, extracted and tested.`} actions={<Link className="btn btn-secondary" to={`/experiments/${run.experiment_id}`}>← Back to experiment</Link>}/>
  <div className="audit-strip"><div><span>Status</span><StatusBadge status={run.status}/></div><div><span>Tests</span><strong>{run.tests_passed}/{run.tests_total}</strong></div><div><span>Latency</span><strong>{latency(run.latency_ms)}</strong></div><div><span>Throughput</span><strong>{number(run.tokens_per_second)} tok/s</strong></div><div><span>Tokens</span><strong>{run.input_tokens??'—'} in / {run.output_tokens??'—'} out</strong></div></div>
  {run.error&&<div className="notice danger-notice"><strong>Run error:</strong> {run.error}</div>}
  <div className="audit-grid"><CodePanel title="Prompt sent to model" subtitle="Exact evaluation prompt" code={run.prompt} icon={MessageSquareText}/><CodePanel title="Raw model response" subtitle="Unmodified provider response content" code={run.raw_response} icon={TerminalSquare}/><CodePanel title="Extracted executable code" subtitle="This is the code that entered the sandbox" code={run.extracted_code} icon={FileCode2}/></div>
  <Card padding={false}><div className="section-heading card-section-pad"><div><h2>Test execution</h2><p>Use these records to manually verify how each assertion was evaluated.</p></div><Badge tone={run.all_tests_passed?'success':'danger'}>{run.all_tests_passed?'All passed':'Some failed'}</Badge></div><div className="test-list">{run.test_results.map(test=><div className="test-row" key={test.id}><TestIcon passed={test.passed}/><div className="test-content"><div className="test-meta"><Badge tone={test.test_group==='regression_tests'?'warning':'info'}>{test.test_group==='regression_tests'?'Regression':'Task test'}</Badge><span>#{test.test_index+1}</span>{test.duration_ms!=null&&<span>{number(test.duration_ms,4)} ms</span>}</div><code>{test.test_code}</code>{test.error&&<pre className="test-error">{test.error}</pre>}</div></div>)}{!run.test_results.length&&<div className="table-empty">No test results stored for this run.</div>}</div></Card>
 </>
}
