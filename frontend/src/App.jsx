
import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import TotoList from "./pages/TotoList";
import TotoForm from "./pages/TotoForm";
import Drivers from "./pages/Drivers";
import RoutesPage from "./pages/Routes";
import Permits from "./pages/Permits";
import Applications from "./pages/Applications";
import NotFound from "./pages/NotFound";

import PublicTotoRegistration from "./pages/PublicTotoRegistration";
import OfficialRegister from "./pages/OfficialRegister";

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/login" element={<Login />} />
      <Route
        path="/register-toto"
        element={<PublicTotoRegistration />}
      />

      {/* Only admins can create official accounts */}
      <Route
        path="/official-register"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <OfficialRegister />
          </ProtectedRoute>
        }
      />

      {/* Authenticated dashboard */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="/totos" element={<TotoList />} />
          <Route path="/totos/new" element={<TotoForm />} />
          <Route path="/drivers" element={<Drivers />} />
          <Route path="/routes" element={<RoutesPage />} />
          <Route path="/permits" element={<Permits />} />
          <Route path="/applications" element={<Applications />} />
        </Route>
      </Route>

      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
