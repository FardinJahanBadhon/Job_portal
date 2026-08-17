import { GENDERS, formatEnumLabel } from "../lib/types";
import "../style/component/CompensationStep.css";
import type { JobFormState } from "../lib/wizardTypes";

export function CompensationStep({
  form,
  set,
}: {
  form: JobFormState;
  set: <K extends keyof JobFormState>(key: K, value: JobFormState[K]) => void;
}) {
  return (
    <div className="compensation-step">
      <div className="form-grid">
        <div className="field">
          <label>Salary min (BDT)</label>
          <input
            type="number"
            min={0}
            value={form.salaryMin}
            onChange={(e) => set("salaryMin", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Salary max (BDT)</label>
          <input
            type="number"
            min={0}
            value={form.salaryMax}
            onChange={(e) => set("salaryMax", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Salary period</label>
          <select value={form.salaryPeriod} onChange={(e) => set("salaryPeriod", e.target.value)}>
            <option value="MONTHLY">Monthly</option>
            <option value="YEARLY">Yearly</option>
          </select>
        </div>
      </div>

      <label className="field" style={{ flexDirection: "row", alignItems: "center", gap: "var(--space-2)" }}>
        <input
          type="checkbox"
          checked={form.salaryNegotiable}
          onChange={(e) => set("salaryNegotiable", e.target.checked)}
          style={{ width: "auto" }}
        />
        Salary is negotiable
      </label>

      <div className="field">
        <label>Benefits & compensation notes</label>
        <textarea
          rows={3}
          value={form.benefits}
          onChange={(e) => set("benefits", e.target.value)}
        />
      </div>

      <div className="form-grid">
        <div className="field">
          <label>Gender preference (optional)</label>
          <select
            value={form.genderPreference}
            onChange={(e) => set("genderPreference", e.target.value)}
          >
            <option value="">No preference</option>
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {formatEnumLabel(g)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Age min</label>
          <input
            type="number"
            min={16}
            max={80}
            value={form.ageMin}
            onChange={(e) => set("ageMin", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Age max</label>
          <input
            type="number"
            min={16}
            max={80}
            value={form.ageMax}
            onChange={(e) => set("ageMax", e.target.value)}
          />
        </div>
      </div>

      {form.genderPreference && (
        <div className="field">
          <label>Justification for gender preference (required by law/policy)</label>
          <input
            required
            value={form.preferenceJustification}
            onChange={(e) => set("preferenceJustification", e.target.value)}
          />
        </div>
      )}
    </div>
  );
}
