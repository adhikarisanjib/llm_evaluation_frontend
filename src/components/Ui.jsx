import { LoaderCircle, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';
import { titleCase } from '../utils/format';
import {
  badgeClass,
  buttonClass,
  cardBaseClass,
  cx,
  iconButtonClass,
} from '../styles/tailwind';

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-7 flex items-end justify-between gap-6 max-[900px]:flex-col max-[900px]:items-start">
      <div>
        {eyebrow && <div className="text-[10px] font-[750] uppercase tracking-[.13em] text-[#8290ff]">{eyebrow}</div>}
        <h1 className="mb-[7px] mt-[5px] text-[30px] leading-[1.15] tracking-[-.035em] max-[600px]:text-[25px]">{title}</h1>
        {description && <p className="m-0 max-w-[760px] text-[14px] leading-[1.6] text-[#8fa0b8]">{description}</p>}
      </div>
      {actions && (
        <div className="flex flex-wrap justify-end gap-[10px] max-[900px]:justify-start max-[600px]:w-full max-[600px]:[&>*]:flex-1">
          {actions}
        </div>
      )}
    </div>
  );
}

export function Card({ children, className = '', padding = true }) {
  return <section className={cx(cardBaseClass, padding && 'p-5', className)}>{children}</section>;
}

export function Badge({ children, tone = 'neutral' }) {
  return <span className={badgeClass(tone)}>{children}</span>;
}

export function StatusBadge({ status }) {
  const s = String(status || 'unknown').toLowerCase();
  const tone = s === 'completed' ? 'success' : s === 'failed' ? 'danger' : s === 'running' ? 'warning' : 'neutral';
  return <Badge tone={tone}>{titleCase(s)}</Badge>;
}

export function Loading({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[150px] items-center justify-center gap-[10px] rounded-[18px] border border-dashed border-[#20314b] text-[#8fa0b8]">
      <LoaderCircle className="animate-spin" style={{ animationDuration: '800ms' }} size={20} /> {label}…
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="flex min-h-[150px] flex-wrap items-center justify-center gap-[10px] rounded-[18px] border border-dashed border-[#20314b] text-[#f3a1af] [&>div]:max-w-[620px]">
      <AlertCircle size={20} />
      <div><strong>Something went wrong.</strong><div>{error?.message || String(error)}</div></div>
      {onRetry && <button className={buttonClass('secondary')} onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="px-5 py-[45px] text-center">
      <div className="mx-auto mb-[13px] grid h-[52px] w-[52px] place-items-center rounded-[15px] border border-[#263a59] bg-[#14223a] font-extrabold text-[#8b99ff]">{icon}</div>
      <h3 className="mb-[7px] mt-0">{title}</h3>
      <p className="mx-auto mb-[17px] mt-0 max-w-[500px] text-[12px] text-[#8fa0b8]">{description}</p>
      {action}
    </div>
  );
}

export function TestIcon({ passed }) {
  return passed ? <CheckCircle2 className="text-[#34d399]" size={17} /> : <XCircle className="text-[#fb7185]" size={17} />;
}

export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-80 grid place-items-center bg-[rgba(1,7,15,.72)] p-6 backdrop-blur-[6px] max-[600px]:p-[10px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={cx(
          'max-h-[90vh] overflow-auto rounded-[18px] border border-[#2a3b56] bg-[#0d192a] shadow-[0_30px_100px_rgba(0,0,0,.5)]',
          size === 'lg' ? 'w-[min(850px,100%)]' : 'w-[min(560px,100%)]',
        )}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-[#20314b] px-[18px] py-4 [&_h2]:m-0 [&_h2]:text-[16px]">
          <h2>{title}</h2>
          <button className={iconButtonClass} onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="p-[18px]">{children}</div>
        {footer && <div className="flex items-center justify-end gap-[9px] border-t border-[#20314b] px-[18px] py-4">{footer}</div>}
      </div>
    </div>
  );
}
