import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Activity,
  BrainCircuit,
  FlaskConical,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  Rows3,
  X,
} from "lucide-react";

const links = [
  {
    to: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/models",
    label: "Models",
    icon: BrainCircuit,
  },
  {
    to: "/tasks",
    label: "Tasks",
    icon: Rows3,
  },
  {
    to: "/experiments",
    label: "Experiments",
    icon: FlaskConical,
  },
];

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => window.matchMedia("(max-width: 900px)").matches
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 900px)");

    const handleChange = (event) => {
      setIsMobile(event.matches);

      // If switching back to desktop,
      // reset the mobile sidebar state.
      if (!event.matches) {
        setMobileOpen(false);
      }
    };

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const handleNavigation = () => {
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  return (
    <div
      className={`app-shell ${
        !isMobile && collapsed ? "sidebar-collapsed" : ""
      }`}
    >
      {/* Sidebar */}
      <aside
        className={`sidebar ${
          isMobile && mobileOpen ? "mobile-open" : ""
        }`}
      >
        {/* Brand */}
        <div className="brand">
          <div className="brand-mark">
            <Activity size={20} />
          </div>

          <div className="brand-copy">
            <strong>LLM Eval</strong>
            <span>Coding benchmark lab</span>
          </div>

          {/* Mobile close button */}
          {isMobile && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              style={{ marginLeft: "auto" }}
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="nav-list">
          {links.map(
            ({
              to,
              label,
              icon: Icon,
              end,
            }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `nav-item ${
                    isActive ? "active" : ""
                  }`
                }
                onClick={handleNavigation}
              >
                <Icon size={19} />
                <span>{label}</span>
              </NavLink>
            )
          )}
        </nav>

        {/* Sidebar footer */}
        <div className="sidebar-footer">
          <div className="environment-card">
            <span className="status-dot" />

            <div>
              <strong>Research workspace</strong>
              <span>
                FastAPI + local Ollama
              </span>
            </div>
          </div>

          {/* Desktop collapse control */}
          {!isMobile && (
            <button
              type="button"
              className="collapse-btn"
              onClick={() =>
                setCollapsed((value) => !value)
              }
              title={
                collapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
            >
              <PanelLeftClose
                size={18}
                style={{
                  transform: collapsed
                    ? "rotate(180deg)"
                    : "none",
                  transition:
                    "transform 0.2s ease",
                }}
              />

              <span>
                {collapsed
                  ? "Expand"
                  : "Collapse"}
              </span>
            </button>
          )}
        </div>
      </aside>

      {/* Mobile background overlay */}
      {isMobile && mobileOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="main-area">
        <header className="topbar">
          {/* Mobile menu button */}
          {isMobile && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={21} />
            </button>
          )}

          <div className="topbar-title">
            Technical evaluation workspace
          </div>

          <div className="topbar-pill">
            <span className="status-dot" />
            API connected when backend is running
          </div>
        </header>

        <div className="page-container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}