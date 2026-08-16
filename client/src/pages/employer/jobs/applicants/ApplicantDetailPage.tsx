import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiFetch, apiUrl } from "../../../../lib/api";
import { formatEnumLabel, type Application } from "../../../../lib/types";
import styles from "../../employer.module.css";

type ApplicantDetail = {
  id: string;
  coverLetter: string | null;
  cvSnapshotUrl: string | null;
  status: Application["status"];
  appliedAt: string;
  fullName: string;
  headline: string | null;
  email: string | null;
  phone: string | null;
  presentAddress: string | null;
  expectedSalaryMin: number | null;
  expectedSalaryMax: number | null;
  photoUrl: string | null;
  educations: { level: string; institution: string; result: string | null; passingYear: number | null }[];
  workExperiences: {
    company: string;
    designation: string;
    startDate: string;
    endDate: string | null;
    currentlyWorking: boolean;
  }[];
  skills: { name: string; proficiency: string }[];
};

const ACTIONABLE_STATUSES = ["SUBMITTED", "VIEWED", "MAYBE"] as const;

export function ApplicantDetailPage() {
  const { id, applicationId } = useParams<{ id: string; applicationId: string }>();
  const [applicant, setApplicant] = useState<ApplicantDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await apiFetch(`/api/employer/jobs/${id}/applicants/${applicationId}`);
    if (res.ok) setApplicant(await res.json());
    setLoading(false);
  }, [id, applicationId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial client-side fetch
    load();
  }, [load]);

  async function handleStatus(status: "SHORTLISTED" | "MAYBE" | "REJECTED") {
    setBusy(true);
    await apiFetch(`/api/employer/jobs/${id}/applicants/${applicationId}/status`, {
      method: "POST",
      body: JSON.stringify({ status }),
    });
    setBusy(false);
    load();
  }

  if (loading) {
    return (
      <div className="container">
        <p>Loading…</p>
      </div>
    );
  }

  if (!applicant) {
    return (
      <div className="container">
        <p className="error-text">Applicant not found.</p>
      </div>
    );
  }

  return (
    <div className={`container ${styles.page}`} style={{ maxWidth: 700 }}>
      <div className={styles.headerRow}>
        <div>
          <h1 style={{ marginBottom: 4 }}>{applicant.fullName}</h1>
          <p className={styles.itemMeta}>{applicant.headline}</p>
        </div>
        <span className="badge badge-warning">{applicant.status}</span>
      </div>

      <p className={styles.itemMeta}>
        {[applicant.email, applicant.phone, applicant.presentAddress].filter(Boolean).join(" · ")}
      </p>

      <div className={styles.actionsRow}>
        {applicant.cvSnapshotUrl && (
          <a
            href={apiUrl(`/api/employer/jobs/${id}/applicants/${applicationId}/cv`)}
            className="btn btn-secondary"
          >
            Download CV
          </a>
        )}
        {ACTIONABLE_STATUSES.includes(applicant.status as (typeof ACTIONABLE_STATUSES)[number]) && (
          <>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleStatus("SHORTLISTED")}
              disabled={busy}
            >
              Shortlist
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => handleStatus("MAYBE")}
              disabled={busy}
            >
              Maybe
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ color: "var(--color-danger)", borderColor: "var(--color-danger)" }}
              onClick={() => handleStatus("REJECTED")}
              disabled={busy}
            >
              Reject
            </button>
          </>
        )}
      </div>

      {applicant.coverLetter && (
        <div className={`card ${styles.section}`}>
          <h3>Cover letter</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{applicant.coverLetter}</p>
        </div>
      )}

      <div className={`card ${styles.section}`}>
        <h3>Work experience</h3>
        {applicant.workExperiences.length === 0 && <p className={styles.empty}>None listed.</p>}
        {applicant.workExperiences.map((e, i) => (
          <div key={i} className={styles.itemCard}>
            <div>
              <strong>
                {e.designation} · {e.company}
              </strong>
              <div className={styles.itemMeta}>
                {e.startDate} — {e.currentlyWorking ? "Present" : e.endDate}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className={`card ${styles.section}`}>
        <h3>Education</h3>
        {applicant.educations.length === 0 && <p className={styles.empty}>None listed.</p>}
        {applicant.educations.map((e, i) => (
          <div key={i} className={styles.itemCard}>
            <div>
              <strong>{formatEnumLabel(e.level)} · {e.institution}</strong>
              <div className={styles.itemMeta}>
                {[e.result, e.passingYear?.toString()].filter(Boolean).join(" · ")}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className={`card ${styles.section}`}>
        <h3>Skills</h3>
        {applicant.skills.length === 0 && <p className={styles.empty}>None listed.</p>}
        <div className={styles.formGrid}>
          {applicant.skills.map((s, i) => (
            <span key={i} className="badge badge-success" style={{ marginBottom: 4 }}>
              {s.name} ({formatEnumLabel(s.proficiency)})
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
