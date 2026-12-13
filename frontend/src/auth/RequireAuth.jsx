import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { useAuth } from './AuthContext';

export default function RequireAuth({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="grid min-h-screen place-items-center text-brand-700" role="status" aria-label="Memeriksa sesi">
      <LoaderCircle className="animate-spin" size={32} />
    </div>;
  }

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'TUTOR' ? '/tutor/jadwal' : '/'} replace />;
  }
  return <Outlet />;
}
