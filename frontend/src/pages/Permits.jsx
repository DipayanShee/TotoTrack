import ManagementPage from "./ManagementPage";

export default function Permits() {
  return (
    <ManagementPage
      title="Permits"
      endpoint="/permits"
      columns={[
        { key: "number", label: "Permit number", value: (item) => item.permitNumber },
        { key: "toto", label: "Toto", value: (item) => item.toto?.totoNumber || item.toto },
        { key: "expiry", label: "Expiry date", value: (item) => item.expiryDate ? new Date(item.expiryDate).toLocaleDateString("en-IN") : "—" },
        { key: "status", label: "Status", value: (item) => item.status },
      ]}
    />
  );
}