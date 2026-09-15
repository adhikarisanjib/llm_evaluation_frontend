import { cx } from '../styles/tailwind';

const toneClass = {
  default: 'border-[#20314b] bg-[linear-gradient(145deg,#0e1a2b,#101e31)]',
  accent: 'border-[rgba(124,140,255,.35)] bg-[linear-gradient(145deg,rgba(124,140,255,.13),#101d30)]',
};

export default function MetricCard({ label, value, hint, icon: Icon, tone = 'default' }) {
  return (
    <div
      className={cx(
        'min-w-0 rounded-[15px] border px-[18px] py-[17px]',
        toneClass[tone],
      )}
    >
      <div className="flex items-center justify-between gap-2 text-[11px] font-[650] text-[#98a8be] [&_svg]:text-[#8190aa]">
        <span>{label}</span>
        {Icon && <Icon size={18} />}
      </div>
      <div className="mt-3 text-[26px] font-[760] tracking-[-.035em]">{value}</div>
      {hint && <div className="mt-[5px] truncate text-[10px] text-[#64748b]">{hint}</div>}
    </div>
  );
}
