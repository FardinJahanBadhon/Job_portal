import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../../../lib/api";
import type { Category, District, Job } from "../../../../lib/types";
import styles from "../../employer.module.css";
import { BasicsStep } from "./BasicsStep";
import { RequirementsStep } from "./RequirementsStep";
import { CompensationStep } from "./CompensationStep";
import { PreviewStep } from "./PreviewStep";
import { jobToFormState, formStateToPayload, type JobFormState } from "./wizardTypes";

const STEPS = ["Basics", "Requirements", "Compensation", "Preview"] as const;

export function EditJobPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [form, setForm] = useState<JobFormState | null>(null);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    try {
      const [jobRes, categoriesRes, districtsRes, companyRes] = await Promise.all([
        apiFetch(`/api/employer/jobs/${id}`),
        apiFetch("/api/categories"),
        apiFetch("/api/districts"),
        apiFetch("/api/employer/company"),
      ]);
      if (!jobRes.ok) {
        setError("Job not found");
        return;
      }
      const jobData: Job = await jobRes.json();
      setJob(jobData);
      setForm(jobToFormState(jobData));
      setCategories(await categoriesRes.json());
      setDistricts(await districtsRes.json());
      if (companyRes.ok) {
        const company = await companyRes.json();
        setCompanyName(company.name);
      }
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial client-side fetch
    load();
  }, [load]);

  function set<K extends keyof JobFormState>(key: K, value: JobFormState[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
    setSaved(false);
  }

  async function saveDraft(): Promise<boolean> {
    if (!form) return false;
    setSaving(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/employer/jobs/${id}`, {
        method: "PUT",
        body: JSON.stringify(formStateToPayload(form)),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Could not save job");
        return false;
      }
      setJob(await res.json());
      setSaved(true);
      return true;
    } catch {
      setError("Could not reach the server. Please try again.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitForReview() {
    const ok = await saveDraft();
    if (!ok) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/employer/jobs/${id}/submit`, { method: "POST" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(
          data.missingFields
            ? `Missing: ${data.missingFields.join(", ")}`
            : (data.error ?? "Could not submit for review"),
        );
        return;
      }
      navigate("/employer/jobs");
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="container">
        <p>Loading…</p>
      </div>
    );
  }

  if (!job || !form) {
    return (
      <div className="container">
        <p className="error-text">{error ?? "Job not found"}</p>
      </div>
    );
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.headerRow}>
        <h1>{job.title || "New job"}</h1>
        <span className="badge badge-warning">{job.status}</span>
      </div>

      {error && <p className="error-text">{error}</p>}
      {saved && <p style={{ color: "var(--color-success)" }}>Draft saved.</p>}

      <div className={styles.stepper}>
        {STEPS.map((label, i) => (
          <button
            key={label}
            type="button"
            className={`${styles.step} ${step === i ? styles.stepActive : ""}`}
            onClick={() => setStep(i)}
          >
            {i + 1}. {label}
          </button>
        ))}
      </div>

      {step === 0 && (
        <div className={`card ${styles.section}`}>
          <BasicsStep form={form} set={set} categories={categories} districts={districts} />
        </div>
      )}
      {step === 1 && (
        <div className={`card ${styles.section}`}>
          <RequirementsStep form={form} set={set} />
        </div>
      )}
      {step === 2 && (
        <div className={`card ${styles.section}`}>
          <CompensationStep form={form} set={set} />
        </div>
      )}
      {step === 3 && (
        <PreviewStep
          form={form}
          categories={categories}
          districts={districts}
          companyName={companyName}
        />
      )}

      <div className={styles.actionsRow}>
        {step > 0 && (
          <button type="button" className="btn btn-secondary" onClick={() => setStep(step - 1)}>
            Back
          </button>
        )}
        {step < STEPS.length - 1 && (
          <button type="button" className="btn btn-secondary" onClick={() => setStep(step + 1)}>
            Next
          </button>
        )}
        <button type="button" className="btn btn-secondary" onClick={saveDraft} disabled={saving}>
          {saving ? "Saving…" : "Save as draft"}
        </button>
        {(job.status === "DRAFT" || job.status === "REJECTED") && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSubmitForReview}
            disabled={submitting}
          >
            {submitting ? "Submitting…" : "Submit for review"}
          </button>
        )}
      </div>
    </div>
  );
}
