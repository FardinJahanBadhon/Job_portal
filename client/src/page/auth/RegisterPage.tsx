import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiFetch } from "../../lib/api";
import { useAuth } from "../../lib/AuthContext";
import { dashboardPathForRole, type Role } from "../../lib/roles";
import "../../style/auth/RegisterPage.css";
import { PasswordField } from "../../component/PasswordField";

export function RegisterPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [role, setRole] = useState<Extract<Role, "SEEKER" | "EMPLOYER">>("SEEKER");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const payload =
      role === "SEEKER"
        ? { role, email, phone: phone || undefined, password, fullName }
        : { role, email, phone: phone || undefined, password, companyName };

    try {
      const res = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Registration failed");
        return;
      }
      const data = (await res.json()) as { role: Role };
      await refresh();
      navigate(dashboardPathForRole(data.role));
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="register-page">
      <div className="card">
        <h1 className="title">Create your account</h1>
        <p className="subtitle">Find jobs or hire talent — pick your account type.</p>

        <div className="role-toggle">
          <button
            type="button"
            className={`role-button ${role === "SEEKER" ? "role-button-active" : ""}`}
            onClick={() => setRole("SEEKER")}
          >
            Job Seeker
          </button>
          <button
            type="button"
            className={`role-button ${role === "EMPLOYER" ? "role-button-active" : ""}`}
            onClick={() => setRole("EMPLOYER")}
          >
            Employer
          </button>
        </div>

        {error && <p className="error-text form-error">{error}</p>}

        <form onSubmit={handleSubmit}>
          {role === "SEEKER" ? (
            <div className="field">
              <label htmlFor="fullName" className="sr-only">
                Full name
              </label>
              <input
                id="fullName"
                required
                placeholder="Full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          ) : (
            <div className="field">
              <label htmlFor="companyName" className="sr-only">
                Company name
              </label>
              <input
                id="companyName"
                required
                placeholder="Company name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
          )}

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

          <div className="field">
            <label htmlFor="phone" className="sr-only">
              Phone (optional)
            </label>
            <input
              id="phone"
              placeholder="Phone (optional)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <PasswordField
            id="password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            minLength={8}
          />

          <button type="submit" className="btn btn-accent submit-btn" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="footer-link">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
