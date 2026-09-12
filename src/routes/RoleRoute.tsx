import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';

interface RoleRouteProps {
  allowedRoles: Role[];
}

export const RoleRoute: React.FC<RoleRouteProps> = ({ allowedRoles }) => {
  const { user } = useAuth();

  if (!user || !allowedRoles.includes(user.role)) {
    if (user?.role === 'CONSIGNOR') return <Navigate to="/consignor/dashboard" replace />;
    if (user?.role === 'CONSIGNEE') return <Navigate to="/consignee/dashboard" replace />;
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
