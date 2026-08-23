import { NavLink, Outlet } from "react-router-dom";
import "../style/component/SeekerLayout.css";

const NAV_ITEMS = [
  { to: "/seeker", label: "Overview", end: true },
  { to: "/jobs", label: "Explore Jobs", end: false },
  { to: "/seeker/applications", label: "My Applications", end: false },
  { to: "/seeker/saved-jobs", label: "Saved Jobs", end: false },
  { to: "/seeker/profile", label: "Profile & CV", end: false },
  { to: "/seeker/settings", label: "Settings", end: false },
];

export function SeekerLayout() {
  return (
    <div className="seeker-shell">
      <div className="seeker-shell-inner">
        <aside className="seeker-sidebar">
          <nav className="seeker-nav">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `seeker-nav-link${isActive ? " active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="seeker-content">
          <div className="seeker-content-inner">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
