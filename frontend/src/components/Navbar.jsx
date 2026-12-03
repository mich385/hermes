import { useState } from "react";
import { ChevronDown, Menu, UserRound, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    logout();
    setTrackingOpen(false);
    setMobileOpen(false);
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
          onClick={() => setMobileOpen(false)}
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

        <nav className="hidden items-center gap-6 md:flex">
          <div className="relative">
            <button
              type="button"
              onClick={() => setTrackingOpen((open) => !open)}
              className="flex items-center gap-1 rounded-[2px] text-[14px] font-medium text-text no-underline transition-colors duration-150 hover:text-muted"
              aria-expanded={trackingOpen}
              aria-haspopup="menu"
            >
              Tracking
              <ChevronDown
                size={15}
                className={`transition-transform duration-150 ${trackingOpen ? "rotate-180" : ""}`}
              />
            </button>

            {trackingOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full z-50 mt-3 w-44 border border-border bg-surface py-1 shadow-sm"
              >
                <Link
                  to="/"
                  role="menuitem"
                  onClick={() => setTrackingOpen(false)}
                  className="block px-4 py-2 text-[14px] text-text no-underline transition-colors duration-150 hover:bg-bg"
                >
                  Track a Parcel
                </Link>
                {user && (
                  <Link
                    to={dashboardPath}
                    role="menuitem"
                    onClick={() => setTrackingOpen(false)}
                    className="block px-4 py-2 text-[14px] text-text no-underline transition-colors duration-150 hover:bg-bg"
                  >
                    {user.role === "admin" ? "All Shipments" : "My Shipments"}
                  </Link>
                )}
              </div>
            )}
          </div>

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
              className="flex h-9 w-9 items-center justify-center rounded-[2px] text-text no-underline transition-colors duration-150 hover:text-muted"
              aria-label="Login or register"
              title="Login / Register"
            >
              <UserRound size={19} strokeWidth={1.8} />
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1 md:hidden">
          <Link
            to={user ? dashboardPath : "/login"}
            onClick={() => setMobileOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-[2px] text-text no-underline transition-colors duration-150 hover:text-muted"
            aria-label={user ? "Open dashboard" : "Login or register"}
            title={user ? "Dashboard" : "Login / Register"}
          >
            <UserRound size={20} strokeWidth={1.8} />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center rounded-[2px] text-text"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-border bg-surface px-4 py-3 md:hidden">
          <div className="mx-auto flex max-w-[1120px] flex-col">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="border-b border-border py-3 text-[14px] font-medium text-text no-underline"
            >
              Tracking — Track a Parcel
            </Link>

            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-border py-3 text-[14px] font-medium text-text no-underline"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="self-start py-3 text-[14px] font-medium text-text"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="py-3 text-[14px] font-medium text-text no-underline"
              >
                Login / Register
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
