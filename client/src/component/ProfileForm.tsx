import { useState } from "react";
import { apiFetch } from "../lib/api";
import { GENDERS, MARITAL_STATUSES, formatEnumLabel, type District, type SeekerProfile } from "../lib/types";
import "../style/component/ProfileForm.css";

function buildForm(profile: SeekerProfile) {
  return {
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
  };
}

export function ProfileForm({
  profile,
  districts,
  onSaved,
}: {
  profile: SeekerProfile;
  districts: District[];
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(buildForm(profile));
  const [nidPassportInput, setNidPassportInput] = useState("");
  const [clearNidPassport, setClearNidPassport] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function startEdit() {
    setForm(buildForm(profile));
    setNidPassportInput("");
    setClearNidPassport(false);
    setError(null);
    setEditing(true);
  }

  function cancelEdit() {
    setForm(buildForm(profile));
    setNidPassportInput("");
    setClearNidPassport(false);
    setError(null);
    setEditing(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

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
      setEditing(false);
      onSaved();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const districtName = districts.find((d) => d.id === profile.districtId)?.name;

  return (
    <div className="card profile-form section">
      <div className="section-header">
        <h2>Personal & contact details</h2>
        {!editing && (
          <button type="button" className="btn btn-secondary" onClick={startEdit}>
            Edit
          </button>
        )}
      </div>

      {error && <p className="error-text">{error}</p>}

      {!editing ? (
        <div className="view-grid">
          <div className="view-field">
            <span className="view-label">Full name</span>
            <span className="view-value">{profile.fullName}</span>
          </div>
          <div className="view-field">
            <span className="view-label">Father&apos;s name</span>
            <span className="view-value">{profile.fatherName || "—"}</span>
          </div>
          <div className="view-field">
            <span className="view-label">Mother&apos;s name</span>
            <span className="view-value">{profile.motherName || "—"}</span>
          </div>
          <div className="view-field">
            <span className="view-label">Date of birth</span>
            <span className="view-value">{profile.dateOfBirth || "—"}</span>
          </div>
          <div className="view-field">
            <span className="view-label">Gender</span>
            <span className="view-value">{profile.gender ? formatEnumLabel(profile.gender) : "—"}</span>
          </div>
          <div className="view-field">
            <span className="view-label">Marital status</span>
            <span className="view-value">
              {profile.maritalStatus ? formatEnumLabel(profile.maritalStatus) : "—"}
            </span>
          </div>
          <div className="view-field">
            <span className="view-label">Nationality</span>
            <span className="view-value">{profile.nationality || "—"}</span>
          </div>
          <div className="view-field">
            <span className="view-label">Religion</span>
            <span className="view-value">{profile.religion || "—"}</span>
          </div>
          <div className="view-field">
            <span className="view-label">NID / Passport number</span>
            <span className="view-value">
              {profile.hasNidPassport ? profile.nidPassportMasked : "Not provided"}
            </span>
          </div>
          <div className="view-field">
            <span className="view-label">Alternate mobile</span>
            <span className="view-value">{profile.alternatePhone || "—"}</span>
          </div>
          <div className="view-field">
            <span className="view-label">District</span>
            <span className="view-value">{districtName ?? "—"}</span>
          </div>
          <div className="view-field view-field-wide">
            <span className="view-label">Present address</span>
            <span className="view-value">{profile.presentAddress || "—"}</span>
          </div>
          <div className="view-field view-field-wide">
            <span className="view-label">Permanent address</span>
            <span className="view-value">{profile.permanentAddress || "—"}</span>
          </div>
          <div className="view-field view-field-wide">
            <span className="view-label">Headline</span>
            <span className="view-value">{profile.headline || "—"}</span>
          </div>
          <div className="view-field view-field-wide">
            <span className="view-label">Career objective</span>
            <span className="view-value">{profile.careerObjective || "—"}</span>
          </div>
          <div className="view-field">
            <span className="view-label">Expected salary</span>
            <span className="view-value">
              {profile.expectedSalaryMin || profile.expectedSalaryMax
                ? `${profile.expectedSalaryMin ?? "-"} – ${profile.expectedSalaryMax ?? "-"} BDT/mo${profile.salaryNegotiable ? " (negotiable)" : ""}`
                : "—"}
            </span>
          </div>
          <div className="view-field">
            <span className="view-label">Availability</span>
            <span className="view-value">{profile.availability || "—"}</span>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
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
              <label className="checkbox-item" style={{ marginTop: 4 }}>
                <input
                  type="checkbox"
                  checked={clearNidPassport}
                  onChange={(e) => setClearNidPassport(e.target.checked)}
                />
                Remove the number on file
              </label>
            )}
          </div>

          <div className="form-grid">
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

          <div className="form-grid">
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

          <label className="checkbox-item">
            <input
              type="checkbox"
              checked={form.salaryNegotiable}
              onChange={(e) => set("salaryNegotiable", e.target.checked)}
            />
            Salary is negotiable
          </label>

          <div className="actions-row">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={cancelEdit} disabled={saving}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
