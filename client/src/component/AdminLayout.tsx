import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { apiFetch } from "../lib/api";
import { LogoutButton } from "./LogoutButton";
import "../style/component/AdminLayout.css";

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", end: true, icon: DashboardIcon },
  { to: "/admin/jobs", label: "Jobs", end: false, icon: JobsIcon },
  { to: "/admin/companies", label: "Companies", end: false, icon: CompaniesIcon },
  { to: "/admin/users", label: "Users", end: false, icon: UsersIcon },
  { to: "/admin/fraud-reports", label: "Fraud Reports", end: false, icon: FlagIcon },
  { to: "/admin/master-data", label: "Master Data", end: false, icon: DatabaseIcon },
  { to: "/admin/audit-log", label: "Audit Log", end: false, icon: AuditIcon },
];

function DashboardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function JobsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function CompaniesIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 21V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v16" />
      <path d="M14 21V10a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v11" />
      <path d="M7 8h1M7 12h1M7 16h1M17 13h1M17 17h1" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.5a3.5 3.5 0 0 1 0 7" />
      <path d="M17.5 13.2a6.5 6.5 0 0 1 4 6.8" />
    </svg>
  );
}

function FlagIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 21V4a1 1 0 0 1 1-1h11l-1.5 4L20 11H6" />
    </svg>
  );
}

function DatabaseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
      <path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
    </svg>
  );
}

function AuditIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}

type PendingCounts = {
  pendingJobModeration: number;
  pendingCompanyVerification: number;
  openFraudReports: number;
};

export function AdminLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState<PendingCounts | null>(null);
  const [search, setSearch] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiFetch("/api/admin/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setPending({
          pendingJobModeration: data.pendingJobModeration ?? 0,
          pendingCompanyVerification: data.pendingCompanyVerification ?? 0,
          openFraudReports: data.openFraudReports ?? 0,
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!notifOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [notifOpen]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!search.trim()) return;
    navigate(`/admin/jobs?status=ALL&q=${encodeURIComponent(search.trim())}`);
  }

  const alertCount = pending
    ? pending.pendingJobModeration + pending.pendingCompanyVerification + pending.openFraudReports
    : 0;

  const notifications = pending
    ? [
        {
          count: pending.pendingJobModeration,
          label: "jobs pending moderation",
          to: "/admin/jobs?status=PENDING",
        },
        {
          count: pending.pendingCompanyVerification,
          label: "companies pending verification",
          to: "/admin/companies",
        },
        {
          count: pending.openFraudReports,
          label: "open fraud reports",
          to: "/admin/fraud-reports",
        },
      ].filter((n) => n.count > 0)
    : [];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-icon">
            <DashboardIcon />
          </span>
          <span>Admin Panel</span>
        </div>
        <nav className="admin-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-nav-link${isActive ? " active" : ""}`}
            >
              <item.icon />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <form className="admin-search" onSubmit={handleSearch}>
            <SearchIcon />
            <input
              type="search"
              placeholder="Search jobs by title…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>

          <div className="admin-topbar-actions">
            <div className="admin-notif" ref={notifRef}>
              <button
                type="button"
                className="admin-bell"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label={`Notifications: ${alertCount} pending item(s)`}
                aria-expanded={notifOpen}
              >
                <BellIcon />
                {alertCount > 0 && <span className="admin-bell-badge">{alertCount}</span>}
              </button>

              {notifOpen && (
                <div className="admin-notif-panel">
                  <div className="admin-notif-header">Notifications</div>
                  {notifications.length === 0 ? (
                    <p className="admin-notif-empty">
                      {pending ? "You're all caught up." : "Loading…"}
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <Link
                        key={n.label}
                        to={n.to}
                        className="admin-notif-item"
                        onClick={() => setNotifOpen(false)}
                      >
                        <span className="admin-notif-count">{n.count}</span>
                        <span>{n.label}</span>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="admin-user">
              <span className="admin-user-avatar">
                <UserIcon />
              </span>
              <div className="admin-user-info">
                <span className="admin-user-name">Administrator</span>
                <span className="admin-user-email">{user?.email}</span>
              </div>
            </div>

            <LogoutButton />
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
