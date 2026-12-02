import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute() {
    const { user, loading } = useAuth();
    if (loading) return <div className="loading-state">Loading TaskFlow…</div>;
    if (!user) return <Navigate to="/login" replace />;
    return <Outlet />;
}

export function AdminRoute() {
    const { user, loading, isAdmin } = useAuth();
    if (loading) return <div className="loading-state">Loading TaskFlow…</div>;
    if (!user) return <Navigate to="/login" replace />;
    if (!isAdmin) return <Navigate to="/dashboard" replace />;
    return <Outlet />;
}
