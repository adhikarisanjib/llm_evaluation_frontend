import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Clipboard, FileCode2, MessageSquareText, TerminalSquare } from 'lucide-react';
import { api } from '../api/client';
import { Badge, Card, ErrorState, Loading, PageHeader, StatusBadge, TestIcon } from '../components/Ui';
import { latency, number } from '../utils/format';
import {
  buttonClass,
  noticeClass,
  sectionHeadingClass,
  tableEmptyClass,
} from '../styles/tailwind';

function CodePanel({ title, subtitle, code, icon: Icon }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  }

  return (
    <Card padding={false} className="min-w-0 overflow-hidden">
      <div className="flex h-[58px] items-center justify-between border-b border-[#20314b] px-[13px] py-[11px]">
        <div className="flex min-w-0 flex-col gap-[3px]">
          <span className="flex items-center gap-1.5 text-[11px] font-bold">{Icon && <Icon size={17} />} {title}</span>
          {subtitle && <small className="text-[9px] text-[#8fa0b8]">{subtitle}</small>}
        </div>
        <button className={buttonClass('ghost', true)} onClick={copy} disabled={!code}><Clipboard size={15} /> {copied ? 'Copied' : 'Copy'}</button>
      </div>
      <pre className="m-0 h-[330px] overflow-auto whitespace-pre-wrap bg-[#07111f] p-[14px] font-mono text-[10px] leading-[1.65] text-[#bcd0e8] max-[1180px]:h-[250px]"><code>{code || 'No content recorded.'}</code></pre>
    </Card>
  );
}

export default function RunDetailPage() {
  const { runId } = useParams();
  const [run, setRun] = useState(null);
  const [exp, setExp] = useState(null);
  const [error, setError] = useState(null);

  async function load() {
    try {
      const r = await api.run(runId);
      const e = await api.experiment(r.experiment_id);
      setRun(r); setExp(e); setError(null);
    } catch (err) { setError(err); }
  }
  useEffect(() => { load(); }, [runId]);

  if (error) return <ErrorState error={error} onRetry={load} />;
  if (!run || !exp) return <Loading label="Loading run audit" />;

  const model = exp.models.find((m) => m.id === run.model_id);
  const task = exp.tasks.find((t) => t.id === run.task_id);

  return (
    <>
      <PageHeader
        eyebrow={`Run #${run.id} · Experiment #${run.experiment_id}`}
        title={`${model?.display_name || model?.name || `Model ${run.model_id}`} — ${task?.title || `Task ${run.task_id}`}`}
        description={`Attempt ${run.attempt_number}. This page shows exactly what was sent, returned, extracted and tested.`}
        actions={<Link className={buttonClass('secondary')} to={`/experiments/${run.experiment_id}`}>← Back to experiment</Link>}
      />

      <div className="mb-[18px] flex flex-wrap items-center gap-[22px] rounded-[14px] border border-[#20314b] bg-[#0c1727] px-[18px] py-[14px] max-[600px]:grid max-[600px]:grid-cols-2 [&>div]:flex [&>div]:items-center [&>div]:gap-[7px] [&_span]:text-[9px] [&_span]:text-[#8fa0b8] [&_strong]:text-[11px]">
        <div><span>Status</span><StatusBadge status={run.status} /></div>
        <div><span>Tests</span><strong>{run.tests_passed}/{run.tests_total}</strong></div>
        <div><span>Latency</span><strong>{latency(run.latency_ms)}</strong></div>
        <div><span>Throughput</span><strong>{number(run.tokens_per_second)} tok/s</strong></div>
        <div><span>Tokens</span><strong>{run.input_tokens ?? '—'} in / {run.output_tokens ?? '—'} out</strong></div>
      </div>

      {run.error && <div className={noticeClass('danger')}><strong>Run error:</strong> {run.error}</div>}

      <div className="mb-[19px] grid grid-cols-3 gap-[15px] max-[1180px]:grid-cols-1">
        <CodePanel title="Prompt sent to model" subtitle="Exact evaluation prompt" code={run.prompt} icon={MessageSquareText} />
        <CodePanel title="Raw model response" subtitle="Unmodified provider response content" code={run.raw_response} icon={TerminalSquare} />
        <CodePanel title="Extracted executable code" subtitle="This is the code that entered the sandbox" code={run.extracted_code} icon={FileCode2} />
      </div>

      <Card padding={false}>
        <div className={`${sectionHeadingClass} mb-0! px-5 pb-3 pt-[19px]`}>
          <div><h2>Test execution</h2><p>Use these records to manually verify how each assertion was evaluated.</p></div>
          <Badge tone={run.all_tests_passed ? 'success' : 'danger'}>{run.all_tests_passed ? 'All passed' : 'Some failed'}</Badge>
        </div>
        <div className="grid">
          {run.test_results.map((test) => (
            <div className="flex gap-[11px] border-t border-[rgba(148,163,184,.12)] px-[17px] py-[13px]" key={test.id}>
              <TestIcon passed={test.passed} />
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-center gap-2 text-[9px] text-[#8fa0b8]">
                  <Badge tone={test.test_group === 'regression_tests' ? 'warning' : 'info'}>{test.test_group === 'regression_tests' ? 'Regression' : 'Task test'}</Badge>
                  <span>#{test.test_index + 1}</span>
                  {test.duration_ms != null && <span>{number(test.duration_ms, 4)} ms</span>}
                </div>
                <code className="block whitespace-pre-wrap font-mono text-[10px] text-[#c6d3e4]">{test.test_code}</code>
                {test.error && <pre className="whitespace-pre-wrap rounded-lg border border-[rgba(251,113,133,.12)] bg-[rgba(251,113,133,.05)] p-[9px] font-mono text-[9px] text-[#ff9bad]">{test.error}</pre>}
              </div>
            </div>
          ))}
          {!run.test_results.length && <div className={tableEmptyClass}>No test results stored for this run.</div>}
        </div>
      </Card>
    </>
  );
}
