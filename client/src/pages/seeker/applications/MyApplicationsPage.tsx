import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../../lib/api";
import type { Application } from "../../../lib/types";
import styles from "../../employer/employer.module.css";

const STATUS_BADGE: Record<Application["status"], string> = {
  SUBMITTED: "badge-warning",
  VIEWED: "badge-warning",
  SHORTLISTED: "badge-success",
  MAYBE: "badge-warning",
  REJECTED: "badge-danger",
  WITHDRAWN: "badge-danger",
};

const STATUS_LABEL: Record<Application["status"], string> = {
  SUBMITTED: "Submitted",
  VIEWED: "Viewed",
  SHORTLISTED: "Shortlisted",
  MAYBE: "Maybe",
  REJECTED: "Not selected",
  WITHDRAWN: "Withdrawn",
};

export function MyApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await apiFetch("/api/applications");
    if (res.ok) setApplications(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial client-side fetch
    load();
  }, [load]);

  async function handleWithdraw(id: string) {
    if (!confirm("Withdraw this application?")) return;
    setBusyId(id);
    await apiFetch(`/api/applications/${id}/withdraw`, { method: "POST" });
    setBusyId(null);
    load();
  }

  return (
    <div className={`container ${styles.page}`}>
      <h1>My applications</h1>

      {loading && <p>Loading…</p>}
      {!loading && applications.length === 0 && (
        <p className={styles.empty}>
          You haven&apos;t applied to any jobs yet. <Link to="/jobs">Browse jobs</Link>
        </p>
      )}

      {applications.map((app) => (
        <div key={app.id} className={styles.jobRow}>
          <div className={styles.jobRowHeader}>
            <div>
              <Link to={`/jobs/${app.jobSlug}`} className={styles.jobTitle}>
                {app.jobTitle}
              </Link>
              <div className={styles.itemMeta}>
                {app.companyName} · Applied {new Date(app.appliedAt).toLocaleDateString()}
              </div>
            </div>
            <span className={`badge ${STATUS_BADGE[app.status]}`}>{STATUS_LABEL[app.status]}</span>
          </div>
          {app.status !== "WITHDRAWN" && app.status !== "REJECTED" && (
            <div className={styles.actionsRow}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleWithdraw(app.id)}
                disabled={busyId === app.id}
              >
                Withdraw
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
