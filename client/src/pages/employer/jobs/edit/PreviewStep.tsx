import { formatEnumLabel, type Category, type District } from "../../../../lib/types";
import styles from "../../employer.module.css";
import type { JobFormState } from "./wizardTypes";

export function PreviewStep({
  form,
  categories,
  districts,
  companyName,
}: {
  form: JobFormState;
  categories: Category[];
  districts: District[];
  companyName: string;
}) {
  const category = categories.find((c) => c.id === form.categoryId);
  const district = districts.find((d) => d.id === form.districtId);

  const salaryLine =
    form.salaryMin || form.salaryMax
      ? `${form.salaryMin || "-"} - ${form.salaryMax || "-"} BDT / ${form.salaryPeriod === "YEARLY" ? "year" : "month"}${
          form.salaryNegotiable ? " (negotiable)" : ""
        }`
      : "Not disclosed";

  return (
    <div className={`card ${styles.previewCard}`}>
      <p className="badge badge-warning" style={{ marginBottom: "var(--space-3)" }}>
        Preview — this is how seekers will see your job once it&apos;s approved
      </p>
      <h1 style={{ marginBottom: 4 }}>{form.title || "Untitled job"}</h1>
      <p className={styles.previewMeta}>
        {companyName} · {category?.name ?? "No category"} ·{" "}
        {formatEnumLabel(form.employmentType)}
        {form.isRemote ? " · Remote" : district ? ` · ${district.name}` : ""}
      </p>

      <p>
        <strong>Deadline:</strong> {form.deadline || "Not set"} ·{" "}
        <strong>Vacancies:</strong> {form.vacancyCount || "Not specified"}
      </p>
      <p>
        <strong>Experience:</strong> {form.experienceMinYears || "0"}–
        {form.experienceMaxYears || "Any"} years ·{" "}
        <strong>Education:</strong>{" "}
        {form.educationLevel ? formatEnumLabel(form.educationLevel) : "Not specified"}
      </p>
      <p>
        <strong>Salary:</strong> {salaryLine}
      </p>

      <h3>Description</h3>
      <p style={{ whiteSpace: "pre-wrap" }}>{form.description || "—"}</p>
      <h3>Responsibilities</h3>
      <p style={{ whiteSpace: "pre-wrap" }}>{form.responsibilities || "—"}</p>
      <h3>Requirements</h3>
      <p style={{ whiteSpace: "pre-wrap" }}>{form.requirements || "—"}</p>
      {form.benefits && (
        <>
          <h3>Benefits</h3>
          <p style={{ whiteSpace: "pre-wrap" }}>{form.benefits}</p>
        </>
      )}
      {form.genderPreference && (
        <p className={styles.previewMeta}>
          Preference: {formatEnumLabel(form.genderPreference)} — {form.preferenceJustification}
        </p>
      )}

      <p className={styles.previewMeta} style={{ marginTop: "var(--space-6)" }}>
        Never pay to apply for a job on HireFlow.
      </p>
    </div>
  );
}
