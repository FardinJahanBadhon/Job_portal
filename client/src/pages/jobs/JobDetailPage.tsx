import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch, apiUrl } from "../../lib/api";
import { formatEnumLabel, type PublicJob } from "../../lib/types";
import styles from "./jobs.module.css";

type Session = { id: string; role: string; email: string } | null;

export function JobDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const [job, setJob] = useState<PublicJob | null>(null);
  const [session, setSession] = useState<Session>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applied, setApplied] = useState(false);

  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportMessage, setReportMessage] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const jobRes = await apiFetch(`/api/jobs/${slug}`);
      if (!jobRes.ok) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const jobData: PublicJob = await jobRes.json();
      setJob(jobData);

      const meRes = await apiFetch("/api/auth/me");
      if (meRes.ok) {
        const me: Session = await meRes.json();
        setSession(me);
        if (me?.role === "SEEKER") {
          const savedRes = await apiFetch(`/api/jobs/${jobData.id}/saved`);
          if (savedRes.ok) {
            const data = await savedRes.json();
            setSaved(data.saved);
          }
        }
      }
      setLoading(false);
    }
    load();
  }, [slug]);

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    if (!job) return;
    setApplying(true);
    setApplyError(null);
    try {
      const res = await apiFetch(`/api/jobs/${job.id}/apply`, {
        method: "POST",
        body: JSON.stringify({ coverLetter: coverLetter || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setApplyError(data.error ?? "Could not submit your application");
        return;
      }
      setApplied(true);
    } catch {
      setApplyError("Could not reach the server. Please try again.");
    } finally {
      setApplying(false);
    }
  }

  async function toggleSave() {
    if (!job) return;
    if (saved) {
      await apiFetch(`/api/jobs/${job.id}/save`, { method: "DELETE" });
    } else {
      await apiFetch(`/api/jobs/${job.id}/save`, { method: "POST" });
    }
    setSaved(!saved);
  }

  async function handleReport(e: React.FormEvent) {
    e.preventDefault();
    if (!job) return;
    const res = await apiFetch(`/api/jobs/${job.id}/report`, {
      method: "POST",
      body: JSON.stringify({ reason: reportReason }),
    });
    const data = await res.json().catch(() => ({}));
    setReportMessage(data.message ?? (res.ok ? "Thanks for the report." : "Could not submit report."));
    if (res.ok) setReportReason("");
  }

  if (loading) {
    return (
      <div className="container">
        <p>Loading…</p>
      </div>
    );
  }

  if (notFound || !job) {
    return (
      <div className="container">
        <p className="error-text">This job could not be found. It may have expired or been removed.</p>
      </div>
    );
  }

  const salaryLine =
    job.salaryMin || job.salaryMax
      ? `${job.salaryMin ?? "-"} – ${job.salaryMax ?? "-"} BDT / ${job.salaryPeriod === "YEARLY" ? "year" : "month"}${job.salaryNegotiable ? " (negotiable)" : ""}`
      : "Not disclosed";

  return (
    <div className={`container ${styles.page}`} style={{ maxWidth: 800 }}>
      <div className={styles.detailHeader}>
        {job.companyLogoUrl && (
          <img src={apiUrl(job.companyLogoUrl)} alt="" className={styles.detailLogo} />
        )}
        <div>
          <h1 style={{ marginBottom: 4 }}>{job.title}</h1>
          <p className={styles.jobCardMeta}>
            <Link to={`/companies/${job.companyId}`}>{job.companyName}</Link>
          </p>
        </div>
      </div>

      <p className={styles.warningBanner}>
        🛡️ Never pay to apply for a job on HireFlow. Report any listing that asks for money.
      </p>

      <p>
        <strong>{formatEnumLabel(job.employmentType)}</strong>
        {job.isRemote ? " · Remote" : ""} · Deadline{" "}
        {new Date(job.deadline).toLocaleDateString()} · Vacancies:{" "}
        {job.vacancyCount ?? "Not specified"}
      </p>
      <p>
        Experience: {job.experienceMinYears ?? 0}–{job.experienceMaxYears ?? "Any"} years ·
        Education: {job.educationLevel ? formatEnumLabel(job.educationLevel) : "Not specified"}
      </p>
      <p>Salary: {salaryLine}</p>

      <div className={styles.detailActions}>
        {!session && (
          <Link to={`/login?redirect=/jobs/${slug}`} className="btn btn-primary">
            Log in to apply
          </Link>
        )}
        {session?.role === "SEEKER" && !applied && (
          <button type="button" className="btn btn-secondary" onClick={toggleSave}>
            {saved ? "★ Saved" : "☆ Save job"}
          </button>
        )}
        <button type="button" className="btn btn-secondary" onClick={() => setShowReport((v) => !v)}>
          Report this job
        </button>
      </div>

      {showReport && (
        <form onSubmit={handleReport} className={`card ${styles.reportForm}`} style={{ padding: "var(--space-4)" }}>
          {reportMessage ? (
            <p>{reportMessage}</p>
          ) : (
            <>
              <div className="field">
                <label>What&apos;s wrong with this listing?</label>
                <textarea
                  required
                  rows={3}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Submit report
              </button>
            </>
          )}
        </form>
      )}

      <div className={styles.section}>
        <h3>Description</h3>
        <p style={{ whiteSpace: "pre-wrap" }}>{job.description}</p>
      </div>
      <div className={styles.section}>
        <h3>Responsibilities</h3>
        <p style={{ whiteSpace: "pre-wrap" }}>{job.responsibilities}</p>
      </div>
      <div className={styles.section}>
        <h3>Requirements</h3>
        <p style={{ whiteSpace: "pre-wrap" }}>{job.requirements}</p>
      </div>
      {job.benefits && (
        <div className={styles.section}>
          <h3>Benefits</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{job.benefits}</p>
        </div>
      )}
      {job.genderPreference && (
        <p className={styles.jobCardMeta}>
          Preference: {formatEnumLabel(job.genderPreference)} — {job.preferenceJustification}
        </p>
      )}

      {session?.role === "SEEKER" && (
        <div className={`card ${styles.section}`} style={{ padding: "var(--space-6)" }}>
          {applied ? (
            <p style={{ color: "var(--color-success)" }}>
              Application submitted! Track it from{" "}
              <Link to="/seeker/applications">My Applications</Link>.
            </p>
          ) : (
            <form onSubmit={handleApply}>
              <h3>Apply with your profile CV</h3>
              {applyError && <p className="error-text">{applyError}</p>}
              <div className="field">
                <label>Cover letter (optional)</label>
                <textarea
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={applying}>
                {applying ? "Submitting…" : "One-click apply"}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
