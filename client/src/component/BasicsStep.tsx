import { EMPLOYMENT_TYPES, formatEnumLabel, type Category, type District } from "../lib/types";
import "../style/component/BasicsStep.css";
import type { JobFormState } from "../lib/wizardTypes";

export function BasicsStep({
  form,
  set,
  categories,
  districts,
}: {
  form: JobFormState;
  set: <K extends keyof JobFormState>(key: K, value: JobFormState[K]) => void;
  categories: Category[];
  districts: District[];
}) {
  return (
    <div className="basics-step">
      <div className="field">
        <label>Job title</label>
        <input required value={form.title} onChange={(e) => set("title", e.target.value)} />
      </div>

      <div className="form-grid">
        <div className="field">
          <label>Category</label>
          <select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Employment type</label>
          <select
            value={form.employmentType}
            onChange={(e) => set("employmentType", e.target.value)}
          >
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {formatEnumLabel(t)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Vacancies</label>
          <input
            type="number"
            min={1}
            value={form.vacancyCount}
            onChange={(e) => set("vacancyCount", e.target.value)}
          />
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
        <div className="field">
          <label>Application deadline</label>
          <input
            type="date"
            required
            value={form.deadline}
            onChange={(e) => set("deadline", e.target.value)}
          />
        </div>
      </div>

      <label className="field" style={{ flexDirection: "row", alignItems: "center", gap: "var(--space-2)" }}>
        <input
          type="checkbox"
          checked={form.isRemote}
          onChange={(e) => set("isRemote", e.target.checked)}
          style={{ width: "auto" }}
        />
        This is a remote position
      </label>
    </div>
  );
}
