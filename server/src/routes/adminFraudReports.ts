import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import {
  listFraudReports,
  getFraudReportById,
  resolveFraudReport,
} from "../repositories/fraudReports.js";
import { writeAuditLog } from "../repositories/auditLog.js";
import { resolveFraudReportSchema } from "../validation/admin.js";
import type { FraudReportStatus } from "../types.js";

export const adminFraudReportsRouter = Router();

adminFraudReportsRouter.use(requireAuth, requireRole("ADMIN"));

adminFraudReportsRouter.get("/", async (req, res) => {
  const status = (req.query.status as FraudReportStatus) || "OPEN";
  const reports = await listFraudReports(status);
  res.json(
    reports.map((r) => ({
      id: r.id,
      jobId: r.job_id,
      jobTitle: r.job_title,
      jobSlug: r.job_slug,
      companyName: r.company_name,
      reason: r.reason,
      status: r.status,
      createdAt: r.created_at,
      resolvedAt: r.resolved_at,
    })),
  );
});

adminFraudReportsRouter.post("/:id/resolve", async (req, res) => {
  const report = await getFraudReportById(req.params.id as string);
  if (!report) {
    res.status(404).json({ error: "Report not found" });
    return;
  }
  const parsed = resolveFraudReportSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }
  await resolveFraudReport(report.id, parsed.data.status);
  await writeAuditLog(
    req.user!.id,
    `fraud-report.${parsed.data.status.toLowerCase()}`,
    "FraudReport",
    report.id,
    report.reason,
  );
  res.json({ id: report.id, status: parsed.data.status });
});
