import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrainCircuit, CheckCircle2, FlaskConical, Gauge, Rows3, Timer, Zap } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../api/client';
import { Card, ErrorState, Loading, PageHeader, StatusBadge } from '../components/Ui';
import MetricCard from '../components/MetricCard';
import { latency, number, pct } from '../utils/format';
import {
  buttonClass,
  sectionHeadingClass,
  tableClass,
  tableEmptyClass,
  tablePrimaryClass,
  textLinkClass,
} from '../styles/tailwind';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  async function load() {
    setError(null);
    try {
      const [models, tasks, experiments] = await Promise.all([api.models(), api.tasks(), api.experiments()]);
      let latestDetail = null;
      let latestMetrics = null;
      if (experiments.length) {
        const latestId = experiments[0].id;
        [latestDetail, latestMetrics] = await Promise.all([
          api.experiment(latestId),
          api.experimentMetrics(latestId).catch(() => ({})),
        ]);
      }
      setData({ models, tasks, experiments, latestDetail, latestMetrics });
    } catch (e) {
      setError(e);
    }
  }

  useEffect(() => { load(); }, []);

  const metricsRows = useMemo(() => {
    if (!data?.latestMetrics) return [];
    return Object.entries(data.latestMetrics).map(([key, m]) => {
      const fallback = data.latestDetail?.models?.find((model) => String(model.id) === String(m.model_id ?? key));
      return {
        name: m.model_name || fallback?.display_name || fallback?.name || `Model ${key}`,
        pass1: m.pass_at_1 == null ? null : m.pass_at_1 * 100,
        pass5: m.pass_at_5 == null ? null : m.pass_at_5 * 100,
        testRate: m.test_case_pass_rate == null ? null : m.test_case_pass_rate * 100,
        bugRate: m.bug_fix_success_rate == null ? null : m.bug_fix_success_rate * 100,
      };
    });
  }, [data]);

  if (error) return <ErrorState error={error} onRetry={load} />;
  if (!data) return <Loading label="Loading evaluation workspace" />;

  const latestMetric = Object.values(data.latestMetrics || {})[0];

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="LLM coding evaluation dashboard"
        description="Track your coding benchmarks, experiments, correctness metrics and model performance from one place."
        actions={<Link className={buttonClass('primary')} to="/experiments">New experiment</Link>}
      />

      <div className="mb-6 grid grid-cols-4 gap-[14px] max-[1180px]:grid-cols-2 max-[600px]:grid-cols-1">
        <MetricCard label="Models" value={data.models.length} hint={`${data.models.filter((m) => m.is_enabled).length} enabled`} icon={BrainCircuit} />
        <MetricCard label="Tasks" value={data.tasks.length} hint={`${data.tasks.filter((t) => t.task_type === 'debugging').length} debugging`} icon={Rows3} />
        <MetricCard label="Experiments" value={data.experiments.length} hint={data.experiments[0] ? `Latest #${data.experiments[0].id}` : 'No experiments yet'} icon={FlaskConical} />
        <MetricCard label="Latest Pass@1" value={pct(latestMetric?.pass_at_1)} hint={latestMetric ? 'First model in latest experiment' : 'Run an experiment to calculate'} icon={CheckCircle2} tone="accent" />
      </div>

      <div className="mb-5 grid grid-cols-[minmax(0,2fr)_minmax(280px,.8fr)] gap-[18px] max-[900px]:grid-cols-1">
        <Card className="min-h-[360px]">
          <div className={sectionHeadingClass}>
            <div><h2>Latest experiment comparison</h2><p>{data.latestDetail?.name || 'No experiment data yet'}</p></div>
            {data.latestDetail && <Link className={textLinkClass} to={`/experiments/${data.latestDetail.id}`}>Open experiment →</Link>}
          </div>
          {metricsRows.length ? (
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metricsRows} margin={{ top: 10, right: 10, left: -12, bottom: 5 }}>
                  <CartesianGrid vertical={false} stroke="rgba(148,163,184,.12)" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#0f1b2d', border: '1px solid #22324a', borderRadius: 12 }} />
                  <Legend />
                  <Bar dataKey="pass1" name="Pass@1 %" fill="#7c8cff" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="testRate" name="Test pass %" fill="#38bdf8" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="bugRate" name="Bug fix %" fill="#34d399" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="grid h-[250px] place-items-center rounded-[13px] border border-dashed border-[#20314b] text-[13px] text-[#8fa0b8]">
              Run an experiment to populate comparison metrics.
            </div>
          )}
        </Card>

        <Card>
          <div className={sectionHeadingClass}><div><h2>Latest performance</h2><p>Speed metrics from the latest result set</p></div></div>
          <div className="grid gap-[10px]">
            {[{ icon: Timer, label: 'Average latency', value: latency(latestMetric?.average_latency_ms) }, { icon: Zap, label: 'Tokens / second', value: number(latestMetric?.average_tokens_per_second) }, { icon: Gauge, label: 'Total runs', value: latestMetric?.runs ?? 0 }].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 rounded-[13px] border border-[#20314b] bg-[#0c1728] p-[14px] [&>svg]:text-[#8290ff]">
                <Icon size={19} />
                <div className="flex flex-col gap-[3px]"><span className="text-[10px] text-[#8fa0b8]">{label}</span><strong className="text-[15px]">{value}</strong></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card padding={false}>
        <div className={`${sectionHeadingClass} mb-0! px-5 pb-3 pt-[19px]`}>
          <div><h2>Recent experiments</h2><p>Your latest research runs and configurations</p></div>
          <Link className={textLinkClass} to="/experiments">View all →</Link>
        </div>
        <div className="overflow-auto">
          <table className={tableClass}>
            <thead><tr><th>Experiment</th><th>Status</th><th>Attempts/task</th><th>Temperature</th><th>Max tokens</th><th></th></tr></thead>
            <tbody>
              {data.experiments.slice(0, 6).map((exp) => (
                <tr key={exp.id}>
                  <td><div className={tablePrimaryClass}>#{exp.id} · {exp.name}</div></td>
                  <td><StatusBadge status={exp.status} /></td>
                  <td>{exp.attempts_per_task}</td><td>{exp.temperature}</td><td>{exp.max_tokens}</td>
                  <td className="text-right"><Link className={buttonClass('ghost', true)} to={`/experiments/${exp.id}`}>Open</Link></td>
                </tr>
              ))}
              {!data.experiments.length && <tr><td colSpan="6" className={tableEmptyClass}>No experiments created yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
