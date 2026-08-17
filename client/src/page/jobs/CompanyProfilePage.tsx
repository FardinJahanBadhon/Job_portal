import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch, apiUrl } from "../../lib/api";
import { formatEnumLabel, type PublicCompany } from "../../lib/types";
import "../../style/jobs/CompanyProfilePage.css";

export function CompanyProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<PublicCompany | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    apiFetch(`/api/companies/${id}`)
      .then(async (res) => {
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        setCompany(await res.json());
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container">
        <p>Loading…</p>
      </div>
    );
  }

  if (notFound || !company) {
    return (
      <div className="container">
        <p className="error-text">Company not found.</p>
      </div>
    );
  }

  return (
    <div className="container company-profile-page" style={{ maxWidth: 800 }}>
      <div className="detail-header">
        {company.logoUrl && (
          <img src={apiUrl(company.logoUrl)} alt="" className="detail-logo" />
        )}
        <div>
          <h1 style={{ marginBottom: 4 }}>
            {company.name}{" "}
            {company.verificationStatus === "VERIFIED" && (
              <span className="badge badge-success">Verified</span>
            )}
          </h1>
          <p className="job-card-meta">
            {[company.industry, company.size, company.address].filter(Boolean).join(" · ")}
          </p>
          {company.website && (
            <a href={company.website} target="_blank" rel="noopener noreferrer">
              {company.website}
            </a>
          )}
        </div>
      </div>

      {company.description && (
        <div className="section">
          <h3>About</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{company.description}</p>
        </div>
      )}

      <div className="section">
        <h3>Open positions ({company.activeJobs.length})</h3>
        {company.activeJobs.length === 0 && <p>No open positions right now.</p>}
        {company.activeJobs.map((job) => (
          <Link key={job.id} to={`/jobs/${job.slug}`} className="card job-card">
            <div className="job-card-title">{job.title}</div>
            <div className="job-card-meta">
              {formatEnumLabel(job.employmentType)} · Deadline{" "}
              {new Date(job.deadline).toLocaleDateString()}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
