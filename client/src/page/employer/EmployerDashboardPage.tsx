import { Link } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";

export function EmployerDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="container">
      <h1>Employer dashboard</h1>
      <p>Logged in as {user?.email}.</p>
      <p>
        <Link to="/employer/company" className="btn btn-primary">
          Company profile
        </Link>{" "}
        <Link to="/employer/jobs" className="btn btn-secondary">
          My jobs
        </Link>
      </p>
    </div>
  );
}
