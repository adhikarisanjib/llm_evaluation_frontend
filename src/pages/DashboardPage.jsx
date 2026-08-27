import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BrainCircuit, CheckCircle2, FlaskConical, Gauge, Rows3, Timer, Zap } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../api/client';
import { Card, ErrorState, Loading, PageHeader, StatusBadge } from '../components/Ui';
import MetricCard from '../components/MetricCard';
import { latency, number, pct } from '../utils/format';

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
    } catch (e) { setError(e); }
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
        actions={<Link className="btn btn-primary" to="/experiments">New experiment</Link>}
      />

      <div className="metric-grid metric-grid-4">
        <MetricCard label="Models" value={data.models.length} hint={`${data.models.filter((m) => m.is_enabled).length} enabled`} icon={BrainCircuit} />
        <MetricCard label="Tasks" value={data.tasks.length} hint={`${data.tasks.filter((t) => t.task_type === 'debugging').length} debugging`} icon={Rows3} />
        <MetricCard label="Experiments" value={data.experiments.length} hint={data.experiments[0] ? `Latest #${data.experiments[0].id}` : 'No experiments yet'} icon={FlaskConical} />
        <MetricCard label="Latest Pass@1" value={pct(latestMetric?.pass_at_1)} hint={latestMetric ? 'First model in latest experiment' : 'Run an experiment to calculate'} icon={CheckCircle2} tone="accent" />
      </div>

      <div className="dashboard-grid">
        <Card className="chart-card">
          <div className="section-heading">
            <div><h2>Latest experiment comparison</h2><p>{data.latestDetail?.name || 'No experiment data yet'}</p></div>
            {data.latestDetail && <Link className="text-link" to={`/experiments/${data.latestDetail.id}`}>Open experiment →</Link>}
          </div>
          {metricsRows.length ? (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metricsRows} margin={{ top: 10, right: 10, left: -12, bottom: 5 }}>
                  <CartesianGrid vertical={false} stroke="rgba(148,163,184,.12)" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#0f1b2d', border: '1px solid #22324a', borderRadius: 12 }} />
                  <Legend />
                  <Bar dataKey="pass1" name="Pass@1 %" fill="#7c8cff" radius={[5,5,0,0]} />
                  <Bar dataKey="testRate" name="Test pass %" fill="#38bdf8" radius={[5,5,0,0]} />
                  <Bar dataKey="bugRate" name="Bug fix %" fill="#34d399" radius={[5,5,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <div className="chart-empty">Run an experiment to populate comparison metrics.</div>}
        </Card>

        <Card>
          <div className="section-heading"><div><h2>Latest performance</h2><p>Speed metrics from the latest result set</p></div></div>
          <div className="compact-metrics">
            <div className="compact-metric"><Timer size={19}/><div><span>Average latency</span><strong>{latency(latestMetric?.average_latency_ms)}</strong></div></div>
            <div className="compact-metric"><Zap size={19}/><div><span>Tokens / second</span><strong>{number(latestMetric?.average_tokens_per_second)}</strong></div></div>
            <div className="compact-metric"><Gauge size={19}/><div><span>Total runs</span><strong>{latestMetric?.runs ?? 0}</strong></div></div>
          </div>
        </Card>
      </div>

      <Card padding={false}>
        <div className="section-heading card-section-pad"><div><h2>Recent experiments</h2><p>Your latest research runs and configurations</p></div><Link className="text-link" to="/experiments">View all →</Link></div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Experiment</th><th>Status</th><th>Attempts/task</th><th>Temperature</th><th>Max tokens</th><th></th></tr></thead>
            <tbody>
              {data.experiments.slice(0, 6).map((exp) => (
                <tr key={exp.id}>
                  <td><div className="primary-cell">#{exp.id} · {exp.name}</div></td>
                  <td><StatusBadge status={exp.status} /></td>
                  <td>{exp.attempts_per_task}</td><td>{exp.temperature}</td><td>{exp.max_tokens}</td>
                  <td className="align-right"><Link className="btn btn-ghost btn-sm" to={`/experiments/${exp.id}`}>Open</Link></td>
                </tr>
              ))}
              {!data.experiments.length && <tr><td colSpan="6" className="table-empty">No experiments created yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
