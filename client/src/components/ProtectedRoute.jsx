import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
// Screen-level guard only. The server checks the role again on every request.
export default function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location.pathname, role }} replace />;
  if (role && user.role !== role) return <main className="container page-space"><h1>Access denied</h1><p>This page is for {role} accounts. You are signed in as {user.email} ({user.role}).</p><Link className="primary-button" to="/login" state={{ from: location.pathname, role }}>Use a {role} account in this tab</Link></main>;
  return children;
}
