import { Navigate, Outlet } from 'react-router';

const ProtectedRoute = () => {
  const user = window.localStorage.getItem('token') && window.localStorage.getItem('user');
  const parsedUser = user ? JSON.parse(user) : null;
  const token = window.localStorage.getItem('token');
  const isAuthenticated = !!(parsedUser && token);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;