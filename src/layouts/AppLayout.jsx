import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  BrainCircuit,
  FlaskConical,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  Rows3,
  X,
} from 'lucide-react';
import { cx, iconButtonClass } from '../styles/tailwind';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/models', label: 'Models', icon: BrainCircuit },
  { to: '/tasks', label: 'Tasks', icon: Rows3 },
  { to: '/experiments', label: 'Experiments', icon: FlaskConical },
];

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 900px)').matches);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 900px)');
    const handleChange = (event) => {
      setIsMobile(event.matches);
      if (!event.matches) setMobileOpen(false);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const handleNavigation = () => {
    if (isMobile) setMobileOpen(false);
  };

  const desktopCollapsed = !isMobile && collapsed;

  return (
    <div className="min-h-screen">
      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-30 flex flex-col border-r border-[#20314b] bg-[rgba(9,18,31,.92)] px-[15px] py-[22px] backdrop-blur-[18px]',
          desktopCollapsed ? 'w-[82px]' : 'w-[255px]',
          isMobile && 'transition-transform duration-200 ease-[ease]',
          isMobile && (mobileOpen ? 'translate-x-0' : '-translate-x-full'),
        )}
      >
        <div className={cx('flex items-center gap-[11px] px-[7px] pb-[22px] max-[600px]:pt-0.5', desktopCollapsed && 'justify-center')}>
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-[linear-gradient(145deg,#7c8cff,#6256d8)] shadow-[0_12px_28px_rgba(124,140,255,.25)]">
            <Activity size={20} />
          </div>

          {!desktopCollapsed && (
            <div className="flex min-w-0 flex-col">
              <strong className="text-[15px]">LLM Eval</strong>
              <span className="mt-0.5 text-[11px] text-[#8fa0b8]">Coding benchmark lab</span>
            </div>
          )}

          {isMobile && (
            <button
              type="button"
              className={cx(iconButtonClass, 'ml-auto')}
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <nav className="mt-2 grid gap-1.5">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cx(
                'flex items-center gap-3 rounded-[11px] px-3 py-[11px] text-[14px] font-semibold no-underline [transition:.18s_ease]',
                desktopCollapsed && 'justify-center',
                isActive
                  ? 'border border-[rgba(124,140,255,.18)] bg-[linear-gradient(90deg,rgba(124,140,255,.18),rgba(124,140,255,.06))] text-[#dfe5ff] [&_svg]:text-[#8d9aff]'
                  : 'border border-transparent text-[#93a4bb] hover:bg-[#101d30] hover:text-[#dfe8f5]',
              )}
              onClick={handleNavigation}
            >
              <Icon size={19} />
              {!desktopCollapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto grid gap-[10px]">
          <div className={cx('flex items-center gap-[10px] rounded-[12px] border border-[#20314b] bg-[#0b1626] p-[11px]', desktopCollapsed && 'justify-center')}>
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#34d399] shadow-[0_0_0_4px_rgba(52,211,153,.09)]" />
            {!desktopCollapsed && (
              <div className="flex min-w-0 flex-col">
                <strong className="text-[11px]">Research workspace</strong>
                <span className="truncate text-[10px] text-[#8fa0b8]">FastAPI + local Ollama</span>
              </div>
            )}
          </div>

          {!isMobile && (
            <button
              type="button"
              className={cx(
                'flex w-full cursor-pointer items-center gap-[10px] border-0 bg-transparent px-3 py-[10px] text-[#8fa0b8] [transition:.18s_ease]',
                desktopCollapsed && 'justify-center',
              )}
              onClick={() => setCollapsed((value) => !value)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <PanelLeftClose
                size={18}
                className={cx('transition-transform duration-200 ease-[ease]', collapsed && 'rotate-180')}
              />
              {!desktopCollapsed && <span>{collapsed ? 'Expand' : 'Collapse'}</span>}
            </button>
          )}
        </div>
      </aside>

      {isMobile && mobileOpen && (
        <div className="fixed inset-0 z-25 bg-[rgba(1,7,15,.68)]" onClick={() => setMobileOpen(false)} />
      )}

      <main className={cx('min-h-screen', isMobile ? 'ml-0' : desktopCollapsed ? 'ml-[82px]' : 'ml-[255px]')}>
        <header className="sticky top-0 z-20 flex h-[70px] items-center gap-[14px] border-b border-[#20314b] bg-[rgba(8,17,31,.82)] px-[30px] backdrop-blur-[16px] max-[900px]:px-[18px]">
          {isMobile && (
            <button
              type="button"
              className={iconButtonClass}
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={21} />
            </button>
          )}

          <div className="text-[14px] font-[650] text-[#b8c5d8]">Technical evaluation workspace</div>

          <div className="ml-auto flex items-center gap-2 text-[12px] text-[#8fa0b8] max-[900px]:hidden">
            <span className="inline-block h-2 w-2 rounded-full bg-[#34d399] shadow-[0_0_0_4px_rgba(52,211,153,.09)]" />
            API connected when backend is running
          </div>
        </header>

        <div className="mx-auto max-w-[1540px] p-[34px] max-[900px]:px-[18px] max-[900px]:py-6 max-[600px]:px-[13px] max-[600px]:py-5">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
