import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch, apiUrl } from "../../lib/api";
import type { Company } from "../../lib/types";
import { VerificationBadge } from "../../component/VerificationBadge";
import "../../style/employer/EmployerDashboardPage.css";

export function EmployerDashboardPage() {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const res = await apiFetch("/api/employer/company");
      if (res.ok) setCompany(await res.json());
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="container employer-dashboard-page">
      <div className="header-row">
        <h1>Employer dashboard</h1>
        <div className="header-actions">
          <Link to="/employer/company" className="btn btn-secondary">
            Edit company profile
          </Link>
          <Link to="/employer/jobs" className="btn btn-primary">
            My jobs
          </Link>
        </div>
      </div>

      {loading && <p>Loading…</p>}

      {!loading && company && (
        <div className="card section company-summary">
          <div className="company-summary-top">
            <img
              src={company.logoUrl ? apiUrl(company.logoUrl) : "/avatar-placeholder.svg"}
              alt=""
              className="logo-preview"
            />
            <div>
              <h2>{company.name}</h2>
              <VerificationBadge status={company.verificationStatus} />
            </div>
          </div>

          <dl className="company-summary-facts">
            {company.industry && (
              <div>
                <dt>Industry</dt>
                <dd>{company.industry}</dd>
              </div>
            )}
            {company.size && (
              <div>
                <dt>Company size</dt>
                <dd>{company.size}</dd>
              </div>
            )}
            {company.foundedYear && (
              <div>
                <dt>Founded</dt>
                <dd>{company.foundedYear}</dd>
              </div>
            )}
            {company.website && (
              <div>
                <dt>Website</dt>
                <dd>
                  <a href={company.website} target="_blank" rel="noopener noreferrer">
                    {company.website}
                  </a>
                </dd>
              </div>
            )}
            {company.address && (
              <div>
                <dt>Address</dt>
                <dd>{company.address}</dd>
              </div>
            )}
          </dl>

          {company.description && <p className="company-summary-description">{company.description}</p>}
        </div>
      )}

      {!loading && !company && (
        <p className="error-text">Could not load your company profile.</p>
      )}
    </div>
  );
}
