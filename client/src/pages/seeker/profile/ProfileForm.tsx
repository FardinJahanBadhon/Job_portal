import { useState } from "react";
import { apiFetch } from "../../../lib/api";
import { GENDERS, MARITAL_STATUSES, formatEnumLabel, type District, type SeekerProfile } from "../../../lib/types";
import styles from "./profile.module.css";

export function ProfileForm({
  profile,
  districts,
  onSaved,
}: {
  profile: SeekerProfile;
  districts: District[];
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    fullName: profile.fullName,
    fatherName: profile.fatherName ?? "",
    motherName: profile.motherName ?? "",
    dateOfBirth: profile.dateOfBirth ?? "",
    gender: profile.gender ?? "",
    maritalStatus: profile.maritalStatus ?? "",
    nationality: profile.nationality ?? "",
    religion: profile.religion ?? "",
    alternatePhone: profile.alternatePhone ?? "",
    presentAddress: profile.presentAddress ?? "",
    permanentAddress: profile.permanentAddress ?? "",
    districtId: profile.districtId ?? "",
    headline: profile.headline ?? "",
    careerObjective: profile.careerObjective ?? "",
    expectedSalaryMin: profile.expectedSalaryMin?.toString() ?? "",
    expectedSalaryMax: profile.expectedSalaryMax?.toString() ?? "",
    salaryNegotiable: profile.salaryNegotiable,
    availability: profile.availability ?? "",
  });
  const [nidPassportInput, setNidPassportInput] = useState("");
  const [clearNidPassport, setClearNidPassport] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setSaved(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);

    const payload: Record<string, unknown> = {
      fullName: form.fullName,
      fatherName: form.fatherName || null,
      motherName: form.motherName || null,
      dateOfBirth: form.dateOfBirth || null,
      gender: form.gender || null,
      maritalStatus: form.maritalStatus || null,
      nationality: form.nationality || null,
      religion: form.religion || null,
      alternatePhone: form.alternatePhone || null,
      presentAddress: form.presentAddress || null,
      permanentAddress: form.permanentAddress || null,
      districtId: form.districtId || null,
      headline: form.headline || null,
      careerObjective: form.careerObjective || null,
      expectedSalaryMin: form.expectedSalaryMin ? Number(form.expectedSalaryMin) : null,
      expectedSalaryMax: form.expectedSalaryMax ? Number(form.expectedSalaryMax) : null,
      salaryNegotiable: form.salaryNegotiable,
      availability: form.availability || null,
    };
    if (clearNidPassport) {
      payload.nidPassport = "";
    } else if (nidPassportInput.trim()) {
      payload.nidPassport = nidPassportInput.trim();
    }

    try {
      const res = await apiFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Could not save profile");
        return;
      }
      setNidPassportInput("");
      setClearNidPassport(false);
      setSaved(true);
      onSaved();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className={`card ${styles.section}`} onSubmit={handleSubmit}>
      <div className={styles.sectionHeader}>
        <h2>Personal & contact details</h2>
      </div>

      {error && <p className="error-text">{error}</p>}
      {saved && <p style={{ color: "var(--color-success)" }}>Saved.</p>}

      <div className={styles.formGrid}>
        <div className="field">
          <label>Full name</label>
          <input required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} />
        </div>
        <div className="field">
          <label>Father&apos;s name</label>
          <input value={form.fatherName} onChange={(e) => set("fatherName", e.target.value)} />
        </div>
        <div className="field">
          <label>Mother&apos;s name</label>
          <input value={form.motherName} onChange={(e) => set("motherName", e.target.value)} />
        </div>
        <div className="field">
          <label>Date of birth</label>
          <input
            type="date"
            value={form.dateOfBirth}
            onChange={(e) => set("dateOfBirth", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Gender</label>
          <select value={form.gender} onChange={(e) => set("gender", e.target.value)}>
            <option value="">—</option>
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {formatEnumLabel(g)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Marital status</label>
          <select value={form.maritalStatus} onChange={(e) => set("maritalStatus", e.target.value)}>
            <option value="">—</option>
            {MARITAL_STATUSES.map((m) => (
              <option key={m} value={m}>
                {formatEnumLabel(m)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Nationality</label>
          <input value={form.nationality} onChange={(e) => set("nationality", e.target.value)} />
        </div>
        <div className="field">
          <label>Religion (optional)</label>
          <input value={form.religion} onChange={(e) => set("religion", e.target.value)} />
        </div>
      </div>

      <div className="field">
        <label>NID / Passport number (optional, stored encrypted)</label>
        <input
          placeholder={profile.hasNidPassport ? `On file: ${profile.nidPassportMasked}` : "Not provided"}
          value={nidPassportInput}
          disabled={clearNidPassport}
          onChange={(e) => setNidPassportInput(e.target.value)}
        />
        {profile.hasNidPassport && (
          <label className={styles.checkboxItem} style={{ marginTop: 4 }}>
            <input
              type="checkbox"
              checked={clearNidPassport}
              onChange={(e) => setClearNidPassport(e.target.checked)}
            />
            Remove the number on file
          </label>
        )}
      </div>

      <div className={styles.formGrid}>
        <div className="field">
          <label>Alternate mobile</label>
          <input value={form.alternatePhone} onChange={(e) => set("alternatePhone", e.target.value)} />
        </div>
        <div className="field">
          <label>District</label>
          <select value={form.districtId} onChange={(e) => set("districtId", e.target.value)}>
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
        <label>Present address</label>
        <input value={form.presentAddress} onChange={(e) => set("presentAddress", e.target.value)} />
      </div>
      <div className="field">
        <label>Permanent address</label>
        <input value={form.permanentAddress} onChange={(e) => set("permanentAddress", e.target.value)} />
      </div>

      <div className="field">
        <label>Headline</label>
        <input
          placeholder="e.g. Frontend Developer with 3 years of experience"
          value={form.headline}
          onChange={(e) => set("headline", e.target.value)}
        />
      </div>
      <div className="field">
        <label>Career objective</label>
        <textarea
          rows={4}
          value={form.careerObjective}
          onChange={(e) => set("careerObjective", e.target.value)}
        />
      </div>

      <div className={styles.formGrid}>
        <div className="field">
          <label>Expected salary min (BDT/month)</label>
          <input
            type="number"
            min={0}
            value={form.expectedSalaryMin}
            onChange={(e) => set("expectedSalaryMin", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Expected salary max (BDT/month)</label>
          <input
            type="number"
            min={0}
            value={form.expectedSalaryMax}
            onChange={(e) => set("expectedSalaryMax", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Availability</label>
          <input
            placeholder="e.g. Immediately, 1 month notice"
            value={form.availability}
            onChange={(e) => set("availability", e.target.value)}
          />
        </div>
      </div>

      <label className={styles.checkboxItem}>
        <input
          type="checkbox"
          checked={form.salaryNegotiable}
          onChange={(e) => set("salaryNegotiable", e.target.checked)}
        />
        Salary is negotiable
      </label>

      <div className={styles.actionsRow}>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}
