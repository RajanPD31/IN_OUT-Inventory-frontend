import { Navigate, Route, Routes } from "react-router-dom";

import useAuth from "./hooks/useAuth";
import FullPageLoader from "./components/FullPageLoader";
import LoginPage from "./pages/LoginPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import DashboardPage from "./pages/DashboardPage";

// Dashboard: open to viewers and admins. The backend still enforces that
// only the admin cookie can create, update or delete.
function RequireAccess({ children }) {
  const { status, role } = useAuth();
  if (status === "loading") return <FullPageLoader />;
  if (!role) return <Navigate to="/login" replace />;
  return children;
}

function GuestOnly({ children, allowViewer = false }) {
  const { status, role } = useAuth();
  if (status === "loading") return <FullPageLoader />;
  if (role === "admin" || (role === "viewer" && !allowViewer)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <RequireAccess>
            <DashboardPage />
          </RequireAccess>
        }
      />
      <Route
        path="/login"
        element={
          <GuestOnly>
            <LoginPage />
          </GuestOnly>
        }
      />
      <Route
        path="/admin/login"
        element={
          <GuestOnly allowViewer>
            <AdminLoginPage />
          </GuestOnly>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
