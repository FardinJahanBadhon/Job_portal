import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./HomePage.module.css";
import { ApiStatus } from "../layout/ApiStatus";
import { apiFetch } from "../lib/api";
import { formatEnumLabel, type Category, type District, type PublicJob } from "../lib/types";

const BADGE_CLASSES = ["badge0", "badge1", "badge2", "badge3", "badge4"] as const;

function BriefcaseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      <path d="M2 13h20" />
    </svg>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [jobs, setJobs] = useState<PublicJob[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiFetch("/api/categories"), apiFetch("/api/districts")])
      .then(async ([c, d]) => {
        if (c.ok) setCategories(await c.json());
        if (d.ok) setDistricts(await d.json());
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    apiFetch("/api/jobs?pageSize=6&sort=newest")
      .then(async (res) => {
        if (res.ok) setJobs((await res.json()).jobs);
      })
      .catch(() => {})
      .finally(() => setJobsLoading(false));
  }, []);

  function buildParams() {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (categoryId) params.set("categoryId", categoryId);
    if (districtId) params.set("districtId", districtId);
    return params;
  }

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const params = buildParams();
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.heroInner}>
          <h1 className={styles.title}>Find Your Job</h1>
          <p className={styles.subtitle}>
            Search real jobs, apply with your profile CV, and hire without the
            noise.
          </p>

          <form className={styles.searchCard} onSubmit={handleSearch}>
            <div className={styles.searchRow}>
              <div className={styles.selectField}>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="">All Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.divider} />

              <div className={styles.selectField}>
                <select value={districtId} onChange={(e) => setDistrictId(e.target.value)}>
                  <option value="">Select Location</option>
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.searchInputWrap}>
                <input
                  type="text"
                  className={styles.searchInput}
                  placeholder="Search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  aria-label="Search jobs"
                />
                <button type="submit" className={styles.searchButton} aria-label="Search">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </button>
              </div>
            </div>

            <Link
              to={`/jobs${buildParams().toString() ? `?${buildParams().toString()}` : ""}`}
              className={styles.advancedLink}
            >
              Advanced Job Search +
            </Link>
          </form>

          <p className={styles.ctaRow}>
            <Link to="/jobs" className="btn btn-secondary">
              Browse all jobs
            </Link>{" "}
            <Link to="/register" className="btn btn-accent">
              Get started
            </Link>
          </p>

          <ApiStatus />
        </div>
      </div>

      <div className={styles.latestSection}>
        <div className={styles.latestInner}>
          <div className={styles.latestHeader}>
            <h2>Latest Jobs</h2>
            <Link to="/jobs">View all jobs &rarr;</Link>
          </div>

          {jobsLoading && <p>Loading jobs…</p>}
          {!jobsLoading && jobs.length === 0 && <p>No jobs posted yet — check back soon.</p>}

          <div className={styles.jobGrid}>
            {jobs.map((job, i) => (
              <Link key={job.id} to={`/jobs/${job.slug}`} className={styles.jobCard2}>
                <div className={`${styles.iconBadge} ${styles[BADGE_CLASSES[i % BADGE_CLASSES.length]]}`}>
                  <BriefcaseIcon />
                </div>
                <div className={styles.cardTitle2}>{job.title}</div>
                <p className={styles.cardMeta2}>
                  {job.companyName} · {formatEnumLabel(job.employmentType)}
                  {job.isRemote ? " · Remote" : ""}
                  <br />
                  {job.salaryMin || job.salaryMax
                    ? `${job.salaryMin ?? "-"}–${job.salaryMax ?? "-"} BDT/${job.salaryPeriod === "YEARLY" ? "yr" : "mo"}`
                    : "Salary not disclosed"}
                </p>
                <span className={styles.learnMore}>Learn more</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
