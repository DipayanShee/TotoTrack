import { useEffect, useState, useCallback } from "react";
import {
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
  Plus,
  Pencil,
  Trash2,
  X,
  Eye,
  ClipboardCheck,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

// EXTRACT ARRAY FROM API RESPONSE
const extractList = (response) => {
  const payload = response?.data;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.totos)) return payload.totos;
  if (Array.isArray(payload?.routes)) return payload.routes;
  if (Array.isArray(payload?.permits)) return payload.permits;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  if (Array.isArray(payload?.data?.totos)) return payload.data.totos;
  if (Array.isArray(payload?.data?.routes)) return payload.data.routes;
  if (Array.isArray(payload?.data)) return payload.data;

  return [];
};

// FORM FIELDS
const FORM_FIELDS = {
  "/drivers": [
    { key: "name", label: "Driver name", required: true },
    { key: "phone", label: "Phone", required: true },
    { key: "licenceNumber", label: "Licence number" },
    { key: "address", label: "Address", multiline: true },
  ],

  "/routes": [
    { key: "routeCode", label: "Route code", required: true },
    { key: "name", label: "Route name", required: true },
    { key: "startPoint", label: "Starting point", required: true },
    { key: "destination", label: "Destination", required: true },
    { key: "stops", label: "Stops (comma separated)" },
    { key: "distanceKm", label: "Distance (km)", type: "number" },
  ],

  "/permits": [
    { key: "permitNumber", label: "Permit number", required: true },
    { key: "toto", label: "Select Toto", type: "toto", required: true },
    { key: "route", label: "Select Route", type: "route" },
    { key: "issueDate", label: "Issue date", type: "date", required: true },
    { key: "expiryDate", label: "Expiry date", type: "date", required: true },
  ],

  "/applications": [
    { key: "applicantName", label: "Applicant name", required: true },
    { key: "phone", label: "Phone number", required: true },
    {
      key: "applicationType",
      label: "Application type",
      type: "applicationType",
      required: true,
    },
    { key: "toto", label: "Related Toto", type: "toto" },
    { key: "requestedRoute", label: "Requested Route", type: "route" },
    { key: "reviewNotes", label: "Initial notes", multiline: true },
  ],

  "/totos": [
    { key: "totoNumber", label: "Toto registration number", required: true },
    { key: "ownerName", label: "Owner name", required: true },
    { key: "driverName", label: "Driver name" },
    { key: "phone", label: "Phone", required: true },
    { key: "vehicleModel", label: "Vehicle model" },
    { key: "notes", label: "Notes", multiline: true },
  ],
};

const DRIVER_STATUSES = ["Pending", "Active", "Inactive"];
const PERMIT_STATUSES = ["Active", "Revoked"];

const APPLICATION_TYPES = [
  "New Toto Registration",
  "Permit Renewal",
  "Ownership Transfer",
  "Driver Change",
  "Route Change",
  "Duplicate Permit",
  "Vehicle Details Correction",
  "Toto Registration",
  "Route Permit",
  "Renewal",
];

const APPLICATION_STATUSES = [
  "Pending",
  "Under Review",
  "Approved",
  "Rejected",
];

export default function ManagementPage({
  title,
  endpoint,
  columns,
  showStatusActions = false,
}) {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";
  const canManage = ["admin", "official"].includes(user?.role);

  const baseEndpoint = endpoint.replace(/\/$/, "");
  const fields = FORM_FIELDS[baseEndpoint] || [];

  const [items, setItems] = useState([]);
  const [totoOptions, setTotoOptions] = useState([]);
  const [routeOptions, setRouteOptions] = useState([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  // APPLICATION MODAL STATE
  const [applicationModal, setApplicationModal] = useState(null);
  const [applicationModalMode, setApplicationModalMode] = useState("view");
  const [reviewStatus, setReviewStatus] = useState("Under Review");
  const [reviewNotes, setReviewNotes] = useState("");

  // LOAD RECORDS
  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(baseEndpoint);
      setItems(extractList(response));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Could not load ${title.toLowerCase()}.`
      );
    } finally {
      setLoading(false);
    }
  }, [baseEndpoint, title]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  // LOAD TOTO AND ROUTE OPTIONS FOR PERMIT AND APPLICATION FORMS
  useEffect(() => {
    if (
      baseEndpoint !== "/permits" &&
      baseEndpoint !== "/applications"
    ) {
      return;
    }

    let cancelled = false;

    const loadRelatedOptions = async () => {
      setOptionsLoading(true);

      try {
        const [totosResponse, routesResponse] = await Promise.all([
          api.get("/totos"),
          api.get("/routes"),
        ]);

        if (!cancelled) {
          setTotoOptions(extractList(totosResponse));
          setRouteOptions(extractList(routesResponse));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Could not load Toto and Route options."
          );
        }
      } finally {
        if (!cancelled) {
          setOptionsLoading(false);
        }
      }
    };

    loadRelatedOptions();

    return () => {
      cancelled = true;
    };
  }, [baseEndpoint]);

  // SEARCH
  const filtered = items.filter((item) =>
    columns.some((column) =>
      String(column.value(item) ?? "")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  );

  // OPEN CREATE FORM
  const openCreate = () => {
    setEditing(null);
    setForm({});
    setError("");
    setMessage("");
    setFormOpen(true);
  };

  // OPEN EDIT FORM
  const openEdit = (item) => {
    setEditing(item);

    setForm(
      Object.fromEntries(
        fields.map((field) => {
          let value = item[field.key] ?? "";

          // Populated MongoDB references need their _id
          if (
            (field.type === "toto" || field.type === "route") &&
            value &&
            typeof value === "object"
          ) {
            value = value._id || "";
          }

          if (Array.isArray(value)) {
            value = value.join(", ");
          }

          if (field.type === "date" && value) {
            value = String(value).slice(0, 10);
          }

          return [field.key, value];
        })
      )
    );

    setError("");
    setMessage("");
    setFormOpen(true);
  };

  // CREATE / UPDATE RECORD
  const handleSave = async (event) => {
    event.preventDefault();

    if (!canManage) {
      setError("You are not authorized to manage records.");
      return;
    }

    setActionLoading("form");
    setError("");
    setMessage("");

    try {
      const payload = { ...form };

      fields.forEach((field) => {
        if (field.type === "number" && payload[field.key] !== "") {
          payload[field.key] = Number(payload[field.key]);
        }

        if (
          field.key === "stops" &&
          typeof payload[field.key] === "string"
        ) {
          payload[field.key] = payload[field.key]
            .split(",")
            .map((stop) => stop.trim())
            .filter(Boolean);
        }
      });

      // Optional empty route should be saved as null
      if (baseEndpoint === "/permits" && !payload.route) {
        payload.route = null;
      }

      // APPLICATION PAYLOAD
      if (baseEndpoint === "/applications") {
        payload.toto = payload.toto || null;
        payload.requestedRoute = payload.requestedRoute || null;

        // Backend generates applicationNumber automatically
        delete payload.applicationNumber;
      }

      if (editing) {
        await api.patch(
          `${baseEndpoint}/${editing._id}`,
          payload
        );

        setMessage(`${title} record updated successfully.`);
      } else {
        await api.post(baseEndpoint, payload);

        setMessage(`${title} record created successfully.`);
      }

      setFormOpen(false);
      setEditing(null);
      setForm({});

      await loadItems();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          `Could not save ${title.toLowerCase()} record.`
      );
    } finally {
      setActionLoading("");
    }
  };

  // DELETE RECORD - ADMIN ONLY
  const handleDelete = async (item) => {
    if (!isAdmin) {
      setError("Only admins can delete records.");
      return;
    }

    if (!item._id) {
      setError("Record ID is missing.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this record?")) {
      return;
    }

    setActionLoading(item._id);
    setError("");
    setMessage("");

    try {
      await api.delete(`${baseEndpoint}/${item._id}`);

      setItems((current) =>
        current.filter((record) => record._id !== item._id)
      );

      setMessage("Record deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not delete this record."
      );
    } finally {
      setActionLoading("");
    }
  };

  // DRIVER STATUS UPDATE
  const handleDriverStatusChange = async (item, status) => {
    if (!canManage) {
      setError("You are not authorized to change driver status.");
      return;
    }

    if (!item._id) {
      setError("Driver ID is missing.");
      return;
    }

    if (item.status === status) return;

    setActionLoading(item._id);
    setError("");
    setMessage("");

    try {
      const response = await api.patch(
        `/drivers/${item._id}`,
        { status }
      );

      const updatedDriver = response.data?.driver;

      setItems((current) =>
        current.map((driver) =>
          driver._id === item._id
            ? { ...driver, ...(updatedDriver || {}), status }
            : driver
        )
      );

      setMessage(
        response.data?.message ||
          `Driver status changed to ${status}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update driver status."
      );
    } finally {
      setActionLoading("");
    }
  };

  // ROUTE STATUS UPDATE
  const handleRouteStatusChange = async (item, status) => {
    if (!canManage) {
      setError("You are not authorized to change route status.");
      return;
    }

    if (!item._id) {
      setError("Route ID is missing.");
      return;
    }

    const active = status === "Active";

    if (item.active === active) return;

    setActionLoading(item._id);
    setError("");
    setMessage("");

    try {
      const response = await api.patch(
        `/routes/${item._id}`,
        { active }
      );

      const updatedRoute = response.data?.route;

      setItems((current) =>
        current.map((route) =>
          route._id === item._id
            ? { ...route, ...(updatedRoute || {}), active }
            : route
        )
      );

      setMessage(
        response.data?.message ||
          `Route status changed to ${status}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update route status."
      );
    } finally {
      setActionLoading("");
    }
  };

  // PERMIT STATUS UPDATE - ADMIN AND OFFICIAL
  // Expired is managed automatically by the backend.
  const handlePermitStatusChange = async (item, status) => {
    if (!canManage) {
      setError("You are not authorized to change permit status.");
      return;
    }

    if (!item._id) {
      setError("Permit ID is missing.");
      return;
    }

    // A revoked permit cannot be reactivated
    if (item.status === "Revoked" || item.status === status) return;

    if (status === "Revoked") {
      const confirmed = window.confirm(
        `Are you sure you want to revoke permit ${item.permitNumber}? This cannot be undone here.`
      );

      if (!confirmed) return;
    }

    setActionLoading(item._id);
    setError("");
    setMessage("");

    try {
      const response = await api.patch(
        `/permits/${item._id}`,
        { status }
      );

      const updatedPermit =
        response.data?.permit || response.data?.data || {};

      setItems((current) =>
        current.map((permit) =>
          permit._id === item._id
            ? { ...permit, ...updatedPermit, status }
            : permit
        )
      );

      setMessage(
        response.data?.message ||
          `Permit status changed to ${status}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update permit status."
      );
    } finally {
      setActionLoading("");
    }
  };

  // TOTO APPROVE / REJECT - ADMIN ONLY
  const handleStatusChange = async (item, status) => {
    if (!isAdmin) {
      setError("Only admins can approve or reject registrations.");
      return;
    }

    if (!item._id) {
      setError("Registration ID is missing.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${status.toLowerCase()} Toto ${item.totoNumber}?`
    );

    if (!confirmed) return;

    setActionLoading(item._id);
    setError("");
    setMessage("");

    try {
      const response = await api.patch(
        `/totos/${item._id}/status`,
        { status }
      );

      const updated =
        response.data?.toto || response.data?.data || {};

      setItems((current) =>
        current.map((record) =>
          record._id === item._id
            ? { ...record, ...updated, status }
            : record
        )
      );

      setMessage(
        response.data?.message ||
          `Toto registration ${status.toLowerCase()} successfully.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Could not ${status.toLowerCase()} this registration.`
      );
    } finally {
      setActionLoading("");
    }
  };

  // OPEN APPLICATION DETAILS
  const openApplicationDetails = (item) => {
    setApplicationModal(item);
    setApplicationModalMode("view");
    setError("");
    setMessage("");
  };

  // OPEN APPLICATION REVIEW
  const openApplicationReview = (item) => {
    setApplicationModal(item);
    setApplicationModalMode("review");

    setReviewStatus(
      item.status === "Pending"
        ? "Under Review"
        : item.status || "Pending"
    );

    setReviewNotes(item.reviewNotes || "");
    setError("");
    setMessage("");
  };

  // REVIEW APPLICATION
  const handleApplicationReview = async () => {
    if (!canManage || !applicationModal?._id) {
      setError("You are not authorized to review this application.");
      return;
    }

    if (reviewStatus === "Rejected" && !reviewNotes.trim()) {
      setError("Please provide a reason for rejecting this application.");
      return;
    }

    setActionLoading(applicationModal._id);
    setError("");
    setMessage("");

    try {
      const response = await api.patch(
        `/applications/${applicationModal._id}/review`,
        {
          status: reviewStatus,
          reviewNotes: reviewNotes.trim(),
        }
      );

      setMessage(
        response.data?.message ||
          "Application reviewed successfully."
      );

      setApplicationModal(null);

      await loadItems();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not update application review."
      );
    } finally {
      setActionLoading("");
    }
  };

  const showApprovalColumn = showStatusActions && isAdmin;

  const showActionsColumn =
    fields.length > 0 || isAdmin || showApprovalColumn;

  // STATUS BADGE STYLE
  const getStatusStyle = (status) => {
    if (status === "Active" || status === "Approved") {
      return "bg-emerald-100 text-emerald-700";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-700";
    }

    if (status === "Inactive" || status === "Revoked") {
      return "bg-slate-200 text-slate-700";
    }

    if (status === "Expired") {
      return "bg-red-100 text-red-700";
    }

    if (status === "Pending" || status === "Under Review") {
      return "bg-amber-100 text-amber-700";
    }

    return "bg-slate-100 text-slate-700";
  };

  // FORM INPUT RENDERER
  const renderField = (field) => {
    if (field.type === "toto") {
      return (
        <select
          required={field.required}
          value={form[field.key] || ""}
          disabled={optionsLoading}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              [field.key]: event.target.value,
            }))
          }
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500 disabled:bg-slate-100"
        >
          <option value="">
            {optionsLoading ? "Loading Totos..." : "Select a Toto"}
          </option>

          {totoOptions.map((toto) => (
            <option key={toto._id} value={toto._id}>
              {toto.totoNumber} - {toto.ownerName}
            </option>
          ))}
        </select>
      );
    }

    if (field.type === "route") {
      return (
        <select
          value={form[field.key] || ""}
          disabled={optionsLoading}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              [field.key]: event.target.value,
            }))
          }
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500 disabled:bg-slate-100"
        >
          <option value="">No route selected</option>

          {routeOptions.map((route) => (
            <option key={route._id} value={route._id}>
              {route.routeCode} - {route.name}
            </option>
          ))}
        </select>
      );
    }

    if (field.type === "applicationType") {
      return (
        <select
          required={field.required}
          value={form[field.key] || "New Toto Registration"}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              [field.key]: event.target.value,
            }))
          }
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500"
        >
          <option value="">Select application type</option>

          {APPLICATION_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      );
    }

    if (field.multiline) {
      return (
        <textarea
          required={field.required}
          rows={3}
          value={form[field.key] ?? ""}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              [field.key]: event.target.value,
            }))
          }
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500"
        />
      );
    }

    return (
      <input
        required={field.required}
        type={field.type || "text"}
        min={field.type === "number" ? "0" : undefined}
        value={form[field.key] ?? ""}
        onChange={(event) =>
          setForm((current) => ({
            ...current,
            [field.key]: event.target.value,
          }))
        }
        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500"
      />
    );
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {title}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {filtered.length} record
            {filtered.length === 1 ? "" : "s"} found
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          {/* SEARCH */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
            <Search size={17} className="text-slate-400" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Search ${title.toLowerCase()}...`}
              className="min-w-0 outline-none"
            />
          </div>

          {/* REFRESH */}
          <button
            type="button"
            onClick={loadItems}
            disabled={loading}
            title="Refresh records"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {/* ADD */}
          {fields.length > 0 && canManage && (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={16} />
              Add
            </button>
          )}
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <p
          role="alert"
          className="m-5 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* SUCCESS MESSAGE */}
      {message && (
        <p
          role="status"
          className="m-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          {message}
        </p>
      )}

      {/* CREATE / EDIT FORM */}
      {formOpen && (
        <form
          onSubmit={handleSave}
          className="m-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-bold text-slate-900">
              {editing ? `Edit ${title}` : `Add ${title}`}
            </h3>

            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-200"
              aria-label="Close form"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <label
                key={field.key}
                className={`block text-sm font-medium text-slate-700 ${
                  field.multiline ? "sm:col-span-2" : ""
                }`}
              >
                {field.label}
                {field.required ? " *" : ""}

                {renderField(field)}
              </label>
            ))}
          </div>

          {baseEndpoint === "/permits" &&
            !optionsLoading &&
            totoOptions.length === 0 && (
              <p className="text-sm text-amber-700">
                No Totos found. Register a Toto before creating a permit.
              </p>
            )}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={
                actionLoading === "form" ||
                ((baseEndpoint === "/permits" ||
                  baseEndpoint === "/applications") &&
                  optionsLoading) ||
                (baseEndpoint === "/permits" &&
                  totoOptions.length === 0)
              }
              className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {actionLoading === "form"
                ? "Saving..."
                : editing
                  ? "Save changes"
                  : "Create record"}
            </button>

            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-5 py-4 sm:px-6"
                >
                  {column.label}
                </th>
              ))}

              {showActionsColumn && (
                <th className="px-5 py-4 sm:px-6">
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filtered.map((item, index) => (
              <tr
                key={item._id || item.id || index}
                className="hover:bg-slate-50"
              >
                {/* DATA CELLS */}
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className="px-5 py-4 text-slate-700 sm:px-6"
                  >
                    {column.key === "status" &&
                    baseEndpoint === "/drivers" ? (
                      <select
                        value={item.status || "Pending"}
                        disabled={
                          actionLoading === item._id || !canManage
                        }
                        onChange={(event) =>
                          handleDriverStatusChange(
                            item,
                            event.target.value
                          )
                        }
                        className={`cursor-pointer rounded-full border-0 px-3 py-1.5 text-xs font-semibold outline-none disabled:cursor-not-allowed disabled:opacity-60 ${getStatusStyle(
                          item.status
                        )}`}
                      >
                        {DRIVER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    ) : column.key === "status" &&
                      baseEndpoint === "/routes" ? (
                      <select
                        value={
                          item.active === false ? "Inactive" : "Active"
                        }
                        disabled={
                          actionLoading === item._id || !canManage
                        }
                        onChange={(event) =>
                          handleRouteStatusChange(
                            item,
                            event.target.value
                          )
                        }
                        className={`cursor-pointer rounded-full border-0 px-3 py-1.5 text-xs font-semibold outline-none disabled:cursor-not-allowed disabled:opacity-60 ${getStatusStyle(
                          item.active === false ? "Inactive" : "Active"
                        )}`}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    ) : column.key === "status" &&
                      baseEndpoint === "/permits" ? (
                      <select
                        value={item.status || "Active"}
                        disabled={
                          actionLoading === item._id ||
                          !canManage ||
                          item.status === "Revoked"
                        }
                        onChange={(event) =>
                          handlePermitStatusChange(item, event.target.value)
                        }
                        className={`cursor-pointer rounded-full border-0 px-3 py-1.5 text-xs font-semibold outline-none disabled:cursor-not-allowed disabled:opacity-60 ${getStatusStyle(
                          item.status || "Active"
                        )}`}
                        title={
                          item.status === "Revoked"
                            ? "Revoked permits cannot be reactivated here"
                            : "Expired status is updated automatically"
                        }
                      >
                        {item.status === "Expired" ? (
                          <>
                            <option value="Expired">Expired</option>
                            <option value="Revoked">Revoke permit</option>
                          </>
                        ) : item.status === "Revoked" ? (
                          <option value="Revoked">Revoked</option>
                        ) : (
                          <>
                            {PERMIT_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </>
                        )}
                      </select>
                    ) : column.key === "status" ? (
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          column.value(item)
                        )}`}
                      >
                        {column.value(item) ?? "—"}
                      </span>
                    ) : (
                      column.value(item) ?? "—"
                    )}
                  </td>
                ))}

                {/* ACTIONS */}
                {showActionsColumn && (
                  <td className="px-5 py-4 sm:px-6">
                    <div className="flex flex-wrap items-center gap-2">

                      {/* APPLICATION VIEW / REVIEW */}
                      {baseEndpoint === "/applications" && (
                        <>
                          <button
                            type="button"
                            onClick={() => openApplicationDetails(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-100"
                          >
                            <Eye size={13} />
                            View
                          </button>

                          {canManage &&
                            (isAdmin ||
                              !["Approved", "Rejected"].includes(item.status)) && (
                              <button
                                type="button"
                                disabled={actionLoading === item._id}
                                onClick={() => openApplicationReview(item)}
                                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                              >
                                <ClipboardCheck size={13} />
                                Review
                              </button>
                            )}
                        </>
                      )}

                      {/* EDIT */}
                      {fields.length > 0 && canManage &&
                        baseEndpoint !== "/applications" && (
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-100"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>
                        )}

                      {/* TOTO APPROVE / REJECT */}
                      {showApprovalColumn &&
                        item.status === "Pending" && (
                          <>
                            <button
                              type="button"
                              disabled={actionLoading === item._id}
                              onClick={() =>
                                handleStatusChange(item, "Approved")
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                              <CheckCircle size={14} />
                              Approve
                            </button>

                            <button
                              type="button"
                              disabled={actionLoading === item._id}
                              onClick={() =>
                                handleStatusChange(item, "Rejected")
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                              <XCircle size={14} />
                              Reject
                            </button>
                          </>
                        )}

                      {/* ADMIN-ONLY DELETE */}
                      {isAdmin && (
                        <button
                          type="button"
                          disabled={actionLoading === item._id}
                          onClick={() => handleDelete(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}

            {/* EMPTY STATE */}
            {!loading && filtered.length === 0 && (
              <tr>
                <td
                  colSpan={
                    columns.length + (showActionsColumn ? 1 : 0)
                  }
                  className="px-6 py-12 text-center text-slate-500"
                >
                  No matching records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* APPLICATION DETAILS / REVIEW MODAL */}
      {baseEndpoint === "/applications" && applicationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {applicationModalMode === "review"
                    ? "Review Application"
                    : "Application Details"}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {applicationModal.applicationNumber || "Application"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setApplicationModal(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close application modal"
              >
                <X size={18} />
              </button>
            </div>

            {applicationModalMode === "view" ? (
              <>
                {/* APPLICATION INFORMATION */}
                <div className="grid gap-4 sm:grid-cols-2">
                  {[
                    ["Applicant Name", applicationModal.applicantName],
                    ["Phone", applicationModal.phone],
                    ["Application Type", applicationModal.applicationType],
                    ["Status", applicationModal.status],
                    [
                      "Related Toto",
                      applicationModal.toto?.totoNumber ||
                        applicationModal.toto?.registrationNumber ||
                        "Not linked",
                    ],
                    [
                      "Requested Route",
                      applicationModal.requestedRoute?.routeCode ||
                        applicationModal.requestedRoute?.name ||
                        "Not selected",
                    ],
                    [
                      "Submitted At",
                      applicationModal.submittedAt
                        ? new Date(
                            applicationModal.submittedAt
                          ).toLocaleString()
                        : "—",
                    ],
                    [
                      "Reviewed At",
                      applicationModal.reviewedAt
                        ? new Date(
                            applicationModal.reviewedAt
                          ).toLocaleString()
                        : "Not reviewed",
                    ],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {label}
                      </p>

                      <p className="mt-1 break-words text-sm text-slate-800">
                        {value || "—"}
                      </p>
                    </div>
                  ))}
                </div>

                {/* REVIEW NOTES */}
                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Review Notes
                  </p>

                  <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                    {applicationModal.reviewNotes || "No notes available."}
                  </div>
                </div>

                {/* REVIEW HISTORY */}
                {applicationModal.reviewHistory?.length > 0 && (
                  <div className="mt-5">
                    <h4 className="mb-3 text-sm font-semibold text-slate-800">
                      Review History
                    </h4>

                    <div className="space-y-3">
                      {applicationModal.reviewHistory.map((entry, index) => (
                        <div
                          key={entry._id || index}
                          className="rounded-lg border border-slate-200 p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-800">
                              {entry.status}
                            </span>

                            <span className="text-xs text-slate-500">
                              {entry.reviewedAt
                                ? new Date(
                                    entry.reviewedAt
                                  ).toLocaleString()
                                : ""}
                            </span>
                          </div>

                          <p className="mt-1 text-sm text-slate-600">
                            {entry.notes || "No notes"}
                          </p>

                          {entry.reviewedBy?.name && (
                            <p className="mt-1 text-xs text-slate-500">
                              Reviewed by: {entry.reviewedBy.name}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* DETAILS FOOTER */}
                <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
                  {canManage &&
                    (isAdmin ||
                      !["Approved", "Rejected"].includes(
                        applicationModal.status
                      )) && (
                      <button
                        type="button"
                        onClick={() =>
                          openApplicationReview(applicationModal)
                        }
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        Review Application
                      </button>
                    )}

                  <button
                    type="button"
                    onClick={() => setApplicationModal(null)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* REVIEW SUMMARY */}
                <div className="mb-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                  <p>
                    <strong>Applicant:</strong>{" "}
                    {applicationModal.applicantName}
                  </p>

                  <p className="mt-1">
                    <strong>Type:</strong>{" "}
                    {applicationModal.applicationType}
                  </p>

                  <p className="mt-1">
                    <strong>Current status:</strong>{" "}
                    {applicationModal.status}
                  </p>
                </div>

                {/* STATUS SELECT */}
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-slate-700">
                    Application Status

                    <select
                      value={reviewStatus}
                      onChange={(event) =>
                        setReviewStatus(event.target.value)
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500"
                    >
                      {APPLICATION_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* REVIEW NOTES */}
                  <label className="block text-sm font-medium text-slate-700">
                    Review Notes

                    {reviewStatus === "Rejected" && (
                      <span className="text-red-600"> *</span>
                    )}

                    <textarea
                      rows={4}
                      value={reviewNotes}
                      onChange={(event) =>
                        setReviewNotes(event.target.value)
                      }
                      placeholder="Enter review notes or rejection reason..."
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                    />
                  </label>

                  {/* REVIEW FOOTER */}
                  <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => setApplicationModal(null)}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleApplicationReview}
                      disabled={Boolean(actionLoading)}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {actionLoading ? "Saving..." : "Save Review"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="flex items-center gap-2 p-6 text-sm text-slate-500">
          <RefreshCw size={16} className="animate-spin" />
          Loading records...
        </div>
      )}
    </section>
  );
}