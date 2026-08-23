import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/AuthContext";
import { dashboardPathForRole } from "../../lib/roles";
import type { AdminUser } from "../../lib/types";
import "../../style/admin/AdminUsersPage.css";

const STATUS_BADGE: Record<AdminUser["status"], string> = {
  ACTIVE: "badge-success",
  SUSPENDED: "badge-warning",
  BANNED: "badge-danger",
};

function ImpersonateIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H3" />
    </svg>
  );
}

function SuspendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  );
}

function BanIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M5.5 5.5l13 13" />
    </svg>
  );
}

function ReactivateIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 1 3 6.7" />
      <path d="M3 21v-6h6" />
    </svg>
  );
}

export function AdminUsersPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (role) params.set("role", role);
    if (status) params.set("status", status);
    const res = await apiFetch(`/api/admin/users?${params.toString()}`);
    if (res.ok) setUsers(await res.json());
    setLoading(false);
  }, [q, role, status]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refetches on filter change
    load();
  }, [load]);

  async function handleAction(id: string, action: "suspend" | "ban" | "reactivate") {
    setBusyId(id);
    await apiFetch(`/api/admin/users/${id}/${action}`, { method: "POST" });
    setBusyId(null);
    load();
  }

  async function handleImpersonate(id: string) {
    if (!confirm("Impersonate this user? This is logged in the audit trail.")) return;
    setBusyId(id);
    const res = await apiFetch(`/api/admin/users/${id}/impersonate`, { method: "POST" });
    setBusyId(null);
    if (res.ok) {
      const data = await res.json();
      await refresh();
      navigate(dashboardPathForRole(data.role));
    }
  }

  return (
    <div className="container admin-users-page">
      <h1>Users</h1>

      <div className="card section">
        <div className="form-grid">
          <div className="field">
            <label>Search (email/phone)</label>
            <input value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="field">
            <label>Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">Any</option>
              <option value="SEEKER">Seeker</option>
              <option value="EMPLOYER">Employer</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="field">
            <label>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Any</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="BANNED">Banned</option>
            </select>
          </div>
        </div>
      </div>

      {loading && <p>Loading…</p>}

      {users.map((u) => (
        <div key={u.id} className="item-card">
          <div>
            <strong>{u.email}</strong>
            <div className="item-meta">
              {u.role} · {u.phone ?? "no phone"} · Joined{" "}
              {new Date(u.createdAt).toLocaleDateString()}
              {u.deactivatedAt ? " · deactivated" : ""}
            </div>
          </div>
          <div className="user-actions">
            <span className={`badge ${STATUS_BADGE[u.status]}`}>{u.status}</span>
            {u.role !== "ADMIN" && (
              <button
                type="button"
                className="user-action-btn action-impersonate"
                onClick={() => handleImpersonate(u.id)}
                disabled={busyId === u.id}
                title="Impersonate"
                aria-label="Impersonate"
              >
                <ImpersonateIcon />
              </button>
            )}
            {u.status !== "SUSPENDED" && (
              <button
                type="button"
                className="user-action-btn action-suspend"
                onClick={() => handleAction(u.id, "suspend")}
                disabled={busyId === u.id}
                title="Suspend"
                aria-label="Suspend"
              >
                <SuspendIcon />
              </button>
            )}
            {u.status !== "BANNED" && (
              <button
                type="button"
                className="user-action-btn action-ban"
                onClick={() => handleAction(u.id, "ban")}
                disabled={busyId === u.id}
                title="Ban"
                aria-label="Ban"
              >
                <BanIcon />
              </button>
            )}
            {u.status !== "ACTIVE" && (
              <button
                type="button"
                className="user-action-btn action-reactivate"
                onClick={() => handleAction(u.id, "reactivate")}
                disabled={busyId === u.id}
                title="Reactivate"
                aria-label="Reactivate"
              >
                <ReactivateIcon />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
