import { useEffect, useRef, useState } from 'react';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import { api } from '../api/client';
import { Badge, Card, EmptyState, ErrorState, Loading, PageHeader } from '../components/Ui';
import { titleCase } from '../utils/format';
import {
  buttonClass,
  noticeClass,
  tableClass,
  tablePrimaryClass,
  tableSecondaryClass,
} from '../styles/tailwind';

export default function TasksPage() {
  const [tasks, setTasks] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const fileRef = useRef();

  async function load() {
    try { setTasks(await api.tasks()); setError(null); } catch (e) { setError(e); }
  }
  useEffect(() => { load(); }, []);

  async function upload(file) {
    if (!file) return;
    setBusy(true); setNotice('');
    try {
      const result = await api.uploadTasks(file);
      setNotice(`Imported ${result.imported_count} task${result.imported_count === 1 ? '' : 's'} successfully.`);
      await load();
    } catch (e) { setError(e); } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  if (error && !tasks) return <ErrorState error={error} onRetry={load} />;
  if (!tasks) return <Loading label="Loading tasks" />;

  return (
    <>
      <PageHeader
        eyebrow="Benchmark library"
        title="Tasks"
        description="Import code-generation and debugging tasks from Excel, including starter code and embedded test definitions."
        actions={
          <>
            <a className={buttonClass('secondary')} href={api.taskTemplateUrl}><Download size={17} /> Excel template</a>
            <button className={buttonClass('primary')} onClick={() => fileRef.current?.click()} disabled={busy}><Upload size={17} /> {busy ? 'Uploading…' : 'Upload Excel'}</button>
            <input ref={fileRef} type="file" accept=".xlsx" hidden onChange={(e) => upload(e.target.files?.[0])} />
          </>
        }
      />
      {notice && <div className={noticeClass('success')}>{notice}</div>}
      {error && <div className={noticeClass('danger')}>{error.message}</div>}

      {tasks.length ? (
        <Card padding={false}>
          <div className="overflow-auto">
            <table className={tableClass}>
              <thead><tr><th>ID</th><th>Task</th><th>Type</th><th>Difficulty</th><th>Language</th><th>Tests</th><th>Regression</th></tr></thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td className="text-[#8fa0b8]!">#{t.id}</td>
                    <td><div className={tablePrimaryClass}>{t.title}</div><div className={`${tableSecondaryClass} max-w-[440px] truncate`}>{t.question}</div></td>
                    <td><Badge tone={t.task_type === 'debugging' ? 'warning' : 'info'}>{titleCase(t.task_type)}</Badge></td>
                    <td>{t.difficulty || '—'}</td>
                    <td><code className="rounded-md border border-[#263852] bg-[#152239] px-1.5 py-0.5 font-mono text-[#c7d4e8]">{t.programming_language}</code></td>
                    <td>{t.tests?.length || 0}</td>
                    <td>{t.regression_tests?.length || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card>
          <EmptyState icon={<FileSpreadsheet />} title="No tasks imported" description="Download the template, add one task per row, then upload the .xlsx file." action={<button className={buttonClass('primary')} onClick={() => fileRef.current?.click()}><Upload size={17} /> Upload tasks</button>} />
        </Card>
      )}
    </>
  );
}
