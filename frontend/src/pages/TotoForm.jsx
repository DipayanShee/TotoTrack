import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../services/api";

export default function TotoForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    totoNumber: "",
    ownerName: "",
    driverName: "",
    phone: "",
    vehicleModel: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      await api.post("/totos", form);
      navigate("/totos");
    } catch (err) {
      setError(err.response?.data?.message || "Could not register this Toto.");
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { name: "totoNumber", label: "Toto registration number", required: true },
    { name: "ownerName", label: "Owner full name", required: true },
    { name: "driverName", label: "Driver full name", required: true },
    { name: "phone", label: "Contact number", required: true },
    { name: "vehicleModel", label: "Vehicle model", required: false },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to="/totos" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-700">
        <ArrowLeft size={17} /> Back to registrations
      </Link>

      <form onSubmit={submit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Register a Toto</h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter the vehicle and owner details below.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.name}>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                {field.label}
              </label>
              <input
                name={field.name}
                value={form[field.name]}
                onChange={update}
                required={field.required}
                maxLength={field.name === "phone" ? 15 : 100}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </div>
          ))}
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          disabled={saving}
          className="rounded-xl bg-slate-950 px-6 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Submit registration"}
        </button>
      </form>
    </div>
  );
}