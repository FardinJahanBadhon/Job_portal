import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { apiFetch } from "../lib/api";
import { useAuth } from "../lib/AuthContext";

export function LogoutButton() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } finally {
      setLoading(false);
      await refresh();
      navigate("/");
    }
  }

  return (
    <button type="button" className="btn btn-secondary" onClick={handleLogout} disabled={loading}>
      {loading ? "Logging out…" : "Log out"}
    </button>
  );
}
