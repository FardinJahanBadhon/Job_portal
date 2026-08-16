import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiFetch } from "../../../lib/api";
import type { AdminJob, JobStatus } from "../../../lib/types";
import styles from "../../employer/employer.module.css";

const STATUS_TABS: { label: string; value: JobStatus | "ALL" }[] = [
  { label: "Pending review", value: "PENDING" },
  { label: "All", value: "ALL" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Draft", value: "DRAFT" },
  { label: "Closed", value: "CLOSED" },
  { label: "Expired", value: "EXPIRED" },
];

export function AdminJobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = (searchParams.get("status") as JobStatus | "ALL" | null) ?? "PENDING";

  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [reasons, setReasons] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status !== "ALL") params.set("status", status);
    if (q) params.set("q", q);
    const res = await apiFetch(`/api/admin/jobs?${params.toString()}`);
    if (res.ok) setJobs(await res.json());
    setLoading(false);
  }, [status, q]);

  useEffect(() => {
    apiFetch("/api/admin/jobs/reject-reasons")
      .then((r) => r.json())
      .then(setReasons)
      .catch(() => {});
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refetches on status/query change
    load();
  }, [load]);

  function setStatusTab(value: string) {
    setSearchParams({ status: value });
  }

  async function handleApprove(id: string) {
    await apiFetch(`/api/admin/jobs/${id}/approve`, { method: "POST" });
    load();
  }

  async function handleReject(id: string) {
    if (!rejectReason.trim()) return;
    await apiFetch(`/api/admin/jobs/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ reason: rejectReason }),
    });
    setRejectingId(null);
    setRejectReason("");
    load();
  }

  async function handleForceClose(id: string) {
    if (!confirm("Force-close this job?")) return;
    await apiFetch(`/api/admin/jobs/${id}/close`, { method: "POST" });
    load();
  }

  return (
    <div className={`container ${styles.page}`}>
      <h1>Job moderation</h1>

      <div className={styles.tabs}>
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            className={`${styles.tab} ${status === t.value ? styles.tabActive : ""}`}
            onClick={() => setStatusTab(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="field" style={{ maxWidth: 320 }}>
        <input
          placeholder="Search title or company…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {loading && <p>Loading…</p>}
      {!loading && jobs.length === 0 && <p className={styles.empty}>No jobs in this view.</p>}

      {jobs.map((job) => (
        <div key={job.id} className={styles.jobRow}>
          <div className={styles.jobRowHeader}>
            <div>
              <Link to={`/jobs/${job.slug}`} className={styles.jobTitle}>
                {job.title}
              </Link>
              <div className={styles.itemMeta}>
                {job.companyName} · Deadline {new Date(job.deadline).toLocaleDateString()}
              </div>
              {job.flagged && (
                <p className="error-text" style={{ marginTop: 4 }}>
                  ⚠ Flagged: {job.flagReasons.join(", ")}
                </p>
              )}
              {job.moderationNote && (
                <p className={styles.itemMeta}>Note: {job.moderationNote}</p>
              )}
            </div>
            <span className="badge badge-warning">{job.status}</span>
          </div>

          <div className={styles.actionsRow}>
            {job.status === "PENDING" && (
              <>
                <button type="button" className="btn btn-primary" onClick={() => handleApprove(job.id)}>
                  Approve
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRejectingId(rejectingId === job.id ? null : job.id)}
                >
                  Reject
                </button>
              </>
            )}
            {(job.status === "PUBLISHED" || job.status === "PENDING") && (
              <button type="button" className="btn btn-secondary" onClick={() => handleForceClose(job.id)}>
                Force close
              </button>
            )}
          </div>

          {rejectingId === job.id && (
            <div style={{ marginTop: "var(--space-3)" }}>
              <div className="field">
                <label>Rejection reason</label>
                <select
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                >
                  <option value="">Choose or type below…</option>
                  {reasons.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  placeholder="Or write a custom reason"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  style={{ marginTop: 8 }}
                />
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleReject(job.id)}
                disabled={!rejectReason.trim()}
              >
                Confirm reject
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
