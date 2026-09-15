import { BarChart3, ListTree } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cx } from '../styles/tailwind';

export default function ExperimentViewToggle({ experimentId, active = 'details' }) {
  const itemClass = (selected) => cx(
    'inline-flex items-center justify-center gap-[7px] rounded-[9px] px-[11px] py-[8px] text-[12px] font-[650] no-underline [transition:.18s_ease]',
    selected
      ? 'bg-[linear-gradient(145deg,#7c8cff,#675ee5)] text-white shadow-[0_8px_20px_rgba(124,140,255,.18)]'
      : 'text-[#9fb0c6] hover:bg-[#17253a] hover:text-[#e5edf8]',
  );

  return (
    <nav className="inline-flex rounded-[11px] border border-[#293a54] bg-[#0c1727] p-[3px]" aria-label="Experiment view">
      <Link className={itemClass(active === 'details')} to={`/experiments/${experimentId}`}>
        <ListTree size={16} /> Details
      </Link>
      <Link className={itemClass(active === 'graphs')} to={`/experiments/${experimentId}/graphs`}>
        <BarChart3 size={16} /> Graphs
      </Link>
    </nav>
  );
}
