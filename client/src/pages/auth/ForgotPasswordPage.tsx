import { useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../lib/api";
import styles from "./auth.module.css";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSubmitting(true);

    try {
      const res = await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }
      setMessage(data.message ?? "If that email is registered, a reset link has been sent.");
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <h1 className={styles.title}>Forgot password</h1>
        <p className={styles.subtitle}>
          We&apos;ll send a reset link to your email if an account exists.
        </p>

        {error && <p className={`error-text ${styles.formError}`}>{error}</p>}
        {message && <p className={styles.formSuccess}>{message}</p>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email" className="sr-only">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button type="submit" className={`btn btn-accent ${styles.submitBtn}`} disabled={submitting}>
            {submitting ? "Sending…" : "Send reset link"}
          </button>
        </form>

        <p className={styles.footerLink}>
          <Link to="/login">Back to login</Link>
        </p>
      </div>
    </div>
  );
}
