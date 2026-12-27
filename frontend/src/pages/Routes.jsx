import ManagementPage from "./ManagementPage";

export default function RoutesPage() {
  return (
    <ManagementPage
      title="Routes"
      endpoint="/routes"
      columns={[
        {
          key: "routeCode",
          label: "Route Code",
          value: (item) => item.routeCode,
        },
        {
          key: "name",
          label: "Route Name",
          value: (item) => item.name,
        },
        {
          key: "startPoint",
          label: "Start Point",
          value: (item) => item.startPoint,
        },
        {
          key: "destination",
          label: "Destination",
          value: (item) => item.destination,
        },
        {
          key: "status",
          label: "Status",
          value: (item) => item.active ? "Active" : "Inactive",
        },
      ]}
    />
  );
}