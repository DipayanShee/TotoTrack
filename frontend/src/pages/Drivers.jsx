import ManagementPage from "./ManagementPage";

export default function Drivers() {
  return (
    <ManagementPage
      title="Drivers"
      endpoint="/drivers"
      columns={[
        { key: "name", label: "Driver", value: (item) => item.name },
        { key: "phone", label: "Phone", value: (item) => item.phone },
        { key: "licence", label: "Licence number", value: (item) => item.licenceNumber },
        { key: "status", label: "Status", value: (item) => item.status },
      ]}
    />
  );
}