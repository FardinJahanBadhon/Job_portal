import "dotenv/config";
import path from "node:path";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { healthRouter } from "./routes/health.js";
import { authRouter } from "./routes/auth.js";
import { accountRouter } from "./routes/account.js";
import { profileRouter } from "./routes/profile.js";
import { masterDataRouter } from "./routes/masterData.js";
import { companyRouter } from "./routes/company.js";
import { employerJobsRouter } from "./routes/employerJobs.js";
import { publicJobsRouter } from "./routes/publicJobs.js";
import { publicCompanyRouter } from "./routes/publicCompany.js";
import { myApplicationsRouter } from "./routes/myApplications.js";
import { mySavedJobsRouter } from "./routes/mySavedJobs.js";
import { employerApplicantsRouter } from "./routes/employerApplicants.js";
import { adminJobsRouter } from "./routes/adminJobs.js";
import { adminCompaniesRouter } from "./routes/adminCompanies.js";
import { adminFraudReportsRouter } from "./routes/adminFraudReports.js";
import { adminUsersRouter } from "./routes/adminUsers.js";
import { adminMasterDataRouter } from "./routes/adminMasterData.js";
import { adminDashboardRouter } from "./routes/adminDashboard.js";
import { impersonationRouter } from "./routes/impersonation.js";
import { UPLOADS_ROOT } from "./lib/storage/index.js";

const app = express();

const port = Number(process.env.PORT ?? 4000);
const clientUrl = process.env.CLIENT_URL ?? "http://localhost:3000";

app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(
  "/uploads",
  express.static(UPLOADS_ROOT, {
    setHeaders: (res, filePath) => {
      if (filePath.startsWith(path.join(UPLOADS_ROOT, "cvs") + path.sep)) {
        res.setHeader("Content-Disposition", "inline");
      }
    },
  }),
);

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/account", accountRouter);
app.use("/api/profile", profileRouter);
app.use("/api", masterDataRouter);
app.use("/api/employer/company", companyRouter);
app.use("/api/employer/jobs/:jobId/applicants", employerApplicantsRouter);
app.use("/api/employer/jobs", employerJobsRouter);
app.use("/api/applications", myApplicationsRouter);
app.use("/api/saved-jobs", mySavedJobsRouter);
app.use("/api/companies", publicCompanyRouter);
app.use("/api/jobs", publicJobsRouter);
app.use("/api/impersonation", impersonationRouter);
app.use("/api/admin/jobs", adminJobsRouter);
app.use("/api/admin/companies", adminCompaniesRouter);
app.use("/api/admin/fraud-reports", adminFraudReportsRouter);
app.use("/api/admin/users", adminUsersRouter);
app.use("/api/admin/dashboard", adminDashboardRouter);
app.use("/api/admin", adminMasterDataRouter);

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
