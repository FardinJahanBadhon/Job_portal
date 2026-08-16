
import { useCallback, useEffect, useState } from "react";
import { apiFetch, apiUrl } from "../../../lib/api";
import type { Company, District } from "../../../lib/types";
import styles from "../employer.module.css";

const DOC_TYPES = [
  { value: "trade_license", label: "Trade License" },
  { value: "rjsc_certificate", label: "RJSC Certificate" },
  { value: "bin_tin", label: "BIN/TIN" },
];

function VerificationBadge({ status }: { status: Company["verificationStatus"] }) {
  const map = {
    VERIFIED: { cls: "badge-success", label: "Verified" },
    PENDING: { cls: "badge-warning", label: "Verification pending" },
    REJECTED: { cls: "badge-danger", label: "Verification rejected" },
  } as const;
  const info = map[status];
  return <span className={`badge ${info.cls}`}>{info.label}</span>;
}

export function EmployerCompanyPage() {
  const [company, setCompany] = useState<Company | null>(null);
  const [districts, setDistricts] = useState<District[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    name: "",
    industry: "",
    size: "",
    foundedYear: "",
    website: "",
    description: "",
    address: "",
    districtId: "",
  });

  const [docType, setDocType] = useState(DOC_TYPES[0].value);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const load = useCallback(async () => {
    try {
      const [companyRes, districtsRes] = await Promise.all([
        apiFetch("/api/employer/company"),
        apiFetch("/api/districts"),
      ]);
      if (companyRes.ok) {
        const data: Company = await companyRes.json();
        setCompany(data);
        setForm({
          name: data.name,
          industry: data.industry ?? "",
          size: data.size ?? "",
          foundedYear: data.foundedYear?.toString() ?? "",
          website: data.website ?? "",
          description: data.description ?? "",
          address: data.address ?? "",
          districtId: data.districtId ?? "",
        });
      } else {
        setError("Could not load your company profile");
      }
      setDistricts(await districtsRes.json());
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial client-side fetch (needs the browser's session cookie)
    load();
  }, [load]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await apiFetch("/api/employer/company", {
        method: "PUT",
        body: JSON.stringify({
          name: form.name,
          industry: form.industry || null,
          size: form.size || null,
          foundedYear: form.foundedYear ? Number(form.foundedYear) : null,
          website: form.website || null,
          description: form.description || null,
          address: form.address || null,
          districtId: form.districtId || null,
        }),
      });
      if (!res.ok) {
        setError("Could not save company profile");
        return;
      }
      setCompany(await res.json());
      setSaved(true);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    const formData = new FormData();
    formData.append("logo", file);
    const res = await apiFetch("/api/employer/company/logo", { method: "POST", body: formData });
    if (res.ok) setCompany(await res.json());
    setUploadingLogo(false);
    e.target.value = "";
  }

  async function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    const formData = new FormData();
    formData.append("cover", file);
    const res = await apiFetch("/api/employer/company/cover", { method: "POST", body: formData });
    if (res.ok) setCompany(await res.json());
    setUploadingCover(false);
    e.target.value = "";
  }

  async function handleDocChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingDoc(true);
    const formData = new FormData();
    formData.append("document", file);
    formData.append("docType", docType);
    const res = await apiFetch("/api/employer/company/verification-docs", {
      method: "POST",
      body: formData,
    });
    if (res.ok) setCompany(await res.json());
    setUploadingDoc(false);
    e.target.value = "";
  }

  if (loading) {
    return (
      <div className="container">
        <p>Loading your company profile…</p>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="container">
        <p className="error-text">{error ?? "Company not found"}</p>
      </div>
    );
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.headerRow}>
        <h1>Company profile</h1>
        <VerificationBadge status={company.verificationStatus} />
      </div>

      {company.verificationStatus === "REJECTED" && company.verificationNote && (
        <p className="error-text">Rejection reason: {company.verificationNote}</p>
      )}

      <div className={`card ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <h2>Logo & cover image</h2>
        </div>
        <div className={styles.imageRow}>
          <div>
            <img
              src={company.logoUrl ? apiUrl(company.logoUrl) : "/avatar-placeholder.svg"}
              alt="Logo"
              className={styles.logoPreview}
            />
            <div>
              <input type="file" accept="image/*" onChange={handleLogoChange} disabled={uploadingLogo} />
            </div>
          </div>
        </div>
        {company.coverUrl && (
          <img src={apiUrl(company.coverUrl)} alt="Cover" className={styles.coverPreview} />
        )}
        <div>
          <input type="file" accept="image/*" onChange={handleCoverChange} disabled={uploadingCover} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className={`card ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <h2>Company details</h2>
        </div>
        {error && <p className="error-text">{error}</p>}
        {saved && <p style={{ color: "var(--color-success)" }}>Saved.</p>}

        <div className={styles.formGrid}>
          <div className="field">
            <label>Company name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div className="field">
            <label>Industry</label>
            <input
              value={form.industry}
              onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
            />
          </div>
          <div className="field">
            <label>Company size</label>
            <input
              placeholder="e.g. 11-50"
              value={form.size}
              onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}
            />
          </div>
          <div className="field">
            <label>Founded year</label>
            <input
              type="number"
              min={1800}
              max={2100}
              value={form.foundedYear}
              onChange={(e) => setForm((f) => ({ ...f, foundedYear: e.target.value }))}
            />
          </div>
          <div className="field">
            <label>Website</label>
            <input
              value={form.website}
              onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
            />
          </div>
          <div className="field">
            <label>District</label>
            <select
              value={form.districtId}
              onChange={(e) => setForm((f) => ({ ...f, districtId: e.target.value }))}
            >
              <option value="">—</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.division})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label>Address</label>
          <input
            value={form.address}
            onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
          />
        </div>
        <div className="field">
          <label>Description</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </div>

        <div className={styles.actionsRow}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>

      <div className={`card ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <h2>Verification documents</h2>
        </div>
        <p className={styles.itemMeta}>
          Upload trade license, RJSC certificate, or BIN/TIN to get verified. Admin reviews these
          before your jobs go live.
        </p>

        {company.documents.length === 0 && (
          <p className={styles.empty}>No documents uploaded yet.</p>
        )}
        {company.documents.map((doc) => (
          <div key={doc.id} className={styles.itemCard}>
            <div>
              <strong>{DOC_TYPES.find((t) => t.value === doc.docType)?.label ?? doc.docType}</strong>
              <div className={styles.itemMeta}>
                Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
              </div>
            </div>
            <a href={apiUrl(doc.fileUrl)} target="_blank" rel="noopener noreferrer">
              View
            </a>
          </div>
        ))}

        <div className={styles.formGrid} style={{ marginTop: "var(--space-3)" }}>
          <div className="field">
            <label>Document type</label>
            <select value={docType} onChange={(e) => setDocType(e.target.value)}>
              {DOC_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>File (PDF, JPEG, or PNG)</label>
            <input
              type="file"
              accept="image/jpeg,image/png,application/pdf"
              onChange={handleDocChange}
              disabled={uploadingDoc}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
