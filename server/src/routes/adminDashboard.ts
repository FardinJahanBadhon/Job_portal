import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import { countSignupsSince, countSignupsBetween, countUsers, countActiveUsers } from "../repositories/users.js";
import { countJobsByStatus, countPublishedJobsByCategory, listTopJobsByApplicants } from "../repositories/jobs.js";
import {
  countApplicationsSince,
  countApplicationsBetween,
  countApplicationsByMonth,
  listRecentApplications,
} from "../repositories/applications.js";
import { countCompaniesByVerificationStatus } from "../repositories/companies.js";
import { countOpenFraudReports } from "../repositories/fraudReports.js";
import { listAuditLog } from "../repositories/auditLog.js";

export const adminDashboardRouter = Router();

adminDashboardRouter.use(requireAuth, requireRole("ADMIN"));

function daysAgo(n: number): Date {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}

/** Percentage change from `previous` to `current`, or null when there's no baseline to compare against. */
function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

adminDashboardRouter.get("/", async (_req, res) => {
  const [
    signupsToday,
    signupsWeek,
    signupsMonth,
    applicationsToday,
    applicationsWeek,
    applicationsMonth,
    publishedJobs,
    pendingJobs,
    pendingCompanies,
    openFraudReports,
    totalUsers,
    activeUsers,
    applicationsByMonth,
    jobsByCategory,
    topJobs,
    recentApplications,
    signupsPrevWeek,
    applicationsPrevMonth,
  ] = await Promise.all([
    countSignupsSince(daysAgo(1)),
    countSignupsSince(daysAgo(7)),
    countSignupsSince(daysAgo(30)),
    countApplicationsSince(daysAgo(1)),
    countApplicationsSince(daysAgo(7)),
    countApplicationsSince(daysAgo(30)),
    countJobsByStatus("PUBLISHED"),
    countJobsByStatus("PENDING"),
    countCompaniesByVerificationStatus("PENDING"),
    countOpenFraudReports(),
    countUsers(),
    countActiveUsers(),
    countApplicationsByMonth(7),
    countPublishedJobsByCategory(4),
    listTopJobsByApplicants(5),
    listRecentApplications(5),
    countSignupsBetween(daysAgo(14), daysAgo(7)),
    countApplicationsBetween(daysAgo(60), daysAgo(30)),
  ]);

  res.json({
    signups: { today: signupsToday, week: signupsWeek, month: signupsMonth },
    applications: { today: applicationsToday, week: applicationsWeek, month: applicationsMonth },
    activeJobs: publishedJobs,
    pendingJobModeration: pendingJobs,
    pendingCompanyVerification: pendingCompanies,
    openFraudReports,
    totalUsers,
    activeUsers,
    applicationsByMonth,
    jobsByCategory,
    topJobs,
    recentApplications,
    signupsWeekChangePct: percentChange(signupsWeek, signupsPrevWeek),
    applicationsMonthChangePct: percentChange(applicationsMonth, applicationsPrevMonth),
  });
});

adminDashboardRouter.get("/audit-log", async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = 50;
  const entries = await listAuditLog(pageSize, (page - 1) * pageSize);
  res.json(
    entries.map((e) => ({
      id: e.id,
      adminEmail: e.admin_email,
      action: e.action,
      targetType: e.target_type,
      targetId: e.target_id,
      note: e.note,
      createdAt: e.created_at,
    })),
  );
});
