import { useState } from "react";
import { apiFetch, apiUrl } from "../lib/api";
import type { SeekerProfile } from "../lib/types";
import "../style/component/CvUpload.css";

export function CvUpload({
  profile,
  onSaved,
}: {
  profile: SeekerProfile;
  onSaved: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("cv", file);
      const res = await apiFetch("/api/profile/cv-upload", { method: "POST", body: formData });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Could not upload your CV");
        return;
      }
      onSaved();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="card cv-upload section">
      <div className="section-header">
        <h2>Your CV</h2>
      </div>
      <p className="item-meta">Upload your CV as a PDF so it can be viewed right in the browser.</p>

      {error && <p className="error-text">{error}</p>}

      {profile.cvUrl && (
        <p className="cv-current">
          Current file:{" "}
          <a href={apiUrl(profile.cvUrl)} target="_blank" rel="noopener noreferrer">
            {profile.cvOriginalName ?? "View CV"}
          </a>
        </p>
      )}

      <div className="field">
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          disabled={uploading}
        />
        <p className="item-meta">PDF only. Max 10MB.</p>
      </div>

      {uploading && <p>Uploading…</p>}
    </div>
  );
}
