import { Routes, Route } from "react-router-dom";
import { RootLayout } from "./layout/RootLayout";
import { ProtectedRoute } from "./lib/ProtectedRoute";
import { GuestOnlyRoute } from "./lib/GuestOnlyRoute";
import { HomePage } from "./pages/HomePage";
import { JobSearchPage } from "./pages/jobs/JobSearchPage";
import { JobDetailPage } from "./pages/jobs/JobDetailPage";
import { CompanyProfilePage } from "./pages/companies/CompanyProfilePage";
import { LoginPage } from "./pages/auth/LoginPage";
import { RegisterPage } from "./pages/auth/RegisterPage";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/auth/ResetPasswordPage";
import { SeekerDashboardPage } from "./pages/seeker/SeekerDashboardPage";
import { SeekerProfilePage } from "./pages/seeker/profile/SeekerProfilePage";
import { SeekerSettingsPage } from "./pages/seeker/settings/SeekerSettingsPage";
import { MyApplicationsPage } from "./pages/seeker/applications/MyApplicationsPage";
import { SavedJobsPage } from "./pages/seeker/saved-jobs/SavedJobsPage";
import { EmployerDashboardPage } from "./pages/employer/EmployerDashboardPage";
import { EmployerCompanyPage } from "./pages/employer/company/EmployerCompanyPage";
import { EmployerJobsPage } from "./pages/employer/jobs/EmployerJobsPage";
import { NewJobPage } from "./pages/employer/jobs/new/NewJobPage";
import { EditJobPage } from "./pages/employer/jobs/edit/EditJobPage";
import { ApplicantListPage } from "./pages/employer/jobs/applicants/ApplicantListPage";
import { ApplicantDetailPage } from "./pages/employer/jobs/applicants/ApplicantDetailPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminJobsPage } from "./pages/admin/jobs/AdminJobsPage";
import { AdminCompaniesPage } from "./pages/admin/companies/AdminCompaniesPage";
import { AdminFraudReportsPage } from "./pages/admin/fraud-reports/AdminFraudReportsPage";
import { AdminUsersPage } from "./pages/admin/users/AdminUsersPage";
import { AdminMasterDataPage } from "./pages/admin/master-data/AdminMasterDataPage";
import { AdminAuditLogPage } from "./pages/admin/audit-log/AdminAuditLogPage";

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
          path="/seeker"
          element={
            <ProtectedRoute roles={["SEEKER"]}>
              <SeekerDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seeker/profile"
          element={
            <ProtectedRoute roles={["SEEKER"]}>
              <SeekerProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seeker/settings"
          element={
            <ProtectedRoute roles={["SEEKER"]}>
              <SeekerSettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seeker/applications"
          element={
            <ProtectedRoute roles={["SEEKER"]}>
              <MyApplicationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seeker/saved-jobs"
          element={
            <ProtectedRoute roles={["SEEKER"]}>
              <SavedJobsPage />
            </ProtectedRoute>
          }
        />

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
