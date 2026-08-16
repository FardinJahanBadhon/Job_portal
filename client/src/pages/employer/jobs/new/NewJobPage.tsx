import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../../../lib/api";
import type { Category, Job } from "../../../../lib/types";
import styles from "../../employer.module.css";

export function NewJobPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories)
      .catch(() => setError("Could not load categories"));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch("/api/employer/jobs", {
        method: "POST",
        body: JSON.stringify({ title, categoryId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Could not create job");
        return;
      }
      const job: Job = await res.json();
      navigate(`/employer/jobs/${job.id}`);
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={`container ${styles.page}`} style={{ maxWidth: 480 }}>
      <h1>Post a new job</h1>
      <form onSubmit={handleSubmit} className={`card ${styles.section}`}>
        {error && <p className="error-text">{error}</p>}
        <div className="field">
          <label>Job title</label>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field">
          <label>Category</label>
          <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary" disabled={submitting || !categoryId}>
          {submitting ? "Creating…" : "Continue"}
        </button>
      </form>
    </div>
  );
}
