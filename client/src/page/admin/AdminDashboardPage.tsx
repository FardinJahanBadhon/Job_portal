import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../lib/api";
import type { AdminDashboard } from "../../lib/types";
import "../../style/admin/AdminDashboardPage.css";

const STATUS_BADGE: Record<AdminDashboard["recentApplications"][number]["status"], string> = {
  SUBMITTED: "badge-warning",
  VIEWED: "badge-warning",
  SHORTLISTED: "badge-success",
  MAYBE: "badge-warning",
  REJECTED: "badge-danger",
  WITHDRAWN: "badge-danger",
};

const CATEGORY_COLORS = ["var(--palette-1)", "var(--color-primary)", "#c9302c", "#1a7f4e"];

function TrendIcon({ up }: { up: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {up ? <path d="M7 17 17 7M7 7h10v10" /> : <path d="M7 7l10 10M17 7v10H7" />}
    </svg>
  );
}

function DollarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2v20M17 6.5c0-1.9-2-3.5-5-3.5s-5 1.4-5 3.4c0 4.4 10 2 10 6.4 0 2-2 3.7-5 3.7s-5-1.6-5-3.5" />
    </svg>
  );
}

function ApplicationsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 12h6M9 16h6M9 8h6" />
      <rect x="4" y="3" width="16" height="18" rx="2" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.5a3.5 3.5 0 0 1 0 7" />
      <path d="M17.5 13.2a6.5 6.5 0 0 1 4 6.8" />
    </svg>
  );
}

function JobsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

function monthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(undefined, { month: "short" });
}

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboard | null>(null);

  useEffect(() => {
    apiFetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  const maxMonthly = Math.max(1, ...(data?.applicationsByMonth.map((m) => m.count) ?? [1]));
  const maxCategory = Math.max(1, ...(data?.jobsByCategory.map((c) => c.count) ?? [1]));

  return (
    <div className="admin-dashboard-page">
      <h1>Dashboard</h1>
      <p className="dashboard-subtitle">Welcome back! Here&apos;s what&apos;s happening with your platform today.</p>

      <div className="stats-row">
        <div className="card stat-card">
          <div className="stat-card-top">
            <span className="stat-icon stat-icon-green">
              <DollarIcon />
            </span>
            {data?.signupsWeekChangePct !== null && data?.signupsWeekChangePct !== undefined && (
              <span className={`stat-trend ${data.signupsWeekChangePct >= 0 ? "up" : "down"}`}>
                <TrendIcon up={data.signupsWeekChangePct >= 0} />
                {Math.abs(data.signupsWeekChangePct)}%
              </span>
            )}
          </div>
          <p className="stat-value">{data?.totalUsers ?? "—"}</p>
          <p className="stat-label">Total Users</p>
        </div>

        <div className="card stat-card">
          <div className="stat-card-top">
            <span className="stat-icon stat-icon-blue">
              <ApplicationsIcon />
            </span>
            {data?.applicationsMonthChangePct !== null && data?.applicationsMonthChangePct !== undefined && (
              <span className={`stat-trend ${data.applicationsMonthChangePct >= 0 ? "up" : "down"}`}>
                <TrendIcon up={data.applicationsMonthChangePct >= 0} />
                {Math.abs(data.applicationsMonthChangePct)}%
              </span>
            )}
          </div>
          <p className="stat-value">{data?.applications.month ?? "—"}</p>
          <p className="stat-label">Applications (30d)</p>
        </div>

        <div className="card stat-card">
          <div className="stat-card-top">
            <span className="stat-icon stat-icon-purple">
              <UsersIcon />
            </span>
          </div>
          <p className="stat-value">{data?.activeUsers ?? "—"}</p>
          <p className="stat-label">Active Users</p>
        </div>

        <div className="card stat-card">
          <div className="stat-card-top">
            <span className="stat-icon stat-icon-orange">
              <JobsIcon />
            </span>
          </div>
          <p className="stat-value">{data?.activeJobs ?? "—"}</p>
          <p className="stat-label">Active Jobs</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card section chart-card">
          <div className="section-header">
            <h2>Applications Overview</h2>
          </div>
          <div className="bar-chart">
            {data?.applicationsByMonth.map((m) => (
              <div key={m.month} className="bar-col">
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ height: `${Math.max(4, (m.count / maxMonthly) * 100)}%` }}
                    title={`${m.count} applications`}
                  />
                </div>
                <span className="bar-label">{monthLabel(m.month)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card section">
          <div className="section-header">
            <h2>Jobs by Category</h2>
          </div>
          {data && data.jobsByCategory.length === 0 && (
            <p className="empty">No published jobs yet.</p>
          )}
          <div className="category-list">
            {data?.jobsByCategory.map((c, i) => {
              const pct = Math.round((c.count / maxCategory) * 100);
              return (
                <div key={c.categoryName} className="category-row">
                  <div className="category-row-top">
                    <span className="category-label">
                      <span
                        className="category-dot"
                        style={{ background: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }}
                      />
                      {c.categoryName}
                    </span>
                    <span className="category-count">{c.count}</span>
                  </div>
                  <div className="category-track">
                    <div
                      className="category-fill"
                      style={{
                        width: `${pct}%`,
                        background: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card section">
          <div className="section-header">
            <h2>Top Jobs by Applicants</h2>
            <Link to="/admin/jobs?status=ALL">View all</Link>
          </div>
          {data && data.topJobs.length === 0 && <p className="empty">No published jobs yet.</p>}
          {data?.topJobs.map((job) => (
            <div key={job.id} className="list-row">
              <div>
                <div className="list-row-title">{job.title}</div>
                <div className="list-row-meta">{job.companyName}</div>
              </div>
              <span className="badge badge-success">
                {job.applicantCount} {job.applicantCount === 1 ? "applicant" : "applicants"}
              </span>
            </div>
          ))}
        </div>

        <div className="card section">
          <div className="section-header">
            <h2>Recent Applications</h2>
          </div>
          {data && data.recentApplications.length === 0 && (
            <p className="empty">No applications yet.</p>
          )}
          {data?.recentApplications.map((app) => (
            <div key={app.id} className="list-row">
              <div>
                <div className="list-row-title">{app.seekerName}</div>
                <div className="list-row-meta">
                  {app.jobTitle} · {app.companyName}
                </div>
              </div>
              <span className={`badge ${STATUS_BADGE[app.status]}`}>{app.status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card section">
        <div className="section-header">
          <h2>Needs review</h2>
        </div>
        <div className="review-links">
          <Link to="/admin/jobs?status=PENDING" className="review-link">
            <span className="review-value">{data?.pendingJobModeration ?? "—"}</span>
            <span>Jobs pending moderation</span>
          </Link>
          <Link to="/admin/companies" className="review-link">
            <span className="review-value">{data?.pendingCompanyVerification ?? "—"}</span>
            <span>Companies pending verification</span>
          </Link>
          <Link to="/admin/fraud-reports" className="review-link">
            <span className="review-value">{data?.openFraudReports ?? "—"}</span>
            <span>Open fraud reports</span>
          </Link>
        </div>
      </div>

      <p className="dashboard-footer-links">
        <Link to="/admin/users" className="btn btn-secondary">
          Manage users
        </Link>{" "}
        <Link to="/admin/master-data" className="btn btn-secondary">
          Master data
        </Link>{" "}
        <Link to="/admin/audit-log" className="btn btn-secondary">
          Audit log
        </Link>
      </p>
    </div>
  );
}
