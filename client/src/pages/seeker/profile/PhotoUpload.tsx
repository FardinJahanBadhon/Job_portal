import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { apiFetch, apiUrl } from "../../../lib/api";
import styles from "./profile.module.css";

async function getCroppedBlob(imageSrc: string, cropPixels: Area): Promise<Blob> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = imageSrc;
  });

  const canvas = document.createElement("canvas");
  canvas.width = cropPixels.width;
  canvas.height = cropPixels.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");

  ctx.drawImage(
    image,
    cropPixels.x,
    cropPixels.y,
    cropPixels.width,
    cropPixels.height,
    0,
    0,
    cropPixels.width,
    cropPixels.height,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to crop image"));
    }, "image/jpeg", 0.9);
  });
}

export function PhotoUpload({
  photoUrl,
  onUploaded,
}: {
  photoUrl: string | null;
  onUploaded: () => void;
}) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => setImageSrc(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  const onCropComplete = useCallback((_area: Area, areaPixels: Area) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  async function handleSave() {
    if (!imageSrc || !croppedAreaPixels) return;
    setUploading(true);
    setError(null);
    try {
      const blob = await getCroppedBlob(imageSrc, croppedAreaPixels);
      const formData = new FormData();
      formData.append("photo", blob, "photo.jpg");
      const res = await apiFetch("/api/profile/photo", { method: "POST", body: formData });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Upload failed");
        return;
      }
      setImageSrc(null);
      onUploaded();
    } catch {
      setError("Could not upload photo. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className={`card ${styles.section}`}>
      <div className={styles.sectionHeader}>
        <h2>Profile photo</h2>
      </div>

      {error && <p className="error-text">{error}</p>}

      {imageSrc ? (
        <div>
          <div className={styles.cropperWrap}>
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>
          <div className={styles.actionsRow}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={uploading}
            >
              {uploading ? "Uploading…" : "Save photo"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setImageSrc(null)}
              disabled={uploading}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.photoRow}>
          <img
            src={photoUrl ? apiUrl(photoUrl) : "/avatar-placeholder.svg"}
            alt="Profile"
            className={styles.photoPreview}
          />
          <div>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFileChange} />
            <p className={styles.itemMeta}>JPEG, PNG, or WebP. Max 5MB.</p>
          </div>
        </div>
      )}
    </div>
  );
}
