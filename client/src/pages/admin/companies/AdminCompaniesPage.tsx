import { useCallback, useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../../../lib/api";
import type { AdminCompany } from "../../../lib/types";
import styles from "../../employer/employer.module.css";

const STATUS_TABS = ["PENDING", "VERIFIED", "REJECTED"] as const;

export function AdminCompaniesPage() {
  const [status, setStatus] = useState<(typeof STATUS_TABS)[number]>("PENDING");
  const [companies, setCompanies] = useState<AdminCompany[]>([]);
  const [reasons, setReasons] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await apiFetch(`/api/admin/companies?status=${status}`);
    if (res.ok) setCompanies(await res.json());
    setLoading(false);
  }, [status]);

  useEffect(() => {
    apiFetch("/api/admin/companies/reject-reasons")
      .then((r) => r.json())
      .then(setReasons)
      .catch(() => {});
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refetches on tab change
    load();
  }, [load]);

  async function handleVerify(id: string) {
    await apiFetch(`/api/admin/companies/${id}/verify`, { method: "POST" });
    load();
  }

  async function handleReject(id: string) {
    if (!rejectReason.trim()) return;
    await apiFetch(`/api/admin/companies/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ reason: rejectReason }),
    });
    setRejectingId(null);
    setRejectReason("");
    load();
  }

  return (
    <div className={`container ${styles.page}`}>
      <h1>Company verification</h1>

      <div className={styles.tabs}>
        {STATUS_TABS.map((t) => (
          <button
            key={t}
            type="button"
            className={`${styles.tab} ${status === t ? styles.tabActive : ""}`}
            onClick={() => setStatus(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {loading && <p>Loading…</p>}
      {!loading && companies.length === 0 && <p className={styles.empty}>Nothing here.</p>}

      {companies.map((c) => (
        <div key={c.id} className={styles.jobRow}>
          <div className={styles.jobRowHeader}>
            <div>
              <div className={styles.jobTitle}>{c.name}</div>
              <div className={styles.itemMeta}>
                {c.industry ?? "No industry set"} · {c.website ?? "No website"}
              </div>
              {c.verificationNote && <p className={styles.itemMeta}>Note: {c.verificationNote}</p>}
            </div>
            <span className="badge badge-warning">{c.verificationStatus}</span>
          </div>

          <div className={styles.itemMeta} style={{ margin: "8px 0" }}>
            Documents:
          </div>
          {c.documents.length === 0 && <p className={styles.empty}>No documents uploaded.</p>}
          {c.documents.map((d) => (
            <div key={d.id} className={styles.itemCard}>
              <span>{d.docType}</span>
              <a href={apiUrl(d.fileUrl)} target="_blank" rel="noopener noreferrer">
                View
              </a>
            </div>
          ))}

          {c.verificationStatus === "PENDING" && (
            <div className={styles.actionsRow}>
              <button type="button" className="btn btn-primary" onClick={() => handleVerify(c.id)}>
                Verify
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setRejectingId(rejectingId === c.id ? null : c.id)}
              >
                Reject
              </button>
            </div>
          )}

          {rejectingId === c.id && (
            <div style={{ marginTop: "var(--space-3)" }}>
              <div className="field">
                <label>Rejection reason</label>
                <select value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}>
                  <option value="">Choose or type below…</option>
                  {reasons.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  placeholder="Or write a custom reason"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  style={{ marginTop: 8 }}
                />
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleReject(c.id)}
                disabled={!rejectReason.trim()}
              >
                Confirm reject
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
