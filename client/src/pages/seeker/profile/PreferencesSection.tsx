import { useState } from "react";
import { apiFetch } from "../../../lib/api";
import {
  EMPLOYMENT_TYPES,
  formatEnumLabel,
  type Category,
  type District,
  type SeekerProfile,
} from "../../../lib/types";
import styles from "./profile.module.css";

export function PreferencesSection({
  profile,
  categories,
  districts,
  onSaved,
}: {
  profile: SeekerProfile;
  categories: Category[];
  districts: District[];
  onSaved: () => void;
}) {
  const [employmentTypes, setEmploymentTypes] = useState<string[]>(
    profile.preferredEmploymentTypes,
  );
  const [categoryIds, setCategoryIds] = useState<string[]>(profile.preferredCategoryIds);
  const [districtIds, setDistrictIds] = useState<string[]>(profile.preferredDistrictIds);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggle(list: string[], setList: (v: string[]) => void, value: string) {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await apiFetch("/api/profile/preferences", {
        method: "PUT",
        body: JSON.stringify({ employmentTypes, categoryIds, districtIds }),
      });
      if (!res.ok) {
        setError("Could not save preferences");
        return;
      }
      onSaved();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={`card ${styles.section}`}>
      <div className={styles.sectionHeader}>
        <h2>Job preferences</h2>
      </div>
      {error && <p className="error-text">{error}</p>}

      <p className={styles.itemMeta}>Preferred employment types</p>
      <div className={styles.checkboxGrid}>
        {EMPLOYMENT_TYPES.map((t) => (
          <label key={t} className={styles.checkboxItem}>
            <input
              type="checkbox"
              checked={employmentTypes.includes(t)}
              onChange={() => toggle(employmentTypes, setEmploymentTypes, t)}
            />
            {formatEnumLabel(t)}
          </label>
        ))}
      </div>

      <p className={styles.itemMeta}>Preferred categories</p>
      <div className={styles.checkboxGrid}>
        {categories.map((c) => (
          <label key={c.id} className={styles.checkboxItem}>
            <input
              type="checkbox"
              checked={categoryIds.includes(c.id)}
              onChange={() => toggle(categoryIds, setCategoryIds, c.id)}
            />
            {c.name}
          </label>
        ))}
      </div>

      <p className={styles.itemMeta}>Preferred districts</p>
      <div className={styles.checkboxGrid}>
        {districts.map((d) => (
          <label key={d.id} className={styles.checkboxItem}>
            <input
              type="checkbox"
              checked={districtIds.includes(d.id)}
              onChange={() => toggle(districtIds, setDistrictIds, d.id)}
            />
            {d.name}
          </label>
        ))}
      </div>

      <div className={styles.actionsRow}>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? "Saving…" : "Save preferences"}
        </button>
      </div>
    </div>
  );
}
