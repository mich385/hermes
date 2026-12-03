import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between px-4 py-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 no-underline"
          aria-label="Hermes Dispatch home"
        >
          <img
            src="/hermes-logo.jpg"
            alt="Hermes Dispatch"
            className="h-8 w-8 object-contain sm:h-9 sm:w-9"
          />
          <span className="font-heading text-[17px] font-bold tracking-[-0.02em] text-text">
            HERMES DISPATCH
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link
            to="/"
            className="text-[14px] font-medium text-text underline underline-offset-4 transition-colors duration-150 hover:text-muted"
          >
            Track Parcel
          </Link>

          {user ? (
            <div className="flex items-center gap-4">
              <Link
                to={dashboardPath}
                className="text-[14px] font-medium text-text underline underline-offset-4 transition-colors duration-150 hover:text-muted"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-[2px] border border-border bg-transparent px-3 py-1.5 text-[14px] font-medium text-text transition-colors duration-150 hover:border-accent"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-[2px] bg-accent px-4 py-1.5 text-[14px] font-medium text-on-accent no-underline transition-opacity duration-150 hover:opacity-90"
            >
              Login / Register
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
