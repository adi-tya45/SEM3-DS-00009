import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const getRoleHomePath = (user) => {
  if (!user) return '/login';
  if (user.status !== 'approved') return '/pending';
  if (user.role === 'superadmin') return '/superadmin';
  if (user.role === 'faculty') return '/faculty';
  return '/student';
};

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.status !== 'approved') {
    return <Navigate to="/pending" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user)} replace />;
  }

  return children;
}
