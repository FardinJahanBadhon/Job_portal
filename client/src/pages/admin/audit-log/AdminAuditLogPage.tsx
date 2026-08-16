import { useEffect, useState } from "react";
import { apiFetch } from "../../../lib/api";
import type { AuditLogEntry } from "../../../lib/types";
import styles from "../../employer/employer.module.css";

export function AdminAuditLogPage() {
  const [entries, setEntries] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/admin/dashboard/audit-log")
      .then((r) => r.json())
      .then(setEntries)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={`container ${styles.page}`}>
      <h1>Audit log</h1>

      {loading && <p>Loading…</p>}
      {!loading && entries.length === 0 && <p className={styles.empty}>No admin actions logged yet.</p>}

      {entries.map((e) => (
        <div key={e.id} className={styles.itemCard}>
          <div>
            <strong>{e.action}</strong>
            <div className={styles.itemMeta}>
              {e.adminEmail} · {e.targetType} {e.targetId} ·{" "}
              {new Date(e.createdAt).toLocaleString()}
            </div>
            {e.note && <p className={styles.itemMeta}>{e.note}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
