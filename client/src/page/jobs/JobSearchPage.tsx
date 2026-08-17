import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiFetch, apiUrl } from "../../lib/api";
import {
  EDUCATION_LEVELS,
  EMPLOYMENT_TYPES,
  formatEnumLabel,
  type Category,
  type District,
  type JobSearchResult,
  type PublicJob,
} from "../../lib/types";
import "../../style/jobs/JobSearchPage.css";

const POSTED_OPTIONS = [
  { value: "", label: "Any time" },
  { value: "24h", label: "Last 24 hours" },
  { value: "3d", label: "Last 3 days" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
];

const SALARY_MIN_OPTIONS = [
  { value: "", label: "Any" },
  { value: "20000", label: "20,000+ BDT" },
  { value: "40000", label: "40,000+ BDT" },
  { value: "60000", label: "60,000+ BDT" },
  { value: "80000", label: "80,000+ BDT" },
  { value: "100000", label: "100,000+ BDT" },
];

const BADGE_CLASSES = ["badge0", "badge1", "badge2", "badge3", "badge4"] as const;

function experienceLevel(job: PublicJob): string | null {
  if (job.experienceMinYears == null) return null;
  if (job.experienceMinYears <= 1) return "Entry Level";
  if (job.experienceMinYears <= 4) return "Mid Level";
  return "Senior Level";
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

function LocationIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function ExperienceIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
}

function SalaryIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v10M9.5 9.5c0-1 1-1.8 2.5-1.8s2.5.9 2.5 2-1 1.6-2.5 1.8-2.5.9-2.5 2 1 1.8 2.5 1.8 2.5-.8 2.5-1.8" />
    </svg>
  );
}

export function JobSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState<Category[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [result, setResult] = useState<JobSearchResult | null>(null);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [experienceYears, setExperienceYears] = useState(searchParams.get("experienceYears") ?? "");
  const [salaryMin, setSalaryMin] = useState(searchParams.get("salaryMin") ?? "");

  useEffect(() => {
    Promise.all([apiFetch("/api/categories"), apiFetch("/api/districts")])
      .then(async ([c, d]) => {
        setCategories(await c.json());
        setDistricts(await d.json());
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- keeps the top-bar field in sync when a sidebar salary preset updates the URL
    setSalaryMin(searchParams.get("salaryMin") ?? "");
  }, [searchParams]);

  const load = useCallback(async () => {
    setLoading(true);
    const qs = searchParams.toString();
    try {
      const res = await apiFetch(`/api/jobs${qs ? `?${qs}` : ""}`);
      if (res.ok) setResult(await res.json());
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetches based on URL search params
    load();
  }, [load]);

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    setSearchParams(params);
  }

  function getMultiParam(key: string): string[] {
    const value = searchParams.get(key);
    return value ? value.split(",").filter(Boolean) : [];
  }

  function toggleMultiParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams);
    const current = getMultiParam(key);
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    if (next.length) params.set(key, next.join(","));
    else params.delete(key);
    params.delete("page");
    setSearchParams(params);
  }

  function clearMultiParam(key: string) {
    const params = new URLSearchParams(searchParams);
    params.delete(key);
    params.delete("page");
    setSearchParams(params);
  }

  function goToPage(page: number) {
    const params = new URLSearchParams(searchParams);
    params.set("page", String(page));
    setSearchParams(params);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (q) params.set("q", q);
    else params.delete("q");
    if (experienceYears) params.set("experienceYears", experienceYears);
    else params.delete("experienceYears");
    if (salaryMin) params.set("salaryMin", salaryMin);
    else params.delete("salaryMin");
    params.delete("page");
    setSearchParams(params);
  }

  function clearAllFilters() {
    setQ("");
    setExperienceYears("");
    setSalaryMin("");
    setSearchParams(new URLSearchParams());
  }

  const districtName = (id: string | null) => districts.find((d) => d.id === id)?.name;

  return (
    <div className="job-search-page">
      <div className="search-hero">
        <div className="container search-hero-inner">
          <h1>Find your next job</h1>
          <p className="search-subtitle">Filter by category, location, experience, and more.</p>

          <form onSubmit={handleSearchSubmit} className="top-search-bar">
            <div className="top-search-field">
              <SearchIcon />
              <input
                placeholder="Job title or keyword"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="top-search-divider" />
            <div className="top-search-field">
              <LocationIcon />
              <select
                value={searchParams.get("districtId") ?? ""}
                onChange={(e) => updateParam("districtId", e.target.value)}
                disabled={searchParams.get("remote") === "true"}
              >
                <option value="">Any location</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="top-search-divider" />
            <div className="top-search-field">
              <ExperienceIcon />
              <input
                type="number"
                min={0}
                placeholder="Experience (yrs)"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
              />
            </div>
            <div className="top-search-divider" />
            <div className="top-search-field">
              <SalaryIcon />
              <input
                type="number"
                min={0}
                placeholder="Salary min (BDT)"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
              />
            </div>
            <button type="submit" className="top-search-button">
              <SearchIcon /> Search
            </button>
          </form>
        </div>
      </div>

      <div className="container search-inner">
        <div className="layout">
          <aside className="filters">
            <div className="filters-header">
              <h2 className="filters-title">Filters</h2>
              <button type="button" className="clear-all" onClick={clearAllFilters}>
                Clear all
              </button>
            </div>

            <div className="filter-section">
              <h3>Category</h3>
              <label className="check-option">
                <input
                  type="checkbox"
                  checked={getMultiParam("categoryId").length === 0}
                  onChange={() => clearMultiParam("categoryId")}
                />
                All categories
              </label>
              {categories.map((c) => (
                <label key={c.id} className="check-option">
                  <input
                    type="checkbox"
                    checked={getMultiParam("categoryId").includes(c.id)}
                    onChange={() => toggleMultiParam("categoryId", c.id)}
                  />
                  {c.name}
                </label>
              ))}
            </div>

            <div className="filter-section">
              <h3>Employment Type</h3>
              <label className="check-option">
                <input
                  type="checkbox"
                  checked={getMultiParam("employmentType").length === 0}
                  onChange={() => clearMultiParam("employmentType")}
                />
                Any
              </label>
              {EMPLOYMENT_TYPES.map((t) => (
                <label key={t} className="check-option">
                  <input
                    type="checkbox"
                    checked={getMultiParam("employmentType").includes(t)}
                    onChange={() => toggleMultiParam("employmentType", t)}
                  />
                  {formatEnumLabel(t)}
                </label>
              ))}
            </div>

            <div className="filter-section">
              <h3>Work Type</h3>
              <label className="check-option">
                <input
                  type="checkbox"
                  checked={searchParams.get("remote") === "true"}
                  onChange={(e) => updateParam("remote", e.target.checked ? "true" : "")}
                />
                Remote only
              </label>
            </div>

            <div className="filter-section">
              <h3>Salary</h3>
              {SALARY_MIN_OPTIONS.map((o) => (
                <label key={o.value} className="check-option">
                  <input
                    type="radio"
                    name="salaryMin"
                    checked={(searchParams.get("salaryMin") ?? "") === o.value}
                    onChange={() => updateParam("salaryMin", o.value)}
                  />
                  {o.label}
                </label>
              ))}
            </div>

            <div className="filter-section">
              <h3>Minimum Education</h3>
              <label className="check-option">
                <input
                  type="checkbox"
                  checked={getMultiParam("educationLevel").length === 0}
                  onChange={() => clearMultiParam("educationLevel")}
                />
                Any
              </label>
              {EDUCATION_LEVELS.map((l) => (
                <label key={l} className="check-option">
                  <input
                    type="checkbox"
                    checked={getMultiParam("educationLevel").includes(l)}
                    onChange={() => toggleMultiParam("educationLevel", l)}
                  />
                  {formatEnumLabel(l)}
                </label>
              ))}
            </div>

            <div className="filter-section">
              <h3>Posted</h3>
              {POSTED_OPTIONS.map((o) => (
                <label key={o.value} className="check-option">
                  <input
                    type="radio"
                    name="postedWithin"
                    checked={(searchParams.get("postedWithin") ?? "") === o.value}
                    onChange={() => updateParam("postedWithin", o.value)}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </aside>

          <div className="results-panel">
            <div className="results-header">
              <span className="results-count">
                {loading ? "Searching…" : `${result?.total ?? 0} jobs found`}
              </span>
              <select
                className="sort-select"
                value={searchParams.get("sort") ?? "newest"}
                onChange={(e) => updateParam("sort", e.target.value)}
              >
                <option value="newest">Newest</option>
                <option value="relevance">Relevance</option>
                <option value="deadline">Deadline soonest</option>
                <option value="salary">Highest salary</option>
              </select>
            </div>

            {!loading && result?.jobs.length === 0 && (
              <p className="empty-state">No jobs match your filters.</p>
            )}

            <div className="job-grid">
              {result?.jobs.map((job, i) => (
                <div key={job.id} className="job-card">
                  <div className="job-card-top">
                    <div className={`job-card-badge ${BADGE_CLASSES[i % BADGE_CLASSES.length]}`}>
                      {job.companyLogoUrl ? (
                        <img src={apiUrl(job.companyLogoUrl)} alt="" width={24} height={24} style={{ borderRadius: 6, objectFit: "cover" }} />
                      ) : (
                        job.companyName.slice(0, 1).toUpperCase()
                      )}
                    </div>
                    {job.isRemote && <span className="remote-tag">Remote</span>}
                  </div>

                  <Link to={`/jobs/${job.slug}`} className="job-card-title">
                    {job.title}
                  </Link>
                  <div className="job-card-meta">
                    {job.companyName}
                    {districtName(job.districtId) ? ` · ${districtName(job.districtId)}` : ""}
                  </div>

                  <p className="job-card-description">{truncate(job.description, 110)}</p>

                  <div className="job-card-tags">
                    <span className="tag">{formatEnumLabel(job.employmentType)}</span>
                    {experienceLevel(job) && <span className="tag">{experienceLevel(job)}</span>}
                  </div>

                  <div className="job-card-meta">
                    {job.salaryMin || job.salaryMax
                      ? `${job.salaryMin ?? "-"}–${job.salaryMax ?? "-"} BDT/${job.salaryPeriod === "YEARLY" ? "yr" : "mo"}`
                      : "Salary not disclosed"}
                  </div>

                  <div className="job-card-actions">
                    <Link to={`/jobs/${job.slug}`} className="btn btn-secondary">
                      Details
                    </Link>
                    <Link to={`/jobs/${job.slug}`} className="btn btn-accent">
                      Apply Now
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {result && result.totalPages > 1 && (
              <div className="pagination">
                {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={p === result.page ? "btn btn-primary" : "btn btn-secondary"}
                    onClick={() => goToPage(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
