import { Link } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";

export function SeekerDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="container">
      <h1>Seeker dashboard</h1>
      <p>Logged in as {user?.email}.</p>
      <p>
        <Link to="/jobs" className="btn btn-primary">
          Browse jobs
        </Link>{" "}
        <Link to="/seeker/applications" className="btn btn-secondary">
          My applications
        </Link>{" "}
        <Link to="/seeker/saved-jobs" className="btn btn-secondary">
          Saved jobs
        </Link>{" "}
        <Link to="/seeker/profile" className="btn btn-secondary">
          Edit my profile & CV
        </Link>{" "}
        <Link to="/seeker/settings" className="btn btn-secondary">
          Account settings
        </Link>
      </p>
    </div>
  );
}
