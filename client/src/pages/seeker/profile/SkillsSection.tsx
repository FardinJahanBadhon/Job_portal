import { useState } from "react";
import { apiFetch } from "../../../lib/api";
import { PROFICIENCY_LEVELS, formatEnumLabel, type Skill } from "../../../lib/types";
import styles from "./profile.module.css";

const emptyForm = { name: "", proficiency: "INTERMEDIATE" as string, yearsOfExperience: "" };

export function SkillsSection({ skills, onSaved }: { skills: Skill[]; onSaved: () => void }) {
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

  function startEdit(s: Skill) {
    setForm({
      name: s.name,
      proficiency: s.proficiency,
      yearsOfExperience: s.yearsOfExperience?.toString() ?? "",
    });
    setEditingId(s.id);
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
      name: form.name,
      proficiency: form.proficiency,
      yearsOfExperience: form.yearsOfExperience ? Number(form.yearsOfExperience) : null,
    };
    try {
      const res = await apiFetch(
        editingId ? `/api/profile/skills/${editingId}` : "/api/profile/skills",
        { method: editingId ? "PUT" : "POST", body: JSON.stringify(payload) },
      );
      if (!res.ok) {
        setError("Could not save this skill");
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
    await apiFetch(`/api/profile/skills/${id}`, { method: "DELETE" });
    onSaved();
  }

  const showForm = adding || editingId !== null;

  return (
    <div className={`card ${styles.section}`}>
      <div className={styles.sectionHeader}>
        <h2>Skills</h2>
        {!showForm && (
          <button type="button" className="btn btn-secondary" onClick={startAdd}>
            Add skill
          </button>
        )}
      </div>

      {skills.length === 0 && !showForm && <p className={styles.empty}>No skills added yet.</p>}

      {skills.map((s) => (
        <div key={s.id} className={styles.itemCard}>
          <div>
            <strong>{s.name}</strong>
            <div className={styles.itemMeta}>
              {formatEnumLabel(s.proficiency)}
              {s.yearsOfExperience ? ` · ${s.yearsOfExperience} yrs` : ""}
            </div>
          </div>
          <div className={styles.itemActions}>
            <button type="button" className={styles.linkBtn} onClick={() => startEdit(s)}>
              Edit
            </button>
            <button
              type="button"
              className={styles.linkBtnDanger}
              onClick={() => handleDelete(s.id)}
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
              <label>Skill name</label>
              <input
                required
                value={form.name}
                onChange={(ev) => setForm((f) => ({ ...f, name: ev.target.value }))}
              />
            </div>
            <div className="field">
              <label>Proficiency</label>
              <select
                value={form.proficiency}
                onChange={(ev) => setForm((f) => ({ ...f, proficiency: ev.target.value }))}
              >
                {PROFICIENCY_LEVELS.map((p) => (
                  <option key={p} value={p}>
                    {formatEnumLabel(p)}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Years of experience</label>
              <input
                type="number"
                min={0}
                max={60}
                value={form.yearsOfExperience}
                onChange={(ev) => setForm((f) => ({ ...f, yearsOfExperience: ev.target.value }))}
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
