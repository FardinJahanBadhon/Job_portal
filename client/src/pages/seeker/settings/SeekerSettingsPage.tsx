import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../../lib/api";
import { useAuth } from "../../../lib/AuthContext";

export function SeekerSettingsPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const [busy, setBusy] = useState<"deactivate" | "export" | "delete" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState("");

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordError(null);
    setPasswordMessage(null);
    try {
      const res = await apiFetch("/api/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPasswordError(data.error ?? "Could not change password");
        return;
      }
      setPasswordMessage(data.message ?? "Password changed.");
      setCurrentPassword("");
      setNewPassword("");
    } catch {
      setPasswordError("Could not reach the server. Please try again.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleDeactivate() {
    if (!confirm("Deactivate your account? Your profile will be hidden until you log in again.")) {
      return;
    }
    setBusy("deactivate");
    setActionError(null);
    try {
      const res = await apiFetch("/api/auth/deactivate", { method: "POST" });
      if (!res.ok) {
        setActionError("Could not deactivate account");
        return;
      }
      await refresh();
      navigate("/");
    } catch {
      setActionError("Could not reach the server. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function handleExport() {
    setBusy("export");
    setActionError(null);
    try {
      const res = await apiFetch("/api/account/export");
      if (!res.ok) {
        setActionError("Could not export your data");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "job-portal-data-export.json";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setActionError("Could not reach the server. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete() {
    setBusy("delete");
    setActionError(null);
    try {
      const res = await apiFetch("/api/account", { method: "DELETE" });
      if (!res.ok) {
        setActionError("Could not delete account");
        return;
      }
      await refresh();
      navigate("/");
    } catch {
      setActionError("Could not reach the server. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 560, padding: "var(--space-6) var(--space-4)" }}>
      <h1>Account settings</h1>

      <form onSubmit={handleChangePassword} className="card" style={{ padding: "var(--space-6)", marginBottom: "var(--space-6)" }}>
        <h2 style={{ marginTop: 0 }}>Change password</h2>
        {passwordError && <p className="error-text">{passwordError}</p>}
        {passwordMessage && <p style={{ color: "var(--color-success)" }}>{passwordMessage}</p>}

        <div className="field">
          <label>Current password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div className="field">
          <label>New password</label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={savingPassword}>
          {savingPassword ? "Saving…" : "Change password"}
        </button>
      </form>

      <div className="card" style={{ padding: "var(--space-6)", marginBottom: "var(--space-6)" }}>
        <h2 style={{ marginTop: 0 }}>Your data</h2>
        <p style={{ color: "var(--color-text-muted)" }}>
          Download a copy of your profile data as JSON.
        </p>
        <button type="button" className="btn btn-secondary" onClick={handleExport} disabled={busy === "export"}>
          {busy === "export" ? "Preparing…" : "Export my data"}
        </button>
      </div>

      {actionError && <p className="error-text">{actionError}</p>}

      <div className="card" style={{ padding: "var(--space-6)", marginBottom: "var(--space-6)" }}>
        <h2 style={{ marginTop: 0 }}>Deactivate account</h2>
        <p style={{ color: "var(--color-text-muted)" }}>
          Hides your profile from employers and search. Your data is kept — log in again any
          time to reactivate.
        </p>
        <button type="button" className="btn btn-secondary" onClick={handleDeactivate} disabled={busy === "deactivate"}>
          {busy === "deactivate" ? "Deactivating…" : "Deactivate account"}
        </button>
      </div>

      <div className="card" style={{ padding: "var(--space-6)", borderColor: "var(--color-danger)" }}>
        <h2 style={{ marginTop: 0, color: "var(--color-danger)" }}>Delete account</h2>
        <p style={{ color: "var(--color-text-muted)" }}>
          Permanently deletes your account and all profile data. This cannot be undone. Export
          your data first if you want to keep a copy.
        </p>
        <div className="field">
          <label>Type DELETE to confirm</label>
          <input value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} />
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ borderColor: "var(--color-danger)", color: "var(--color-danger)" }}
          disabled={deleteConfirm !== "DELETE" || busy === "delete"}
          onClick={handleDelete}
        >
          {busy === "delete" ? "Deleting…" : "Permanently delete my account"}
        </button>
      </div>
    </div>
  );
}
