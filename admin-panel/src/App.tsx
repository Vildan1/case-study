import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AppLayout } from './components/AppLayout/AppLayout';
import { ToastContainer } from './components/Toast/ToastContainer';
import { AllTasksPage } from './pages/AllTasksPage/AllTasksPage';
import { DashboardPage } from './pages/DashboardPage/DashboardPage';
import { LoginPage } from './pages/LoginPage/LoginPage';
import { PendingTasksPage } from './pages/PendingTasksPage/PendingTasksPage';
import { UserManagementPage } from './pages/UserManagementPage/UserManagementPage';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { RoleGuard } from './routes/RoleGuard';

function App() {
  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="pending" element={<PendingTasksPage />} />
            <Route element={<RoleGuard allowedRoles={['Admin', 'Moderator']} />}>
              <Route path="tasks" element={<AllTasksPage />} />
            </Route>
            <Route element={<RoleGuard allowedRoles={['Admin']} />}>
              <Route path="users" element={<UserManagementPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
