import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch, apiUrl } from "../../lib/api";
import { formatEnumLabel, type PublicJob } from "../../lib/types";
import "../../style/jobs/JobDetailPage.css";

type Session = { id: string; role: string; email: string } | null;

function BookmarkIcon({ filled }: { filled?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

function FlagIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 21V4a1 1 0 0 1 1-1h11l-1.5 4L20 11H6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

/** Splits free text into list items: one per line, or one per sentence when authored as a single paragraph. */
function toListItems(text: string): string[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length > 1) return lines;
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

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
      <div className="job-detail-page">
        <div className="container">
          <p>Loading…</p>
        </div>
      </div>
    );
  }

  if (notFound || !job) {
    return (
      <div className="job-detail-page">
        <div className="container">
          <p className="error-text">This job could not be found. It may have expired or been removed.</p>
        </div>
      </div>
    );
  }

  const salaryLine =
    job.salaryMin || job.salaryMax
      ? `${job.salaryMin ?? "-"} – ${job.salaryMax ?? "-"} BDT / ${job.salaryPeriod === "YEARLY" ? "year" : "month"}${job.salaryNegotiable ? " (negotiable)" : ""}`
      : "Not disclosed";

  return (
    <div className="job-detail-page">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="detail-header">
          {job.companyLogoUrl && (
            <img src={apiUrl(job.companyLogoUrl)} alt="" className="detail-logo" />
          )}
          <div className="detail-header-info">
            <div className="detail-header-top">
              <p className="job-card-meta">
                <Link to={`/companies/${job.companyId}`}>{job.companyName}</Link>
              </p>
              {applied && (
                <span className="status-pill status-applied">
                  <CheckIcon /> Application submitted
                </span>
              )}
              {!applied && saved && <span className="status-pill status-saved">☆ Saved</span>}
            </div>
            <h1>{job.title}</h1>
          </div>
        </div>

        <div className="icon-toolbar">
          {session?.role === "SEEKER" && !applied && (
            <button
              type="button"
              className={`icon-btn ${saved ? "active" : ""}`}
              onClick={toggleSave}
              title={saved ? "Remove from saved" : "Save job"}
              aria-label={saved ? "Remove from saved" : "Save job"}
            >
              <BookmarkIcon filled={saved} />
            </button>
          )}
          <button
            type="button"
            className={`icon-btn ${showReport ? "active" : ""}`}
            onClick={() => setShowReport((v) => !v)}
            title="Report this job"
            aria-label="Report this job"
          >
            <FlagIcon />
          </button>
        </div>

        <div className="meta-tags">
          <span className="tag">{formatEnumLabel(job.employmentType)}</span>
          {job.isRemote && <span className="tag">Remote</span>}
          <span className="tag">
            {job.experienceMinYears ?? 0}–{job.experienceMaxYears ?? "Any"} yrs experience
          </span>
          {job.educationLevel && <span className="tag">{formatEnumLabel(job.educationLevel)}</span>}
        </div>

        <p className="salary-line">{salaryLine}</p>
        <p className="job-card-meta">
          Deadline {new Date(job.deadline).toLocaleDateString()} · Vacancies:{" "}
          {job.vacancyCount ?? "Not specified"}
        </p>

        <p className="warning-banner">
          🛡️ Never pay to apply for a job on HireFlow. Report any listing that asks for money.
        </p>

        {!session && (
          <div className="detail-actions">
            <Link to={`/login?redirect=/jobs/${slug}`} className="btn btn-primary">
              Log in to apply
            </Link>
          </div>
        )}

        {showReport && (
          <form onSubmit={handleReport} className="card report-form" style={{ padding: "var(--space-4)" }}>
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

        <div className="section">
          <h3>About the Role</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{job.description}</p>
        </div>
        <div className="section">
          <h3>Responsibilities</h3>
          <ul className="bullet-list">
            {toListItems(job.responsibilities).map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="section">
          <h3>Requirements</h3>
          <ul className="check-list">
            {toListItems(job.requirements).map((item, i) => (
              <li key={i}>
                <CheckIcon />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        {job.benefits && (
          <div className="section">
            <h3>Benefits</h3>
            <ul className="bullet-list">
              {toListItems(job.benefits).map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
        )}
        {job.genderPreference && (
          <p className="job-card-meta">
            Preference: {formatEnumLabel(job.genderPreference)} — {job.preferenceJustification}
          </p>
        )}

        {session?.role === "SEEKER" && (
          <div className="card section" style={{ padding: "var(--space-6)" }}>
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
    </div>
  );
}
