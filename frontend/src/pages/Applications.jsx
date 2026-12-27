import ManagementPage from "./ManagementPage";

export default function Applications() {
  return (
    <ManagementPage
      title="Applications"
      endpoint="/applications"
      columns={[
        { key: "number", label: "Application", value: (item) => item.applicationNumber },
        { key: "applicant", label: "Applicant", value: (item) => item.applicantName },
        { key: "type", label: "Type", value: (item) => item.applicationType },
        { key: "date", label: "Submitted", value: (item) => item.submittedAt ? new Date(item.submittedAt).toLocaleDateString("en-IN") : "—" },
        { key: "status", label: "Status", value: (item) => item.status },
      ]}
    />
  );
}