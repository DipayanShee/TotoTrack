import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import ManagementPage from "./ManagementPage";

const columns = [
  {
    key: "number",
    label: "Toto Number",
    value: (item) => item.totoNumber
  },
  {
    key: "owner",
    label: "Owner",
    value: (item) => item.ownerName
  },
  {
    key: "driver",
    label: "Driver",
    value: (item) => item.driverName
  },
  {
    key: "phone",
    label: "Phone",
    value: (item) => item.phone
  },
  {
    key: "status",
    label: "Status",
    value: (item) => item.status
  }
];

export default function TotoList() {
  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Link
          to="/totos/new"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Plus size={18} />
          Register Toto
        </Link>
      </div>

      <ManagementPage
        title="Toto Registrations"
        endpoint="/totos"
        columns={columns}
        showStatusActions
      />
    </div>
  );
}