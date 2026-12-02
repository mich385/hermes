import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, password };

      const { data } = await api.post(endpoint, payload);
      login(data.token, data.user);

      if (data.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Authentication failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-[1120px] px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-[440px] rounded-[2px] border border-border bg-surface p-8">
        <div className="flex border-b border-border pb-4">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`flex-1 pb-2 text-left font-mono text-[12px] font-medium uppercase tracking-[0.06em] transition-colors duration-150 ${
              mode === "login"
                ? "border-b-2 border-accent text-text"
                : "text-muted hover:text-text"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`flex-1 pb-2 text-left font-mono text-[12px] font-medium uppercase tracking-[0.06em] transition-colors duration-150 ${
              mode === "register"
                ? "border-b-2 border-accent text-text"
                : "text-muted hover:text-text"
            }`}
          >
            Create Account
          </button>
        </div>

        <h1 className="mt-6 font-heading text-[28px] font-bold text-text">
          {mode === "login" ? "Sign in to Hermes" : "Create customer account"}
        </h1>
        <p className="mt-1 text-[14px] text-muted">
          {mode === "login"
            ? "Access your shipment dashboard or dispatch console."
            : "Book parcels and track deliveries from one place."}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-[2px] border border-error bg-bg p-3 text-[14px] text-error"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "register" && (
            <div>
              <label
                htmlFor="name"
                className="block font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-muted"
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ada Lovelace"
                className="mt-1.5 w-full rounded-[2px] border border-border bg-bg px-3 py-2.5 text-[14px] text-text"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-muted"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-[2px] border border-border bg-bg px-3 py-2.5 text-[14px] text-text"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-muted"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-[2px] border border-border bg-bg px-3 py-2.5 text-[14px] text-text"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-[2px] bg-accent py-2.5 text-[14px] font-medium text-on-accent transition-opacity duration-150 hover:opacity-90 disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>
      </div>
    </main>
  );
}
