import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../lib/api";
import { formatEnumLabel, type Job, type JobStatus } from "../../../lib/types";
import styles from "../employer.module.css";

const STATUS_TABS: { label: string; value: JobStatus | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "Draft", value: "DRAFT" },
  { label: "Pending review", value: "PENDING" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Closed", value: "CLOSED" },
  { label: "Expired", value: "EXPIRED" },
];

const STATUS_BADGE: Record<JobStatus, string> = {
  DRAFT: "badge-warning",
  PENDING: "badge-warning",
  PUBLISHED: "badge-success",
  REJECTED: "badge-danger",
  CLOSED: "badge-danger",
  EXPIRED: "badge-danger",
};

export function EmployerJobsPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [tab, setTab] = useState<JobStatus | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (status: JobStatus | "ALL") => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(status === "ALL" ? "/api/employer/jobs" : `/api/employer/jobs?status=${status}`);
      if (!res.ok) {
        if (res.status === 404) {
          setError("Set up your company profile before posting jobs.");
          setJobs([]);
          return;
        }
        setError("Could not load your jobs");
        return;
      }
      setJobs(await res.json());
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial client-side fetch
    load(tab);
  }, [tab, load]);

  async function handleClose(id: string) {
    if (!confirm("Close this job? It will stop accepting applications.")) return;
    setBusyId(id);
    await apiFetch(`/api/employer/jobs/${id}/close`, { method: "POST" });
    setBusyId(null);
    load(tab);
  }

  async function handleClone(id: string) {
    setBusyId(id);
    const res = await apiFetch(`/api/employer/jobs/${id}/clone`, { method: "POST" });
    setBusyId(null);
    if (res.ok) {
      const job: Job = await res.json();
      navigate(`/employer/jobs/${job.id}`);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this draft? This cannot be undone.")) return;
    setBusyId(id);
    await apiFetch(`/api/employer/jobs/${id}`, { method: "DELETE" });
    setBusyId(null);
    load(tab);
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.headerRow}>
        <h1>My jobs</h1>
        <Link to="/employer/jobs/new" className="btn btn-primary">
          Post a new job
        </Link>
      </div>

      <div className={styles.tabs}>
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            className={`${styles.tab} ${tab === t.value ? styles.tabActive : ""}`}
            onClick={() => setTab(t.value)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p className="error-text">{error}</p>}
      {loading && <p>Loading…</p>}

      {!loading && jobs.length === 0 && !error && (
        <p className={styles.empty}>No jobs in this category yet.</p>
      )}

      {jobs.map((job) => (
        <div key={job.id} className={styles.jobRow}>
          <div className={styles.jobRowHeader}>
            <div>
              <div className={styles.jobTitle}>{job.title}</div>
              <div className={styles.itemMeta}>
                {formatEnumLabel(job.employmentType)} · Deadline{" "}
                {new Date(job.deadline).toLocaleDateString()}
              </div>
              {job.status === "REJECTED" && job.moderationNote && (
                <p className="error-text" style={{ marginTop: 4 }}>
                  Rejected: {job.moderationNote}
                </p>
              )}
            </div>
            <span className={`badge ${STATUS_BADGE[job.status]}`}>{job.status}</span>
          </div>

          <div className={styles.actionsRow}>
            <Link to={`/employer/jobs/${job.id}`} className="btn btn-secondary">
              {job.status === "DRAFT" || job.status === "REJECTED" ? "Edit" : "View / Edit"}
            </Link>
            {(job.status === "PUBLISHED" || job.status === "CLOSED" || job.status === "EXPIRED") && (
              <Link to={`/employer/jobs/${job.id}/applicants`} className="btn btn-secondary">
                View applicants
              </Link>
            )}
            {job.status === "PUBLISHED" && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleClose(job.id)}
                disabled={busyId === job.id}
              >
                Close early
              </button>
            )}
            {(job.status === "CLOSED" || job.status === "EXPIRED") && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleClone(job.id)}
                disabled={busyId === job.id}
              >
                Clone / repost
              </button>
            )}
            {job.status === "DRAFT" && (
              <button
                type="button"
                className="btn btn-secondary"
                style={{ color: "var(--color-danger)", borderColor: "var(--color-danger)" }}
                onClick={() => handleDelete(job.id)}
                disabled={busyId === job.id}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
