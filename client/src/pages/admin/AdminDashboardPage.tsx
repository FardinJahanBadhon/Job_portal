import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../lib/api";
import type { AdminDashboard } from "../../lib/types";
import styles from "../employer/employer.module.css";

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboard | null>(null);

  useEffect(() => {
    apiFetch("/api/admin/dashboard")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  return (
    <div className={`container ${styles.page}`}>
      <h1>Admin dashboard</h1>

      <div className={styles.formGrid}>
        <Link to="/admin/jobs?status=PENDING" className={`card ${styles.section}`}>
          <h3 style={{ marginTop: 0 }}>Job moderation</h3>
          <p style={{ fontSize: "2rem", margin: 0 }}>{data?.pendingJobModeration ?? "—"}</p>
          <p className={styles.itemMeta}>pending review</p>
        </Link>
        <Link to="/admin/companies" className={`card ${styles.section}`}>
          <h3 style={{ marginTop: 0 }}>Company verification</h3>
          <p style={{ fontSize: "2rem", margin: 0 }}>{data?.pendingCompanyVerification ?? "—"}</p>
          <p className={styles.itemMeta}>pending review</p>
        </Link>
        <Link to="/admin/fraud-reports" className={`card ${styles.section}`}>
          <h3 style={{ marginTop: 0 }}>Fraud reports</h3>
          <p style={{ fontSize: "2rem", margin: 0 }}>{data?.openFraudReports ?? "—"}</p>
          <p className={styles.itemMeta}>open</p>
        </Link>
        <div className={`card ${styles.section}`}>
          <h3 style={{ marginTop: 0 }}>Active jobs</h3>
          <p style={{ fontSize: "2rem", margin: 0 }}>{data?.activeJobs ?? "—"}</p>
          <p className={styles.itemMeta}>published</p>
        </div>
      </div>

      <div className={`card ${styles.section}`}>
        <h3 style={{ marginTop: 0 }}>Signups</h3>
        <p>
          Today: <strong>{data?.signups.today ?? "—"}</strong> · This week:{" "}
          <strong>{data?.signups.week ?? "—"}</strong> · This month:{" "}
          <strong>{data?.signups.month ?? "—"}</strong>
        </p>
      </div>

      <div className={`card ${styles.section}`}>
        <h3 style={{ marginTop: 0 }}>Applications</h3>
        <p>
          Today: <strong>{data?.applications.today ?? "—"}</strong> · This week:{" "}
          <strong>{data?.applications.week ?? "—"}</strong> · This month:{" "}
          <strong>{data?.applications.month ?? "—"}</strong>
        </p>
      </div>

      <p>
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
