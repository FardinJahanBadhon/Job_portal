import { Router } from "express";
import { listCategories, listDistricts } from "../repositories/masterData.js";

export const masterDataRouter = Router();

masterDataRouter.get("/categories", async (_req, res) => {
  res.json(await listCategories());
});

masterDataRouter.get("/districts", async (_req, res) => {
  res.json(await listDistricts());
});
