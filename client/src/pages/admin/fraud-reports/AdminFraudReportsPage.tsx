import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../../lib/api";
import type { AdminFraudReport } from "../../../lib/types";
import styles from "../../employer/employer.module.css";

const STATUS_TABS = ["OPEN", "RESOLVED", "DISMISSED"] as const;

export function AdminFraudReportsPage() {
  const [status, setStatus] = useState<(typeof STATUS_TABS)[number]>("OPEN");
  const [reports, setReports] = useState<AdminFraudReport[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch(`/api/admin/fraud-reports?status=${status}`);
    if (res.ok) setReports(await res.json());
    setLoading(false);
  }, [status]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refetches on tab change
    load();
  }, [load]);

  async function handleResolve(id: string, resolveStatus: "RESOLVED" | "DISMISSED") {
    await apiFetch(`/api/admin/fraud-reports/${id}/resolve`, {
      method: "POST",
      body: JSON.stringify({ status: resolveStatus }),
    });
    load();
  }

  return (
    <div className={`container ${styles.page}`}>
      <h1>Fraud reports</h1>

      <div className={styles.tabs}>
        {STATUS_TABS.map((t) => (
          <button
            key={t}
            type="button"
            className={`${styles.tab} ${status === t ? styles.tabActive : ""}`}
            onClick={() => setStatus(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {loading && <p>Loading…</p>}
      {!loading && reports.length === 0 && <p className={styles.empty}>Nothing here.</p>}

      {reports.map((r) => (
        <div key={r.id} className={styles.jobRow}>
          <div className={styles.jobRowHeader}>
            <div>
              <Link to={`/jobs/${r.jobSlug}`} className={styles.jobTitle}>
                {r.jobTitle}
              </Link>
              <div className={styles.itemMeta}>
                {r.companyName} · Reported {new Date(r.createdAt).toLocaleDateString()}
              </div>
              <p style={{ marginTop: 4 }}>{r.reason}</p>
            </div>
            <span className="badge badge-warning">{r.status}</span>
          </div>

          {r.status === "OPEN" && (
            <div className={styles.actionsRow}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ color: "var(--color-danger)", borderColor: "var(--color-danger)" }}
                onClick={() => handleResolve(r.id, "RESOLVED")}
              >
                Mark resolved
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleResolve(r.id, "DISMISSED")}
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
