import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listDistricts,
  createDistrict,
  updateDistrict,
  deleteDistrict,
} from "../repositories/masterData.js";
import { writeAuditLog } from "../repositories/auditLog.js";
import { categorySchema, districtSchema } from "../validation/admin.js";

export const adminMasterDataRouter = Router();

adminMasterDataRouter.use(requireAuth, requireRole("ADMIN"));

adminMasterDataRouter.get("/categories", async (_req, res) => {
  res.json(await listCategories());
});

adminMasterDataRouter.post("/categories", async (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const id = await createCategory(parsed.data.name, parsed.data.parentId ?? null);
  await writeAuditLog(req.user!.id, "category.create", "Category", id, parsed.data.name);
  res.status(201).json(await listCategories());
});

adminMasterDataRouter.put("/categories/:id", async (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const ok = await updateCategory(req.params.id as string, parsed.data.name, parsed.data.parentId ?? null);
  if (!ok) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  await writeAuditLog(req.user!.id, "category.update", "Category", req.params.id as string, parsed.data.name);
  res.json(await listCategories());
});

adminMasterDataRouter.delete("/categories/:id", async (req, res) => {
  const ok = await deleteCategory(req.params.id as string);
  if (!ok) {
    res.status(404).json({ error: "Category not found" });
    return;
  }
  await writeAuditLog(req.user!.id, "category.delete", "Category", req.params.id as string);
  res.json(await listCategories());
});

adminMasterDataRouter.get("/districts", async (_req, res) => {
  res.json(await listDistricts());
});

adminMasterDataRouter.post("/districts", async (req, res) => {
  const parsed = districtSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const id = await createDistrict(parsed.data.name, parsed.data.division);
  await writeAuditLog(req.user!.id, "district.create", "District", id, parsed.data.name);
  res.status(201).json(await listDistricts());
});

adminMasterDataRouter.put("/districts/:id", async (req, res) => {
  const parsed = districtSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const ok = await updateDistrict(req.params.id as string, parsed.data.name, parsed.data.division);
  if (!ok) {
    res.status(404).json({ error: "District not found" });
    return;
  }
  await writeAuditLog(req.user!.id, "district.update", "District", req.params.id as string, parsed.data.name);
  res.json(await listDistricts());
});

adminMasterDataRouter.delete("/districts/:id", async (req, res) => {
  const ok = await deleteDistrict(req.params.id as string);
  if (!ok) {
    res.status(404).json({ error: "District not found" });
    return;
  }
  await writeAuditLog(req.user!.id, "district.delete", "District", req.params.id as string);
  res.json(await listDistricts());
});
