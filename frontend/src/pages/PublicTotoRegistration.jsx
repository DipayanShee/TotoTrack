import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CarFront, CheckCircle, Zap } from "lucide-react";
import api from "../services/api";

export default function PublicTotoRegistration() {
  const [form, setForm] = useState({
    totoNumber: "",
    ownerName: "",
    driverName: "",
    phone: "",
    vehicleModel: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess(null);
    setLoading(true);

    try {
      const response = await api.post("/totos/public-register", form);
      setSuccess(response.data.toto);
      setForm({
        totoNumber: "",
        ownerName: "",
        driverName: "",
        phone: "",
        vehicleModel: ""
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-10">
      <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
        <header className="bg-emerald-400 p-7 sm:p-10">
          <Link
            to="/login"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-900"
          >
            <ArrowLeft size={17} />
            Back to login
          </Link>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-slate-950 p-3 text-white">
              <Zap size={24} />
            </div>
            <span className="text-xl font-extrabold text-slate-950">
              TotoTrack
            </span>
          </div>

          <h1 className="mt-7 text-3xl font-extrabold text-slate-950 sm:text-4xl">
            Register your Toto
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-emerald-950">
            Submit your vehicle details for review by the town officials.
            Your application will remain pending until reviewed.
          </p>
        </header>

        <div className="p-6 sm:p-10">
          {success && (
            <div
              role="status"
              className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
            >
              <CheckCircle className="mb-2 text-emerald-700" size={28} />
              <h2 className="font-bold text-emerald-900">
                Registration submitted successfully!
              </h2>
              <p className="mt-2 text-sm text-emerald-800">
                Your application is pending review.
              </p>
              <p className="mt-3 text-sm text-emerald-900">
                Reference ID:{" "}
                <span className="break-all font-mono font-semibold">
                  {success._id}
                </span>
              </p>
              <p className="mt-2 text-xs text-emerald-800">
                Keep this reference ID for your records.
              </p>
            </div>
          )}

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-slate-100 p-3 text-slate-700">
              <CarFront size={23} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Vehicle application
              </h2>
              <p className="text-sm text-slate-500">
                Fields marked with * are required.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              {
                name: "totoNumber",
                label: "Toto / Vehicle Number",
                placeholder: "e.g. WB01-T-1003"
              },
              {
                name: "ownerName",
                label: "Owner's Full Name",
                placeholder: "Enter owner name"
              },
              {
                name: "driverName",
                label: "Driver's Full Name",
                placeholder: "Enter driver name"
              },
              {
                name: "phone",
                label: "Contact Phone",
                placeholder: "Enter 10-digit phone number"
              },
              {
                name: "vehicleModel",
                label: "Vehicle Model",
                placeholder: "Enter vehicle model"
              }
            ].map((field) => (
              <div key={field.name}>
                <label
                  htmlFor={field.name}
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  {field.label} *
                </label>
                <input
                  id={field.name}
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  required
                  maxLength={field.name === "phone" ? 10 : 100}
                  inputMode={field.name === "phone" ? "numeric" : undefined}
                  pattern={field.name === "phone" ? "[0-9]{10}" : undefined}
                  title={
                    field.name === "phone"
                      ? "Enter a 10-digit phone number"
                      : undefined
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                />
              </div>
            ))}

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-slate-950 px-4 py-3.5 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Submitting..." : "Submit Registration"}
            </button>

            <p className="text-center text-xs leading-5 text-slate-400">
              Submitting this form does not mean your registration is approved.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}