import { useState } from "react";
import { apiFetch } from "../../../lib/api";
import { LANGUAGE_LEVELS, formatEnumLabel, type Language } from "../../../lib/types";
import styles from "./profile.module.css";

const emptyForm = {
  language: "",
  reading: "CONVERSATIONAL" as string,
  writing: "CONVERSATIONAL" as string,
  speaking: "CONVERSATIONAL" as string,
  listening: "CONVERSATIONAL" as string,
};

export function LanguagesSection({
  languages,
  onSaved,
}: {
  languages: Language[];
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

  function startEdit(l: Language) {
    setForm({
      language: l.language,
      reading: l.reading,
      writing: l.writing,
      speaking: l.speaking,
      listening: l.listening,
    });
    setEditingId(l.id);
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
    try {
      const res = await apiFetch(
        editingId ? `/api/profile/languages/${editingId}` : "/api/profile/languages",
        { method: editingId ? "PUT" : "POST", body: JSON.stringify(form) },
      );
      if (!res.ok) {
        setError("Could not save this language");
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
    await apiFetch(`/api/profile/languages/${id}`, { method: "DELETE" });
    onSaved();
  }

  const showForm = adding || editingId !== null;

  const skillFields: { key: "reading" | "writing" | "speaking" | "listening"; label: string }[] = [
    { key: "reading", label: "Reading" },
    { key: "writing", label: "Writing" },
    { key: "speaking", label: "Speaking" },
    { key: "listening", label: "Listening" },
  ];

  return (
    <div className={`card ${styles.section}`}>
      <div className={styles.sectionHeader}>
        <h2>Language proficiency</h2>
        {!showForm && (
          <button type="button" className="btn btn-secondary" onClick={startAdd}>
            Add language
          </button>
        )}
      </div>

      {languages.length === 0 && !showForm && (
        <p className={styles.empty}>No languages added yet.</p>
      )}

      {languages.map((l) => (
        <div key={l.id} className={styles.itemCard}>
          <div>
            <strong>{l.language}</strong>
            <div className={styles.itemMeta}>
              Reading {formatEnumLabel(l.reading)} · Writing {formatEnumLabel(l.writing)} ·
              Speaking {formatEnumLabel(l.speaking)} · Listening {formatEnumLabel(l.listening)}
            </div>
          </div>
          <div className={styles.itemActions}>
            <button type="button" className={styles.linkBtn} onClick={() => startEdit(l)}>
              Edit
            </button>
            <button
              type="button"
              className={styles.linkBtnDanger}
              onClick={() => handleDelete(l.id)}
            >
              Delete
            </button>
          </div>
        </div>
      ))}

      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginTop: "var(--space-3)" }}>
          {error && <p className="error-text">{error}</p>}
          <div className="field">
            <label>Language</label>
            <input
              required
              value={form.language}
              onChange={(ev) => setForm((f) => ({ ...f, language: ev.target.value }))}
            />
          </div>
          <div className={styles.formGrid}>
            {skillFields.map(({ key, label }) => (
              <div className="field" key={key}>
                <label>{label}</label>
                <select
                  value={form[key]}
                  onChange={(ev) => setForm((f) => ({ ...f, [key]: ev.target.value }))}
                >
                  {LANGUAGE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {formatEnumLabel(lvl)}
                    </option>
                  ))}
                </select>
              </div>
            ))}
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
