import { useState } from "react";
import { Navigate, useLocation, useNavigate, Link } from "react-router-dom";
import { LockKeyhole, Zap, CarFront, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email, password);
      navigate(location.state?.from?.pathname || "/", {
        replace: true
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to sign in. Please check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-2">
        <div className="hidden flex-col justify-between bg-emerald-400 p-12 lg:flex">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-slate-950 p-3 text-white">
              <Zap size={25} />
            </div>
            <span className="text-xl font-extrabold text-slate-950">
              TotoTrack
            </span>
          </Link>

          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-950">
              Smarter town operations
            </p>
            <h1 className="mt-5 text-5xl font-extrabold leading-tight text-slate-950">
              Manage your town&apos;s transport in one place.
            </h1>
            <p className="mt-6 max-w-sm leading-7 text-emerald-950">
              Register vehicles, manage drivers and routes, and track
              applications through one transport management system.
            </p>
          </div>

          <p className="text-sm text-emerald-950">
            Toto Registration &amp; Route Management
          </p>
        </div>

        <div className="p-7 sm:p-12">
          <div className="mb-10 lg:hidden">
            <div className="inline-flex rounded-xl bg-emerald-100 p-3 text-emerald-800">
              <Zap size={25} />
            </div>
            <h1 className="mt-3 text-2xl font-bold">TotoTrack</h1>
          </div>

          <div className="mb-8">
            <div className="mb-4 inline-flex rounded-xl bg-slate-100 p-3 text-slate-700">
              <LockKeyhole size={23} />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Sign in to access the official management dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Email address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="official@example.com"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-slate-950 px-4 py-3.5 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign in to dashboard"}
            </button>
          </form>

          <div className="my-7 border-t border-slate-100" />

          <div className="space-y-3">
            <Link
              to="/register-toto"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              <CarFront size={18} />
              Register a Toto
            </Link>

            <Link
              to="/official-register"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <UserPlus size={17} />
              Create Official Account
            </Link>
          </div>

          <p className="mt-6 text-center text-xs leading-5 text-slate-400">
            Official accounts are subject to authorization.
          </p>
        </div>
      </div>
    </div>
  );
}