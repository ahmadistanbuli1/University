import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ErrorPage } from '../pages/ErrorPage.js';
import { useAppSelector } from '../hooks/redux.js';
import type { RootState } from '../store/index.js';

type RoleRouteProps = {
  allowedRoles: string[];
  children: ReactNode;
};

export function RoleRoute({ allowedRoles, children }: RoleRouteProps) {
  const role = useAppSelector((s: RootState) => s.auth.user?.role);
  if (!role) {
    return <Navigate to="/login" replace />;
  }
  if (!allowedRoles.includes(role)) {
    return <ErrorPage code={403} />;
  }
  return <>{children}</>;
}
