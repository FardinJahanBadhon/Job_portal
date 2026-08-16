import { useState } from "react";
import { apiFetch } from "../../../lib/api";
import { EMPLOYMENT_TYPES, formatEnumLabel, type WorkExperience } from "../../../lib/types";
import styles from "./profile.module.css";

const emptyForm = {
  company: "",
  designation: "",
  department: "",
  industry: "",
  employmentType: "",
  location: "",
  startDate: "",
  endDate: "",
  currentlyWorking: false,
  responsibilities: "",
};

export function ExperienceSection({
  experiences,
  onSaved,
}: {
  experiences: WorkExperience[];
  onSaved: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startAdd() {
    setForm(emptyForm);
    setAdding(true);
    setEditingId(null);
  }

  function startEdit(e: WorkExperience) {
    setForm({
      company: e.company,
      designation: e.designation,
      department: e.department ?? "",
      industry: e.industry ?? "",
      employmentType: e.employmentType ?? "",
      location: e.location ?? "",
      startDate: e.startDate,
      endDate: e.endDate ?? "",
      currentlyWorking: e.currentlyWorking,
      responsibilities: e.responsibilities ?? "",
    });
    setEditingId(e.id);
    setAdding(false);
  }

  function cancel() {
    setAdding(false);
    setEditingId(null);
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      company: form.company,
      designation: form.designation,
      department: form.department || null,
      industry: form.industry || null,
      employmentType: form.employmentType || null,
      location: form.location || null,
      startDate: form.startDate,
      endDate: form.currentlyWorking ? null : form.endDate || null,
      currentlyWorking: form.currentlyWorking,
      responsibilities: form.responsibilities || null,
    };
    try {
      const res = await apiFetch(
        editingId ? `/api/profile/experiences/${editingId}` : "/api/profile/experiences",
        { method: editingId ? "PUT" : "POST", body: JSON.stringify(payload) },
      );
      if (!res.ok) {
        setError("Could not save this entry");
        return;
      }
      cancel();
      onSaved();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/profile/experiences/${id}`, { method: "DELETE" });
    onSaved();
  }

  const showForm = adding || editingId !== null;

  return (
    <div className={`card ${styles.section}`}>
      <div className={styles.sectionHeader}>
        <h2>Work experience</h2>
        {!showForm && (
          <button type="button" className="btn btn-secondary" onClick={startAdd}>
            Add experience
          </button>
        )}
      </div>

      {experiences.length === 0 && !showForm && (
        <p className={styles.empty}>No work experience added yet.</p>
      )}

      {experiences.map((e) => (
        <div key={e.id} className={styles.itemCard}>
          <div>
            <strong>
              {e.designation} · {e.company}
            </strong>
            <div className={styles.itemMeta}>
              {e.startDate} — {e.currentlyWorking ? "Present" : e.endDate}
              {e.location ? ` · ${e.location}` : ""}
            </div>
          </div>
          <div className={styles.itemActions}>
            <button type="button" className={styles.linkBtn} onClick={() => startEdit(e)}>
              Edit
            </button>
            <button
              type="button"
              className={styles.linkBtnDanger}
              onClick={() => handleDelete(e.id)}
            >
              Delete
            </button>
          </div>
        </div>
      ))}

      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginTop: "var(--space-3)" }}>
          {error && <p className="error-text">{error}</p>}
          <div className={styles.formGrid}>
            <div className="field">
              <label>Company</label>
              <input
                required
                value={form.company}
                onChange={(ev) => setForm((f) => ({ ...f, company: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>Designation</label>
              <input
                required
                value={form.designation}
                onChange={(ev) => setForm((f) => ({ ...f, designation: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>Department</label>
              <input
                value={form.department}
                onChange={(ev) => setForm((f) => ({ ...f, department: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>Industry</label>
              <input
                value={form.industry}
                onChange={(ev) => setForm((f) => ({ ...f, industry: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>Employment type</label>
              <select
                value={form.employmentType}
                onChange={(ev) => setForm((f) => ({ ...f, employmentType: ev.target.value }))}
              >
                <option value="">—</option>
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {formatEnumLabel(t)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Location</label>
              <input
                value={form.location}
                onChange={(ev) => setForm((f) => ({ ...f, location: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>Start date</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(ev) => setForm((f) => ({ ...f, startDate: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>End date</label>
              <input
                type="date"
                disabled={form.currentlyWorking}
                value={form.endDate}
                onChange={(ev) => setForm((f) => ({ ...f, endDate: ev.target.value }))}
              />
            </div>
          </div>

          <label className={styles.checkboxItem}>
            <input
              type="checkbox"
              checked={form.currentlyWorking}
              onChange={(ev) => setForm((f) => ({ ...f, currentlyWorking: ev.target.checked }))}
            />
            I currently work here
          </label>

          <div className="field">
            <label>Responsibilities</label>
            <textarea
              rows={3}
              value={form.responsibilities}
              onChange={(ev) => setForm((f) => ({ ...f, responsibilities: ev.target.value }))}
            />
          </div>

          <div className={styles.actionsRow}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={cancel}>
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
