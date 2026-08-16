import { useState } from "react";
import { apiFetch } from "../../../lib/api";
import { EDUCATION_LEVELS, formatEnumLabel, type Education } from "../../../lib/types";
import styles from "./profile.module.css";

const emptyForm = {
  level: "BACHELORS" as string,
  institution: "",
  boardOrUniversity: "",
  groupName: "",
  result: "",
  scale: "",
  passingYear: "",
};

export function EducationSection({
  educations,
  onSaved,
}: {
  educations: Education[];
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

  function startEdit(e: Education) {
    setForm({
      level: e.level,
      institution: e.institution,
      boardOrUniversity: e.boardOrUniversity ?? "",
      groupName: e.groupName ?? "",
      result: e.result ?? "",
      scale: e.scale ?? "",
      passingYear: e.passingYear?.toString() ?? "",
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
      level: form.level,
      institution: form.institution,
      boardOrUniversity: form.boardOrUniversity || null,
      groupName: form.groupName || null,
      result: form.result || null,
      scale: form.scale || null,
      passingYear: form.passingYear ? Number(form.passingYear) : null,
    };
    try {
      const res = await apiFetch(
        editingId ? `/api/profile/educations/${editingId}` : "/api/profile/educations",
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
    await apiFetch(`/api/profile/educations/${id}`, { method: "DELETE" });
    onSaved();
  }

  const showForm = adding || editingId !== null;

  return (
    <div className={`card ${styles.section}`}>
      <div className={styles.sectionHeader}>
        <h2>Education</h2>
        {!showForm && (
          <button type="button" className="btn btn-secondary" onClick={startAdd}>
            Add education
          </button>
        )}
      </div>

      {educations.length === 0 && !showForm && (
        <p className={styles.empty}>No education added yet.</p>
      )}

      {educations.map((e) => (
        <div key={e.id} className={styles.itemCard}>
          <div>
            <strong>
              {formatEnumLabel(e.level)} · {e.institution}
            </strong>
            <div className={styles.itemMeta}>
              {[e.boardOrUniversity, e.groupName, e.result, e.passingYear?.toString()]
                .filter(Boolean)
                .join(" · ")}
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
              <label>Level</label>
              <select
                value={form.level}
                onChange={(ev) => setForm((f) => ({ ...f, level: ev.target.value }))}
              >
                {EDUCATION_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {formatEnumLabel(l)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Institution</label>
              <input
                required
                value={form.institution}
                onChange={(ev) => setForm((f) => ({ ...f, institution: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>Board / University</label>
              <input
                value={form.boardOrUniversity}
                onChange={(ev) => setForm((f) => ({ ...f, boardOrUniversity: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>Group / Major</label>
              <input
                value={form.groupName}
                onChange={(ev) => setForm((f) => ({ ...f, groupName: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>Result (GPA/Division/Class)</label>
              <input
                value={form.result}
                onChange={(ev) => setForm((f) => ({ ...f, result: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>Scale</label>
              <input
                placeholder="e.g. out of 5.00"
                value={form.scale}
                onChange={(ev) => setForm((f) => ({ ...f, scale: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>Passing year</label>
              <input
                type="number"
                min={1950}
                max={2100}
                value={form.passingYear}
                onChange={(ev) => setForm((f) => ({ ...f, passingYear: ev.target.value }))}
              />
            </div>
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
