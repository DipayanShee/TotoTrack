import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
        Error 404
      </p>
      <h1 className="mt-3 text-4xl font-extrabold text-slate-900">
        Page not found
      </h1>
      <p className="mt-3 text-slate-500">
        The page you're looking for doesn't exist.
      </p>
      <Link to="/" className="mt-6 rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white">
        Return to dashboard
      </Link>
    </div>
  );
}