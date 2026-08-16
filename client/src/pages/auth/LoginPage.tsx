import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/AuthContext";
import { dashboardPathForRole, type Role } from "../../lib/roles";
import styles from "./auth.module.css";
import { PasswordField } from "./PasswordField";

export function LoginPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [searchParams] = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ identifier, password, rememberMe }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Login failed");
        return;
      }
      const data = (await res.json()) as { role: Role };
      await refresh();
      const redirect = searchParams.get("redirect");
      navigate(redirect || dashboardPathForRole(data.role));
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <h1 className={styles.title}>Log in</h1>
        <p className={styles.subtitle}>Welcome back.</p>

        {error && <p className={`error-text ${styles.formError}`}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="identifier" className="sr-only">
              Email or phone
            </label>
            <input
              id="identifier"
              required
              placeholder="Email or phone"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </div>

          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />

          <label className={styles.checkboxField}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            Remember me
          </label>

          <button type="submit" className={`btn btn-accent ${styles.submitBtn}`} disabled={submitting}>
            {submitting ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className={styles.footerLink}>
          <Link to="/forgot-password">Forgot password?</Link>
        </p>
        <p className={styles.footerLink}>
          Don&apos;t have an account? <Link to="/register">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
