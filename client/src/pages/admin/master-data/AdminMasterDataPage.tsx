import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../../../lib/api";
import type { Category, District } from "../../../lib/types";
import styles from "../../employer/employer.module.css";

export function AdminMasterDataPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);

  const [newCategory, setNewCategory] = useState("");
  const [newDistrictName, setNewDistrictName] = useState("");
  const [newDistrictDivision, setNewDistrictDivision] = useState("");

  const load = useCallback(async () => {
    const [c, d] = await Promise.all([
      apiFetch("/api/admin/categories"),
      apiFetch("/api/admin/districts"),
    ]);
    if (c.ok) setCategories(await c.json());
    if (d.ok) setDistricts(await d.json());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial client-side fetch
    load();
  }, [load]);

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategory.trim()) return;
    await apiFetch("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify({ name: newCategory }),
    });
    setNewCategory("");
    load();
  }

  async function deleteCategory(id: string) {
    if (!confirm("Delete this category?")) return;
    await apiFetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    load();
  }

  async function addDistrict(e: React.FormEvent) {
    e.preventDefault();
    if (!newDistrictName.trim() || !newDistrictDivision.trim()) return;
    await apiFetch("/api/admin/districts", {
      method: "POST",
      body: JSON.stringify({ name: newDistrictName, division: newDistrictDivision }),
    });
    setNewDistrictName("");
    setNewDistrictDivision("");
    load();
  }

  async function deleteDistrict(id: string) {
    if (!confirm("Delete this district?")) return;
    await apiFetch(`/api/admin/districts/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className={`container ${styles.page}`}>
      <h1>Master data</h1>

      <div className={`card ${styles.section}`}>
        <h2 style={{ marginTop: 0 }}>Categories</h2>
        {categories.map((c) => (
          <div key={c.id} className={styles.itemCard}>
            <span>{c.name}</span>
            <button type="button" style={{ color: "var(--color-danger)", background: "none", border: "none", cursor: "pointer" }} onClick={() => deleteCategory(c.id)}>
              Delete
            </button>
          </div>
        ))}
        <form onSubmit={addCategory} className={styles.actionsRow}>
          <input
            placeholder="New category name"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Add
          </button>
        </form>
      </div>

      <div className={`card ${styles.section}`}>
        <h2 style={{ marginTop: 0 }}>Districts</h2>
        {districts.map((d) => (
          <div key={d.id} className={styles.itemCard}>
            <span>
              {d.name} ({d.division})
            </span>
            <button type="button" style={{ color: "var(--color-danger)", background: "none", border: "none", cursor: "pointer" }} onClick={() => deleteDistrict(d.id)}>
              Delete
            </button>
          </div>
        ))}
        <form onSubmit={addDistrict} className={styles.actionsRow}>
          <input
            placeholder="District name"
            value={newDistrictName}
            onChange={(e) => setNewDistrictName(e.target.value)}
          />
          <input
            placeholder="Division"
            value={newDistrictDivision}
            onChange={(e) => setNewDistrictDivision(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Add
          </button>
        </form>
      </div>
    </div>
  );
}
