import { Routes, Route } from "react-router-dom";
import { RootLayout } from "./component/RootLayout";
import { SeekerLayout } from "./component/SeekerLayout";
import { ProtectedRoute } from "./lib/ProtectedRoute";
import { GuestOnlyRoute } from "./lib/GuestOnlyRoute";
import { HomePage } from "./page/HomePage";
import { JobSearchPage } from "./page/jobs/JobSearchPage";
import { JobDetailPage } from "./page/jobs/JobDetailPage";
import { CompanyProfilePage } from "./page/jobs/CompanyProfilePage";
import { LoginPage } from "./page/auth/LoginPage";
import { RegisterPage } from "./page/auth/RegisterPage";
import { ForgotPasswordPage } from "./page/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "./page/auth/ResetPasswordPage";
import { SeekerDashboardPage } from "./page/seeker/SeekerDashboardPage";
import { SeekerProfilePage } from "./page/seeker/SeekerProfilePage";
import { SeekerSettingsPage } from "./page/seeker/SeekerSettingsPage";
import { MyApplicationsPage } from "./page/seeker/MyApplicationsPage";
import { SavedJobsPage } from "./page/seeker/SavedJobsPage";
import { EmployerDashboardPage } from "./page/employer/EmployerDashboardPage";
import { EmployerCompanyPage } from "./page/employer/EmployerCompanyPage";
import { EmployerJobsPage } from "./page/employer/EmployerJobsPage";
import { NewJobPage } from "./page/employer/NewJobPage";
import { EditJobPage } from "./page/employer/EditJobPage";
import { ApplicantListPage } from "./page/employer/ApplicantListPage";
import { ApplicantDetailPage } from "./page/employer/ApplicantDetailPage";
import { AdminDashboardPage } from "./page/admin/AdminDashboardPage";
import { AdminJobsPage } from "./page/admin/AdminJobsPage";
import { AdminCompaniesPage } from "./page/admin/AdminCompaniesPage";
import { AdminFraudReportsPage } from "./page/admin/AdminFraudReportsPage";
import { AdminUsersPage } from "./page/admin/AdminUsersPage";
import { AdminMasterDataPage } from "./page/admin/AdminMasterDataPage";
import { AdminAuditLogPage } from "./page/admin/AdminAuditLogPage";

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/jobs" element={<JobSearchPage />} />
        <Route path="/jobs/:slug" element={<JobDetailPage />} />
        <Route path="/companies/:id" element={<CompanyProfilePage />} />

        <Route
          path="/login"
          element={
            <GuestOnlyRoute>
              <LoginPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestOnlyRoute>
              <RegisterPage />
            </GuestOnlyRoute>
          }
        />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route
          element={
            <ProtectedRoute roles={["SEEKER"]}>
              <SeekerLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/seeker" element={<SeekerDashboardPage />} />
          <Route path="/seeker/profile" element={<SeekerProfilePage />} />
          <Route path="/seeker/settings" element={<SeekerSettingsPage />} />
          <Route path="/seeker/applications" element={<MyApplicationsPage />} />
          <Route path="/seeker/saved-jobs" element={<SavedJobsPage />} />
        </Route>

        <Route
          path="/employer"
          element={
            <ProtectedRoute roles={["EMPLOYER"]}>
              <EmployerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/company"
          element={
            <ProtectedRoute roles={["EMPLOYER"]}>
              <EmployerCompanyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/jobs"
          element={
            <ProtectedRoute roles={["EMPLOYER"]}>
              <EmployerJobsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/jobs/new"
          element={
            <ProtectedRoute roles={["EMPLOYER"]}>
              <NewJobPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/jobs/:id"
          element={
            <ProtectedRoute roles={["EMPLOYER"]}>
              <EditJobPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/jobs/:id/applicants"
          element={
            <ProtectedRoute roles={["EMPLOYER"]}>
              <ApplicantListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employer/jobs/:id/applicants/:applicationId"
          element={
            <ProtectedRoute roles={["EMPLOYER"]}>
              <ApplicantDetailPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/jobs"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminJobsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/companies"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminCompaniesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/fraud-reports"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminFraudReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/master-data"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminMasterDataPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/audit-log"
          element={
            <ProtectedRoute roles={["ADMIN"]}>
              <AdminAuditLogPage />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}
