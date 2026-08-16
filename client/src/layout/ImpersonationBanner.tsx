import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { apiFetch } from "../lib/api";
import { useAuth } from "../lib/AuthContext";

export function ImpersonationBanner({ targetEmail }: { targetEmail: string }) {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [loading, setLoading] = useState(false);

  async function handleReturn() {
    setLoading(true);
    try {
      await apiFetch("/api/impersonation/stop", { method: "POST" });
    } finally {
      setLoading(false);
      await refresh();
      navigate("/admin/users");
    }
  }

  return (
    <div
      style={{
        background: "var(--color-warning)",
        color: "#fff",
        padding: "8px 16px",
        textAlign: "center",
        fontSize: "0.9rem",
      }}
    >
      Viewing as {targetEmail} (impersonating).{" "}
      <button
        type="button"
        onClick={handleReturn}
        disabled={loading}
        style={{
          background: "none",
          border: "1px solid #fff",
          color: "#fff",
          borderRadius: 4,
          padding: "2px 8px",
          cursor: "pointer",
        }}
      >
        {loading ? "Returning…" : "Return to admin"}
      </button>
    </div>
  );
}
