import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../../lib/api";
import { formatEnumLabel, type SavedJobItem } from "../../../lib/types";
import styles from "../../employer/employer.module.css";

export function SavedJobsPage() {
  const [jobs, setJobs] = useState<SavedJobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await apiFetch("/api/saved-jobs");
    if (res.ok) setJobs(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial client-side fetch
    load();
  }, [load]);

  async function handleUnsave(jobId: string) {
    setBusyId(jobId);
    await apiFetch(`/api/jobs/${jobId}/save`, { method: "DELETE" });
    setBusyId(null);
    load();
  }

  return (
    <div className={`container ${styles.page}`}>
      <h1>Saved jobs</h1>

      {loading && <p>Loading…</p>}
      {!loading && jobs.length === 0 && (
        <p className={styles.empty}>
          No saved jobs yet. <Link to="/jobs">Browse jobs</Link>
        </p>
      )}

      {jobs.map((job) => (
        <div key={job.id} className={styles.jobRow}>
          <div className={styles.jobRowHeader}>
            <div>
              <Link to={`/jobs/${job.slug}`} className={styles.jobTitle}>
                {job.title}
              </Link>
              <div className={styles.itemMeta}>
                {job.companyName} · {formatEnumLabel(job.employmentType)} · Deadline{" "}
                {new Date(job.deadline).toLocaleDateString()}
              </div>
            </div>
            {job.status !== "PUBLISHED" && <span className="badge badge-danger">{job.status}</span>}
          </div>
          <div className={styles.actionsRow}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleUnsave(job.id)}
              disabled={busyId === job.id}
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
