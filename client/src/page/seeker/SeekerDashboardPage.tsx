import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";
import { apiFetch } from "../../lib/api";
import type { Application, SeekerProfile } from "../../lib/types";
import { CompletenessMeter } from "../../component/CompletenessMeter";
import "../../style/seeker/SeekerDashboardPage.css";

const STATUS_BADGE: Record<Application["status"], string> = {
  SUBMITTED: "badge-warning",
  VIEWED: "badge-warning",
  SHORTLISTED: "badge-success",
  MAYBE: "badge-warning",
  REJECTED: "badge-danger",
  WITHDRAWN: "badge-danger",
};

const STATUS_LABEL: Record<Application["status"], string> = {
  SUBMITTED: "Submitted",
  VIEWED: "Viewed",
  SHORTLISTED: "Shortlisted",
  MAYBE: "Maybe",
  REJECTED: "Not selected",
  WITHDRAWN: "Withdrawn",
};

const RECENT_LIMIT = 5;

const BADGE_CLASSES = ["badge0", "badge1", "badge2", "badge3", "badge4"] as const;

export function SeekerDashboardPage() {
  const { user } = useAuth();

  const [applications, setApplications] = useState<Application[]>([]);
  const [savedCount, setSavedCount] = useState(0);
  const [profile, setProfile] = useState<SeekerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [appsRes, savedRes, profileRes] = await Promise.all([
        apiFetch("/api/applications"),
        apiFetch("/api/saved-jobs"),
        apiFetch("/api/profile"),
      ]);
      if (appsRes.ok) setApplications(await appsRes.json());
      if (savedRes.ok) setSavedCount((await savedRes.json()).length);
      if (profileRes.ok) setProfile(await profileRes.json());
      setLoading(false);
    }
    load();
  }, []);

  const recentApplications = [...applications]
    .sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())
    .slice(0, RECENT_LIMIT);

  return (
    <div className="seeker-dashboard-page">
      <h1>Welcome back{profile?.fullName ? `, ${profile.fullName}` : ""}</h1>
      <p className="dashboard-subtitle">Logged in as {user?.email}</p>

      {!loading && (
        <div className="stats-row">
          <div className="card stat-card">
            <span className="stat-value">{applications.length}</span>
            <span className="stat-label">Applications</span>
          </div>
          <div className="card stat-card">
            <span className="stat-value">{savedCount}</span>
            <span className="stat-label">Saved jobs</span>
          </div>
          {profile && (
            <div className="card stat-card">
              <span className="stat-value">{profile.profileCompleteness}%</span>
              <span className="stat-label">Profile complete</span>
            </div>
          )}
        </div>
      )}

      {profile && profile.profileCompleteness < 100 && (
        <CompletenessMeter
          percentage={profile.profileCompleteness}
          missingSections={profile.missingSections}
        />
      )}

      <div className="card section">
        <div className="section-header">
          <h2>Recent applications</h2>
          {applications.length > 0 && <Link to="/seeker/applications">View all</Link>}
        </div>

        {loading && <p>Loading…</p>}
        {!loading && applications.length === 0 && (
          <p className="empty">
            You haven&apos;t applied to any jobs yet. <Link to="/jobs">Browse jobs</Link>
          </p>
        )}

        <div className="app-grid">
          {recentApplications.map((app, i) => (
            <div key={app.id} className="app-card">
              <div className="app-card-top">
                <div className={`app-card-badge ${BADGE_CLASSES[i % BADGE_CLASSES.length]}`}>
                  {app.companyName.slice(0, 1).toUpperCase()}
                </div>
                <span className={`badge ${STATUS_BADGE[app.status]}`}>{STATUS_LABEL[app.status]}</span>
              </div>
              <Link to={`/jobs/${app.jobSlug}`} className="app-card-title">
                {app.jobTitle}
              </Link>
              <div className="app-card-meta">{app.companyName}</div>
              <div className="app-card-meta">Applied {new Date(app.appliedAt).toLocaleDateString()}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
