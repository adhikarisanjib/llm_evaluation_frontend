import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, Braces, Bug, Gauge, ShieldCheck, Timer, Zap } from 'lucide-react';
import { api } from '../api/client';
import ExperimentViewToggle from '../components/ExperimentViewToggle';
import { Badge, Card, ErrorState, Loading, PageHeader } from '../components/Ui';
import { cx, sectionHeadingClass } from '../styles/tailwind';
import { latency, number, pct } from '../utils/format';
import { useParams } from 'react-router-dom';

const chartTooltipStyle = {
  background: '#0f1b2d',
  border: '1px solid #22324a',
  borderRadius: 12,
  boxShadow: '0 18px 45px rgba(0,0,0,.28)',
};

const metricColors = {
  pass1: '#7c8cff',
  pass5: '#a78bfa',
  test: '#38bdf8',
  bug: '#34d399',
  regressionPass: '#34d399',
  regressionRate: '#fb7185',
  latency: '#f59e0b',
  throughput: '#22d3ee',
  code: '#7c8cff',
  debug: '#38bdf8',
};

function rate(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return null;
  return Number(value) * 100;
}

function seconds(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return null;
  return Number(value) / 1000;
}

function normalizeMetric(key, metric, models = []) {
  const modelId = metric.model_id ?? Number(key);
  const model = models.find((item) => String(item.id) === String(modelId));
  const regressionTotal = metric.regression_tests_total ?? null;
  const regressionFailed = metric.regression_tests_failed ?? null;

  return {
    ...metric,
    model_id: modelId,
    model_name: metric.model_name || model?.display_name || model?.name || `Model ${modelId}`,
    tests_total: metric.tests_total ?? metric.total_tests ?? null,
    tests_passed: metric.tests_passed ?? null,
    tests_failed: metric.tests_failed ?? null,
    regression_tests_passed: metric.regression_tests_passed ?? (
      regressionTotal != null && regressionFailed != null ? regressionTotal - regressionFailed : null
    ),
  };
}

function ChartCard({ title, description, children, className = '' }) {
  return (
    <Card className={cx('min-h-[390px]', className)}>
      <div className={sectionHeadingClass}>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      <div className="h-[310px]">{children}</div>
    </Card>
  );
}

function PercentageTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={chartTooltipStyle} className="min-w-[170px] px-3 py-[10px] text-[11px] text-[#dbe6f5]">
      <div className="mb-2 font-bold text-white">{label}</div>
      <div className="grid gap-1.5">
        {payload.map((item) => (
          <div key={item.dataKey} className="flex items-center justify-between gap-5">
            <span style={{ color: item.color }}>{item.name}</span>
            <strong>{item.value == null ? 'N/A' : `${Number(item.value).toFixed(1)}%`}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function NumericTooltip({ active, payload, label, suffix = '', digits = 2 }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={chartTooltipStyle} className="min-w-[170px] px-3 py-[10px] text-[11px] text-[#dbe6f5]">
      <div className="mb-2 font-bold text-white">{label}</div>
      <div className="grid gap-1.5">
        {payload.map((item) => (
          <div key={item.dataKey} className="flex items-center justify-between gap-5">
            <span style={{ color: item.color }}>{item.name}</span>
            <strong>{item.value == null ? 'N/A' : `${Number(item.value).toFixed(digits)}${suffix}`}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartFrame({ children, percentage = false, domain, yFormatter }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={children.data} margin={{ top: 8, right: 8, left: -8, bottom: 4 }}>
        <CartesianGrid vertical={false} stroke="rgba(148,163,184,.12)" />
        <XAxis
          dataKey="name"
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          interval={0}
          tickFormatter={(value) => String(value).length > 22 ? `${String(value).slice(0, 19)}…` : value}
        />
        <YAxis
          domain={domain}
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={yFormatter}
        />
        {percentage ? <Tooltip content={<PercentageTooltip />} /> : children.tooltip}
        <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
        {children.bars}
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function ExperimentGraphsPage() {
  const { experimentId } = useParams();
  const [detail, setDetail] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [error, setError] = useState(null);
  const [selectedModelId, setSelectedModelId] = useState(null);
  const [taskType, setTaskType] = useState('code_generation');

  async function load() {
    try {
      const [experiment, result] = await Promise.all([
        api.experiment(experimentId),
        api.experimentMetrics(experimentId),
      ]);
      setDetail(experiment);
      setMetrics(result);
      setError(null);
    } catch (err) {
      setError(err);
    }
  }

  useEffect(() => { load(); }, [experimentId]);

  const metricRows = useMemo(() => {
    if (!metrics || !detail) return [];
    return Object.entries(metrics).map(([key, metric]) => normalizeMetric(key, metric, detail.models));
  }, [metrics, detail]);

  useEffect(() => {
    if (!metricRows.length) return;
    setSelectedModelId((current) => (
      metricRows.some((metric) => String(metric.model_id) === String(current))
        ? current
        : metricRows[0].model_id
    ));
  }, [metricRows]);

  const selectedModel = metricRows.find((metric) => String(metric.model_id) === String(selectedModelId)) || metricRows[0];
  const selectedTaskMetrics = selectedModel?.[taskType] || null;

  const overallCorrectness = metricRows.map((metric) => ({
    name: metric.model_name,
    pass1: rate(metric.pass_at_1),
    pass5: rate(metric.pass_at_5),
    test: rate(metric.test_case_pass_rate),
    bug: rate(metric.bug_fix_success_rate),
  }));

  const overallReliability = metricRows.map((metric) => ({
    name: metric.model_name,
    regressionPass: rate(metric.regression_test_pass_rate),
    regressionRate: rate(metric.regression_rate),
  }));

  const overallPerformance = metricRows.map((metric) => ({
    name: metric.model_name,
    latency: seconds(metric.average_latency_ms),
    throughput: metric.average_tokens_per_second == null ? null : Number(metric.average_tokens_per_second),
  }));

  const runDistribution = metricRows.map((metric) => ({
    name: metric.model_name,
    code: metric.code_generation_runs ?? 0,
    debug: metric.debugging_runs ?? 0,
  }));

  const typeComparison = selectedModel ? [
    {
      name: 'Code generation',
      pass1: rate(selectedModel.code_generation?.pass_at_1),
      pass5: rate(selectedModel.code_generation?.pass_at_5),
      test: rate(selectedModel.code_generation?.test_case_pass_rate),
      bug: null,
      latency: seconds(selectedModel.code_generation?.average_latency_ms),
      throughput: selectedModel.code_generation?.average_tokens_per_second ?? null,
    },
    {
      name: 'Debugging',
      pass1: rate(selectedModel.debugging?.pass_at_1),
      pass5: rate(selectedModel.debugging?.pass_at_5),
      test: rate(selectedModel.debugging?.test_case_pass_rate),
      bug: rate(selectedModel.debugging?.bug_fix_success_rate),
      latency: seconds(selectedModel.debugging?.average_latency_ms),
      throughput: selectedModel.debugging?.average_tokens_per_second ?? null,
    },
  ] : [];

  const difficultyData = ['easy', 'medium', 'hard'].map((difficulty) => {
    const row = selectedTaskMetrics?.[difficulty] || {};
    return {
      name: difficulty.charAt(0).toUpperCase() + difficulty.slice(1),
      pass1: rate(row.pass_at_1),
      pass5: rate(row.pass_at_5),
      test: rate(row.test_case_pass_rate),
      bug: rate(row.bug_fix_success_rate),
      latency: seconds(row.average_latency_ms),
      throughput: row.average_tokens_per_second == null ? null : Number(row.average_tokens_per_second),
      runs: row.runs ?? 0,
    };
  });

  if (error && !detail) return <ErrorState error={error} onRetry={load} />;
  if (!detail || !metrics) return <Loading label="Loading experiment graphs" />;

  return (
    <>
      <PageHeader
        eyebrow={`Experiment #${detail.id} · Analytics`}
        title={`${detail.name} graphs`}
        description="Interactive visual analysis of overall model performance, coding vs debugging behaviour, and easy/medium/hard difficulty results."
        actions={<ExperimentViewToggle experimentId={detail.id} active="graphs" />}
      />

      {error && (
        <div className="mb-[17px] rounded-[11px] border border-[rgba(251,113,133,.25)] bg-[rgba(251,113,133,.06)] px-[14px] py-[11px] text-[12px] text-[#fba1af]">
          {error.message}
        </div>
      )}

      <div className="mb-5 grid grid-cols-4 gap-[14px] max-[1180px]:grid-cols-2 max-[600px]:grid-cols-1">
        <Card className="flex items-center gap-3 py-4">
          <div className="grid h-10 w-10 place-items-center rounded-[11px] bg-[rgba(124,140,255,.11)] text-[#8d9aff]"><Activity size={18} /></div>
          <div><div className="text-[10px] text-[#8fa0b8]">Models compared</div><strong className="text-[17px]">{metricRows.length}</strong></div>
        </Card>
        <Card className="flex items-center gap-3 py-4">
          <div className="grid h-10 w-10 place-items-center rounded-[11px] bg-[rgba(56,189,248,.1)] text-[#75d3fa]"><Gauge size={18} /></div>
          <div><div className="text-[10px] text-[#8fa0b8]">Recorded runs</div><strong className="text-[17px]">{number(metricRows.reduce((sum, metric) => sum + (metric.runs || 0), 0), 0)}</strong></div>
        </Card>
        <Card className="flex items-center gap-3 py-4">
          <div className="grid h-10 w-10 place-items-center rounded-[11px] bg-[rgba(52,211,153,.1)] text-[#72e6bd]"><Braces size={18} /></div>
          <div><div className="text-[10px] text-[#8fa0b8]">Code-generation runs</div><strong className="text-[17px]">{number(metricRows.reduce((sum, metric) => sum + (metric.code_generation_runs || 0), 0), 0)}</strong></div>
        </Card>
        <Card className="flex items-center gap-3 py-4">
          <div className="grid h-10 w-10 place-items-center rounded-[11px] bg-[rgba(167,139,250,.1)] text-[#c4b5fd]"><Bug size={18} /></div>
          <div><div className="text-[10px] text-[#8fa0b8]">Debugging runs</div><strong className="text-[17px]">{number(metricRows.reduce((sum, metric) => sum + (metric.debugging_runs || 0), 0), 0)}</strong></div>
        </Card>
      </div>

      <section className="mb-8">
        <div className="mb-[14px] flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[10px] font-[750] uppercase tracking-[.13em] text-[#8290ff]">Level 1</div>
            <h2 className="mb-1 mt-1 text-[19px] tracking-[-.02em]">Overall model comparison</h2>
            <p className="m-0 text-[12px] text-[#8fa0b8]">Compare the headline metrics for every model in this experiment.</p>
          </div>
          <Badge tone="info">All models</Badge>
        </div>

        <div className="grid grid-cols-2 gap-[15px] max-[1180px]:grid-cols-1">
          <ChartCard title="Correctness and task success" description="Higher is better · percentages">
            <ChartFrame percentage domain={[0, 100]} yFormatter={(value) => `${value}%`}>
              {{
                data: overallCorrectness,
                bars: <>
                  <Bar dataKey="pass1" name="Pass@1" fill={metricColors.pass1} radius={[5, 5, 0, 0]} />
                  <Bar dataKey="pass5" name="Pass@5" fill={metricColors.pass5} radius={[5, 5, 0, 0]} />
                  <Bar dataKey="test" name="Test pass" fill={metricColors.test} radius={[5, 5, 0, 0]} />
                  <Bar dataKey="bug" name="Bug-fix success" fill={metricColors.bug} radius={[5, 5, 0, 0]} />
                </>,
              }}
            </ChartFrame>
          </ChartCard>

          <ChartCard title="Regression reliability" description="Regression-test pass rate should be high; regression rate should be low.">
            <ChartFrame percentage domain={[0, 100]} yFormatter={(value) => `${value}%`}>
              {{
                data: overallReliability,
                bars: <>
                  <Bar dataKey="regressionPass" name="Regression test pass" fill={metricColors.regressionPass} radius={[5, 5, 0, 0]} />
                  <Bar dataKey="regressionRate" name="Regression rate" fill={metricColors.regressionRate} radius={[5, 5, 0, 0]} />
                </>,
              }}
            </ChartFrame>
          </ChartCard>

          <ChartCard title="Average latency" description="Mean response time in seconds · lower is better">
            <ChartFrame yFormatter={(value) => `${number(value, 0)}s`}>
              {{
                data: overallPerformance,
                tooltip: <Tooltip content={<NumericTooltip suffix=" s" />} />,
                bars: <Bar dataKey="latency" name="Latency" fill={metricColors.latency} radius={[6, 6, 0, 0]} />,
              }}
            </ChartFrame>
          </ChartCard>

          <ChartCard title="Generation throughput" description="Average tokens generated per second · higher is better">
            <ChartFrame yFormatter={(value) => number(value, 0)}>
              {{
                data: overallPerformance,
                tooltip: <Tooltip content={<NumericTooltip suffix=" tok/s" />} />,
                bars: <Bar dataKey="throughput" name="Throughput" fill={metricColors.throughput} radius={[6, 6, 0, 0]} />,
              }}
            </ChartFrame>
          </ChartCard>

          <ChartCard title="Run distribution" description="Number of coding and debugging runs recorded for each model" className="col-span-2 max-[1180px]:col-span-1">
            <ChartFrame yFormatter={(value) => number(value, 0)}>
              {{
                data: runDistribution,
                tooltip: <Tooltip content={<NumericTooltip digits={0} />} />,
                bars: <>
                  <Bar dataKey="code" name="Code generation" stackId="runs" fill={metricColors.code} radius={[0, 0, 0, 0]} />
                  <Bar dataKey="debug" name="Debugging" stackId="runs" fill={metricColors.debug} radius={[6, 6, 0, 0]} />
                </>,
              }}
            </ChartFrame>
          </ChartCard>
        </div>
      </section>

      {selectedModel && (
        <section>
          <div className="mb-[14px] flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-[10px] font-[750] uppercase tracking-[.13em] text-[#8290ff]">Level 2 & 3</div>
              <h2 className="mb-1 mt-1 text-[19px] tracking-[-.02em]">Model drill-down</h2>
              <p className="m-0 text-[12px] text-[#8fa0b8]">Select a model, compare coding with debugging, then inspect easy, medium and hard results.</p>
            </div>
            <Badge tone="info">{selectedModel.runs ?? 0} runs</Badge>
          </div>

          <Card className="mb-[15px]">
            <div className="grid gap-[18px]">
              <div>
                <div className="mb-2 text-[10px] font-bold uppercase tracking-[.08em] text-[#74869f]">Model</div>
                <div className="flex flex-wrap gap-2">
                  {metricRows.map((metric) => {
                    const active = String(metric.model_id) === String(selectedModel.model_id);
                    return (
                      <button
                        type="button"
                        key={metric.model_id}
                        onClick={() => setSelectedModelId(metric.model_id)}
                        className={cx(
                          'cursor-pointer rounded-[10px] border px-[12px] py-[9px] text-[12px] font-[650] [transition:.18s_ease]',
                          active
                            ? 'border-[#6676d9] bg-[rgba(124,140,255,.12)] text-[#dfe5ff] shadow-[inset_0_0_0_1px_rgba(124,140,255,.16)]'
                            : 'border-[#263852] bg-[#0b1626] text-[#9cadc3] hover:bg-[#111f33] hover:text-[#e1e9f5]',
                        )}
                      >
                        {metric.model_name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[rgba(148,163,184,.12)] pt-4">
                <div>
                  <div className="text-[10px] text-[#8fa0b8]">Selected model</div>
                  <div className="mt-1 flex flex-wrap items-center gap-2"><strong className="text-[15px]">{selectedModel.model_name}</strong><Badge tone="neutral">Model #{selectedModel.model_id}</Badge></div>
                </div>
                <div className="grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[600px]:w-full max-[600px]:grid-cols-1 [&_span]:block [&_span]:text-[9px] [&_span]:text-[#8fa0b8] [&_strong]:mt-1 [&_strong]:block [&_strong]:text-[12px]">
                  <div><span>Pass@1</span><strong>{pct(selectedModel.pass_at_1)}</strong></div>
                  <div><span>Test pass</span><strong>{pct(selectedModel.test_case_pass_rate)}</strong></div>
                  <div><span>Latency</span><strong>{latency(selectedModel.average_latency_ms)}</strong></div>
                  <div><span>Throughput</span><strong>{number(selectedModel.average_tokens_per_second)} tok/s</strong></div>
                </div>
              </div>
            </div>
          </Card>

          <div className="mb-[15px] grid grid-cols-3 gap-[15px] max-[1180px]:grid-cols-1">
            <ChartCard title="Coding vs debugging correctness" description={`${selectedModel.model_name} · task-type comparison`}>
              <ChartFrame percentage domain={[0, 100]} yFormatter={(value) => `${value}%`}>
                {{
                  data: typeComparison,
                  bars: <>
                    <Bar dataKey="pass1" name="Pass@1" fill={metricColors.pass1} radius={[5, 5, 0, 0]} />
                    <Bar dataKey="pass5" name="Pass@5" fill={metricColors.pass5} radius={[5, 5, 0, 0]} />
                    <Bar dataKey="test" name="Test pass" fill={metricColors.test} radius={[5, 5, 0, 0]} />
                    <Bar dataKey="bug" name="Bug-fix success" fill={metricColors.bug} radius={[5, 5, 0, 0]} />
                  </>,
                }}
              </ChartFrame>
            </ChartCard>

            <ChartCard title="Coding vs debugging latency" description="Mean response time in seconds · lower is better">
              <ChartFrame yFormatter={(value) => `${number(value, 0)}s`}>
                {{
                  data: typeComparison,
                  tooltip: <Tooltip content={<NumericTooltip suffix=" s" />} />,
                  bars: <Bar dataKey="latency" name="Latency" fill={metricColors.latency} radius={[6, 6, 0, 0]} />,
                }}
              </ChartFrame>
            </ChartCard>

            <ChartCard title="Coding vs debugging throughput" description="Average generation speed · higher is better">
              <ChartFrame yFormatter={(value) => number(value, 0)}>
                {{
                  data: typeComparison,
                  tooltip: <Tooltip content={<NumericTooltip suffix=" tok/s" />} />,
                  bars: <Bar dataKey="throughput" name="Throughput" fill={metricColors.throughput} radius={[6, 6, 0, 0]} />,
                }}
              </ChartFrame>
            </ChartCard>
          </div>

          <Card className="mb-[15px]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[.08em] text-[#74869f]">Difficulty breakdown</div>
                <h3 className="mb-0 mt-1 text-[15px]">{taskType === 'code_generation' ? 'Code generation' : 'Debugging'} · easy / medium / hard</h3>
              </div>
              <div className="inline-flex rounded-[11px] border border-[#293a54] bg-[#0c1727] p-[3px]">
                <button
                  type="button"
                  onClick={() => setTaskType('code_generation')}
                  className={cx(
                    'inline-flex cursor-pointer items-center gap-[7px] rounded-[9px] border-0 px-[11px] py-[8px] text-[12px] font-[650] [transition:.18s_ease]',
                    taskType === 'code_generation' ? 'bg-[#172844] text-[#dfe5ff]' : 'bg-transparent text-[#8fa0b8] hover:text-[#dfe5ff]',
                  )}
                >
                  <Braces size={15} /> Coding
                </button>
                <button
                  type="button"
                  onClick={() => setTaskType('debugging')}
                  className={cx(
                    'inline-flex cursor-pointer items-center gap-[7px] rounded-[9px] border-0 px-[11px] py-[8px] text-[12px] font-[650] [transition:.18s_ease]',
                    taskType === 'debugging' ? 'bg-[#172844] text-[#dfe5ff]' : 'bg-transparent text-[#8fa0b8] hover:text-[#dfe5ff]',
                  )}
                >
                  <Bug size={15} /> Debugging
                </button>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-[15px] max-[1180px]:grid-cols-1">
            <ChartCard title="Correctness by difficulty" description={`${selectedModel.model_name} · ${taskType === 'code_generation' ? 'code generation' : 'debugging'} · higher is better`}>
              <ChartFrame percentage domain={[0, 100]} yFormatter={(value) => `${value}%`}>
                {{
                  data: difficultyData,
                  bars: <>
                    <Bar dataKey="pass1" name="Pass@1" fill={metricColors.pass1} radius={[5, 5, 0, 0]} />
                    <Bar dataKey="pass5" name="Pass@5" fill={metricColors.pass5} radius={[5, 5, 0, 0]} />
                    <Bar dataKey="test" name="Test pass" fill={metricColors.test} radius={[5, 5, 0, 0]} />
                    {taskType === 'debugging' && <Bar dataKey="bug" name="Bug-fix success" fill={metricColors.bug} radius={[5, 5, 0, 0]} />}
                  </>,
                }}
              </ChartFrame>
            </ChartCard>

            <ChartCard title="Latency by difficulty" description="Mean response time in seconds · lower is better">
              <ChartFrame yFormatter={(value) => `${number(value, 0)}s`}>
                {{
                  data: difficultyData,
                  tooltip: <Tooltip content={<NumericTooltip suffix=" s" />} />,
                  bars: <Bar dataKey="latency" name="Latency" fill={metricColors.latency} radius={[6, 6, 0, 0]} />,
                }}
              </ChartFrame>
            </ChartCard>

            <ChartCard title="Throughput by difficulty" description="Average tokens generated per second · higher is better">
              <ChartFrame yFormatter={(value) => number(value, 0)}>
                {{
                  data: difficultyData,
                  tooltip: <Tooltip content={<NumericTooltip suffix=" tok/s" />} />,
                  bars: <Bar dataKey="throughput" name="Throughput" fill={metricColors.throughput} radius={[6, 6, 0, 0]} />,
                }}
              </ChartFrame>
            </ChartCard>

            <ChartCard title="Runs by difficulty" description="Recorded run count used for each difficulty level">
              <ChartFrame yFormatter={(value) => number(value, 0)}>
                {{
                  data: difficultyData,
                  tooltip: <Tooltip content={<NumericTooltip digits={0} />} />,
                  bars: <Bar dataKey="runs" name="Runs" fill={metricColors.code} radius={[6, 6, 0, 0]} />,
                }}
              </ChartFrame>
            </ChartCard>
          </div>

          <Card className="mt-[15px]">
            <div className="grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
              <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[rgba(124,140,255,.1)] text-[#8d9aff]"><Gauge size={16} /></div><div><span className="block text-[9px] text-[#8fa0b8]">Task-type Pass@1</span><strong className="text-[12px]">{pct(selectedTaskMetrics?.pass_at_1)}</strong></div></div>
              <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[rgba(52,211,153,.1)] text-[#72e6bd]"><ShieldCheck size={16} /></div><div><span className="block text-[9px] text-[#8fa0b8]">Test pass rate</span><strong className="text-[12px]">{pct(selectedTaskMetrics?.test_case_pass_rate)}</strong></div></div>
              <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[rgba(245,158,11,.1)] text-[#fbbf24]"><Timer size={16} /></div><div><span className="block text-[9px] text-[#8fa0b8]">Average latency</span><strong className="text-[12px]">{latency(selectedTaskMetrics?.average_latency_ms)}</strong></div></div>
              <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[rgba(34,211,238,.1)] text-[#67e8f9]"><Zap size={16} /></div><div><span className="block text-[9px] text-[#8fa0b8]">Average throughput</span><strong className="text-[12px]">{number(selectedTaskMetrics?.average_tokens_per_second)} tok/s</strong></div></div>
            </div>
          </Card>
        </section>
      )}
    </>
  );
}
