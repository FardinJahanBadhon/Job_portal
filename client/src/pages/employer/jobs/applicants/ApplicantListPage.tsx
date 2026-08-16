import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch, apiUrl } from "../../../../lib/api";
import { EDUCATION_LEVELS, formatEnumLabel, type Applicant, type District } from "../../../../lib/types";
import styles from "../../employer.module.css";

const STATUS_BADGE: Record<Applicant["status"], string> = {
  SUBMITTED: "badge-warning",
  VIEWED: "badge-warning",
  SHORTLISTED: "badge-success",
  MAYBE: "badge-warning",
  REJECTED: "badge-danger",
  WITHDRAWN: "badge-danger",
};

export function ApplicantListPage() {
  const { id } = useParams<{ id: string }>();

  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);

  const [districtId, setDistrictId] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [minExperienceYears, setMinExperienceYears] = useState("");
  const [skill, setSkill] = useState("");
  const [sort, setSort] = useState<"appliedDate" | "experience">("appliedDate");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (districtId) params.set("districtId", districtId);
    if (educationLevel) params.set("educationLevel", educationLevel);
    if (minExperienceYears) params.set("minExperienceYears", minExperienceYears);
    if (skill) params.set("skill", skill);
    params.set("sort", sort);

    const res = await apiFetch(`/api/employer/jobs/${id}/applicants?${params.toString()}`);
    if (res.ok) setApplicants(await res.json());
    setLoading(false);
  }, [id, districtId, educationLevel, minExperienceYears, skill, sort]);

  useEffect(() => {
    apiFetch("/api/districts")
      .then((r) => r.json())
      .then(setDistricts)
      .catch(() => {});
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refetches on filter/sort change
    load();
  }, [load]);

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.headerRow}>
        <h1>Applicants ({applicants.length})</h1>
        <a href={apiUrl(`/api/employer/jobs/${id}/applicants/download-all`)} className="btn btn-secondary">
          Download all CVs (ZIP)
        </a>
      </div>

      <div className={`card ${styles.section}`}>
        <div className={styles.formGrid}>
          <div className="field">
            <label>District</label>
            <select value={districtId} onChange={(e) => setDistrictId(e.target.value)}>
              <option value="">Any</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Min education</label>
            <select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)}>
              <option value="">Any</option>
              {EDUCATION_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {formatEnumLabel(l)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Min experience (years)</label>
            <input
              type="number"
              min={0}
              value={minExperienceYears}
              onChange={(e) => setMinExperienceYears(e.target.value)}
            />
          </div>
          <div className="field">
            <label>Skill</label>
            <input value={skill} onChange={(e) => setSkill(e.target.value)} />
          </div>
          <div className="field">
            <label>Sort by</label>
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="appliedDate">Applied date</option>
              <option value="experience">Experience</option>
            </select>
          </div>
        </div>
      </div>

      {loading && <p>Loading…</p>}
      {!loading && applicants.length === 0 && <p className={styles.empty}>No applicants yet.</p>}

      {applicants.map((a) => (
        <Link
          key={a.id}
          to={`/employer/jobs/${id}/applicants/${a.id}`}
          className={`card ${styles.jobRow}`}
          style={{ display: "block", color: "inherit" }}
        >
          <div className={styles.jobRowHeader}>
            <div>
              <div className={styles.jobTitle}>{a.fullName}</div>
              <div className={styles.itemMeta}>
                {a.headline ?? "No headline"} · {a.totalExperienceYears} yrs experience ·{" "}
                Applied {new Date(a.appliedAt).toLocaleDateString()}
              </div>
            </div>
            <span className={`badge ${STATUS_BADGE[a.status]}`}>{a.status}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
