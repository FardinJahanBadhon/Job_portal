import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../../lib/api";
import { useAuth } from "../../../lib/AuthContext";
import { dashboardPathForRole } from "../../../lib/roles";
import type { AdminUser } from "../../../lib/types";
import styles from "../../employer/employer.module.css";

const STATUS_BADGE: Record<AdminUser["status"], string> = {
  ACTIVE: "badge-success",
  SUSPENDED: "badge-warning",
  BANNED: "badge-danger",
};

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
    <div className={`container ${styles.page}`}>
      <h1>Users</h1>

      <div className={`card ${styles.section}`}>
        <div className={styles.formGrid}>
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
        <div key={u.id} className={styles.itemCard}>
          <div>
            <strong>{u.email}</strong>
            <div className={styles.itemMeta}>
              {u.role} · {u.phone ?? "no phone"} · Joined{" "}
              {new Date(u.createdAt).toLocaleDateString()}
              {u.deactivatedAt ? " · deactivated" : ""}
            </div>
          </div>
          <div className={styles.itemActions} style={{ alignItems: "center", gap: "var(--space-2)" }}>
            <span className={`badge ${STATUS_BADGE[u.status]}`}>{u.status}</span>
            {u.role !== "ADMIN" && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleImpersonate(u.id)}
                disabled={busyId === u.id}
              >
                Impersonate
              </button>
            )}
            {u.status !== "SUSPENDED" && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleAction(u.id, "suspend")}
                disabled={busyId === u.id}
              >
                Suspend
              </button>
            )}
            {u.status !== "BANNED" && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ color: "var(--color-danger)", borderColor: "var(--color-danger)" }}
                onClick={() => handleAction(u.id, "ban")}
                disabled={busyId === u.id}
              >
                Ban
              </button>
            )}
            {u.status !== "ACTIVE" && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleAction(u.id, "reactivate")}
                disabled={busyId === u.id}
              >
                Reactivate
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
