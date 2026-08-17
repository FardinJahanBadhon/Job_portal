import { EDUCATION_LEVELS, formatEnumLabel } from "../lib/types";
import "../style/component/RequirementsStep.css";
import type { JobFormState } from "../lib/wizardTypes";

export function RequirementsStep({
  form,
  set,
}: {
  form: JobFormState;
  set: <K extends keyof JobFormState>(key: K, value: JobFormState[K]) => void;
}) {
  return (
    <div className="requirements-step">
      <div className="form-grid">
        <div className="field">
          <label>Minimum experience (years)</label>
          <input
            type="number"
            min={0}
            value={form.experienceMinYears}
            onChange={(e) => set("experienceMinYears", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Maximum experience (years)</label>
          <input
            type="number"
            min={0}
            value={form.experienceMaxYears}
            onChange={(e) => set("experienceMaxYears", e.target.value)}
          />
        </div>
        <div className="field">
          <label>Minimum education</label>
          <select
            value={form.educationLevel}
            onChange={(e) => set("educationLevel", e.target.value)}
          >
            <option value="">—</option>
            {EDUCATION_LEVELS.map((l) => (
              <option key={l} value={l}>
                {formatEnumLabel(l)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label>Job description</label>
        <textarea
          rows={5}
          required
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </div>
      <div className="field">
        <label>Responsibilities</label>
        <textarea
          rows={5}
          required
          value={form.responsibilities}
          onChange={(e) => set("responsibilities", e.target.value)}
        />
      </div>
      <div className="field">
        <label>Requirements</label>
        <textarea
          rows={5}
          required
          value={form.requirements}
          onChange={(e) => set("requirements", e.target.value)}
        />
      </div>
    </div>
  );
}
