import { Link, Outlet } from "react-router-dom";
import styles from "./RootLayout.module.css";
import { useAuth } from "../lib/AuthContext";
import { dashboardPathForRole } from "../lib/roles";
import { LogoutButton } from "./LogoutButton";
import { ImpersonationBanner } from "./ImpersonationBanner";
import logoIcon from "../image/hireflow-icon.png";

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.5l.4-3H13.5V8.5c0-.87.24-1.46 1.5-1.46h1.6V4.35A21 21 0 0 0 14.3 4.2c-2.24 0-3.8 1.37-3.8 3.87V10.5H8v3h2.5V21h3Z" />
    </svg>
  );
}

function TwitterIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 5.9c-.7.3-1.5.6-2.3.7a4 4 0 0 0 1.7-2.2 8 8 0 0 1-2.5 1 4 4 0 0 0-6.9 3.6A11.4 11.4 0 0 1 3.6 4.6a4 4 0 0 0 1.2 5.3 4 4 0 0 1-1.8-.5v.1a4 4 0 0 0 3.2 3.9 4 4 0 0 1-1.8.1 4 4 0 0 0 3.7 2.8A8 8 0 0 1 2 17.9a11.3 11.3 0 0 0 6.1 1.8c7.3 0 11.3-6 11.3-11.3v-.5A8 8 0 0 0 22 5.9Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.94 8.5H3.56V20.5h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.5 20.5h-3.37v-6.3c0-1.5-.03-3.44-2.1-3.44-2.1 0-2.42 1.64-2.42 3.33v6.41H9.24V8.5h3.24v1.64h.05c.45-.85 1.55-1.75 3.2-1.75 3.42 0 4.77 2.25 4.77 5.18v6.93Z" />
    </svg>
  );
}

export function RootLayout() {
  const { user } = useAuth();

  return (
    <>
      {user?.impersonating && <ImpersonationBanner targetEmail={user.email} />}
      <header className={styles.header}>
        <div className={`container ${styles.headerInner}`}>
          <Link to="/" className={styles.brand}>
            <img src={logoIcon} alt="" className={styles.brandIcon} />
            <span>
              Hire<span className={styles.brandAccent}>Flow</span>
            </span>
          </Link>
          <nav className={styles.nav}>
            <Link to="/" className={styles.navLink}>
              Home
            </Link>
            <Link to="/jobs" className={styles.navLink}>
              Find Jobs
            </Link>
          </nav>
          <div className={styles.actions}>
            {user ? (
              <>
                <Link to={dashboardPathForRole(user.role)} className={styles.navLink}>
                  {user.email}
                </Link>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link to="/login" className={styles.navLink}>
                  Log in
                </Link>
                <Link to="/register" className="btn btn-accent">
                  Post a Job
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <div className={`container ${styles.footerInner}`}>
          <p className={styles.footerCopy}>&copy; {new Date().getFullYear()} HireFlow. All rights reserved.</p>
          <div className={styles.footerSocial}>
            <a href="#" aria-label="Facebook">
              <FacebookIcon />
            </a>
            <a href="#" aria-label="Twitter">
              <TwitterIcon />
            </a>
            <a href="#" aria-label="Instagram">
              <InstagramIcon />
            </a>
            <a href="#" aria-label="LinkedIn">
              <LinkedInIcon />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
